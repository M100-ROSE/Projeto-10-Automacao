const path = require('path');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');

const src = path.join(__dirname, '..', 'src');
const packageJson = require('../package.json');

jest.setTimeout(120000);

describe('Automação de Processos (Projeto 10) - estrutura do domínio', () => {
  it('deve conter os models e controllers do domínio', () => {
    [
      'models/userModel.js',
      'models/workflowModel.js',
      'models/automationTaskModel.js',
      'models/integrationModel.js',
      'models/inventoryModel.js',
      'controllers/authController.js',
      'controllers/workflowController.js',
      'controllers/automationTaskController.js',
      'controllers/integrationController.js',
      'controllers/estoqueController.js',
    ].forEach((f) => expect(fs.existsSync(path.join(src, f))).toBe(true));
  });

  it('deve conter as rotas do domínio como plugins Hapi', () => {
    [
      'auth',
      'workflow',
      'automation-task',
      'integration',
      'estoque',
      'financeiro',
      'relatorios',
      'usuarios',
      'vendas',
    ].forEach((name) => {
      const plugin = require(`../src/routes/${name}`);
      expect(typeof plugin.register).toBe('function');
      expect(plugin.name).toBeTruthy();
    });
  });

  it('não deve depender mais do Express', () => {
    expect(packageJson.dependencies).not.toHaveProperty('express');
    const routeFiles = fs.readdirSync(path.join(src, 'routes'));
    routeFiles.forEach((file) => {
      const content = fs.readFileSync(path.join(src, 'routes', file), 'utf8');
      expect(content).not.toMatch(/require\(['"]express['"]\)/);
    });
  });

  it('deve registrar as rotas de domínio no servidor Hapi', async () => {
    const { buildServer } = require('../server');
    const server = await buildServer();
    const routes = server
      .table()
      .map((route) => `${String(route.method).toUpperCase()} ${route.path}`);

    expect(routes).toEqual(expect.arrayContaining([
      'GET /api/health',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/fluxos',
      'POST /api/fluxos',
      'PUT /api/fluxos/{id}',
      'DELETE /api/fluxos/{id}',
      'GET /api/tarefas',
      'POST /api/tarefas',
      'GET /api/integracoes',
      'POST /api/integracoes',
      'GET /api/estoque',
      'POST /api/estoque',
    ]));
    await server.stop();
  });
});

describe('Automação de Processos (Projeto 10) - API com MongoDB', () => {
  const mongoose = require('mongoose');
  const { buildServer, connectDb } = require('../server');
  const { createAdmin } = require('../scripts/create-admin');
  const { startMongo } = require('./helpers/mongo');

  let mongo;

  let app;
  let targetServer;
  let targetUrl;
  let token;
  let userId;

  const request = async (method, url, { payload, authToken = token } = {}) => {
    const headers = {};
    if (authToken) headers.authorization = `Bearer ${authToken}`;
    if (payload !== undefined) headers['content-type'] = 'application/json';
    const response = await app.inject({ method, url, payload, headers });
    let result;
    try {
      result = JSON.parse(response.payload);
    } catch (error) {
      result = response.payload;
    }
    return { statusCode: response.statusCode, result };
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    mongo = await startMongo();
    await connectDb(mongo.uri);
    await mongoose.connection.dropDatabase();
    await createAdmin({
      name: 'Admin Teste',
      email: 'admin@teste.com',
      password: 'senha123',
    });
    app = await buildServer();

    targetServer = http.createServer((req, res) => {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end('ok');
    });
    await new Promise((resolve) => targetServer.listen(0, '127.0.0.1', resolve));
    targetUrl = `http://127.0.0.1:${targetServer.address().port}/test`;

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'admin@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    token = login.result.token;
    userId = login.result.user.id;
  });

  afterAll(async () => {
    if (targetServer) {
      await new Promise((resolve) => targetServer.close(resolve));
    }
    if (app) await app.stop();
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });

  it('responde health e protege rotas autenticadas', async () => {
    const health = await request('GET', '/api/health', { authToken: null });
    expect(health.statusCode).toBe(200);
    expect(health.result.status).toBe('online');

    const unauthorized = await request('GET', '/api/fluxos', { authToken: null });
    expect(unauthorized.statusCode).toBe(401);
  });

  it('registra, autentica e rejeita credenciais inválidas', async () => {
    const invalid = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Sem Senha', email: 'sem@teste.com' },
    });
    expect(invalid.statusCode).toBe(400);

    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Usuário Teste',
        email: 'usuario@teste.com',
        password: 'senha123',
        role: 'admin',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.token).toBeTruthy();
    expect(registered.result.user).toMatchObject({
      name: 'Usuário Teste',
      email: 'usuario@teste.com',
      role: 'cliente',
    });

    const duplicate = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Outro', email: 'usuario@teste.com', password: 'senha123' },
    });
    expect(duplicate.statusCode).toBe(400);

    const wrongLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'usuario@teste.com', password: 'errada' },
    });
    expect(wrongLogin.statusCode).toBe(401);

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'usuario@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    expect(login.result.token).toBeTruthy();
  });

  it('nega acesso por papel e só admin altera papéis', async () => {
    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Cliente Invasor',
        email: 'cliente@teste.com',
        password: 'senha123',
        role: 'admin',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.user.role).toBe('cliente');
    const clienteToken = registered.result.token;
    const clienteId = registered.result.user.id;

    for (const url of ['/api/fluxos', '/api/tarefas', '/api/integracoes', '/api/estoque']) {
      const denied = await request('GET', url, { authToken: clienteToken });
      expect(denied.statusCode).toBe(403);
    }

    const selfPromote = await request('PUT', `/api/auth/users/${clienteId}/role`, {
      authToken: clienteToken,
      payload: { role: 'admin' },
    });
    expect(selfPromote.statusCode).toBe(403);

    const adminPromote = await request('PUT', `/api/auth/users/${clienteId}/role`, {
      payload: { role: 'funcionario' },
    });
    expect(adminPromote.statusCode).toBe(200);
    expect(adminPromote.result.role).toBe('funcionario');

    const listUsers = await request('GET', '/api/auth/users', { authToken: clienteToken });
    expect(listUsers.statusCode).toBe(403);
    const adminList = await request('GET', '/api/auth/users');
    expect(adminList.statusCode).toBe(200);
    expect(adminList.result.every((u) => u.password === undefined)).toBe(true);
  });

  it('executa CRUD de fluxos e tarefas aninhadas', async () => {
    const created = await request('POST', '/api/fluxos', {
      payload: {
        name: 'Fluxo de vendas',
        description: 'Fluxo principal',
        status: 'ativo',
        triggers: 'webhook',
        createdBy: '000000000000000000000000',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.name).toBe('Fluxo de vendas');
    expect(created.result.createdBy).toBe(userId);
    const workflowId = created.result._id;

    const list = await request('GET', '/api/fluxos');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === workflowId)).toBe(true);

    const byId = await request('GET', `/api/fluxos/${workflowId}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/fluxos/${workflowId}`, {
      payload: { name: 'Fluxo atualizado', status: 'paused' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Fluxo atualizado');
    expect(updated.result.status).toBe('paused');

    const invalidId = await request('GET', '/api/fluxos/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const task = await request('POST', `/api/fluxos/${workflowId}/tasks`, {
      payload: { name: 'Enviar relatório', type: 'api', endpoint: targetUrl },
    });
    expect(task.statusCode).toBe(201);
    expect(task.result.workflow).toBe(workflowId);
    expect(task.result.createdBy).toBe(userId);
    const taskId = task.result._id;

    const workflowTasks = await request('GET', `/api/fluxos/${workflowId}/tasks`);
    expect(workflowTasks.statusCode).toBe(200);
    expect(workflowTasks.result.some((item) => item._id === taskId)).toBe(true);

    const taskUpdated = await request('PUT', `/api/fluxos/tasks/${taskId}`, {
      payload: { name: 'Enviar relatório diário' },
    });
    expect(taskUpdated.statusCode).toBe(200);
    expect(taskUpdated.result.name).toBe('Enviar relatório diário');

    const taskDeleted = await request('DELETE', `/api/fluxos/tasks/${taskId}`);
    expect(taskDeleted.statusCode).toBe(200);

    const secondTask = await request('POST', `/api/fluxos/${workflowId}/tasks`, {
      payload: { name: 'Tarefa em cascata', type: 'timer' },
    });
    expect(secondTask.statusCode).toBe(201);

    const removed = await request('DELETE', `/api/fluxos/${workflowId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/fluxos/${workflowId}`);
    expect(notFound.statusCode).toBe(404);

    const orphan = await request('GET', `/api/tarefas/${secondTask.result._id}`);
    expect(orphan.statusCode).toBe(404);
  });

  it('executa CRUD e transições de tarefas de automação', async () => {
    const workflow = await request('POST', '/api/fluxos', {
      payload: { name: 'Fluxo de tarefas' },
    });
    expect(workflow.statusCode).toBe(201);

    const created = await request('POST', '/api/tarefas', {
      payload: {
        workflow: workflow.result._id,
        name: 'Tarefa agendada',
        type: 'cron',
        schedule: '*/5 * * * *',
        createdBy: '000000000000000000000000',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.createdBy).toBe(userId);
    const taskId = created.result._id;

    const list = await request('GET', '/api/tarefas');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === taskId)).toBe(true);

    const byId = await request('GET', `/api/tarefas/${taskId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.workflow.name).toBe('Fluxo de tarefas');

    const updated = await request('PUT', `/api/tarefas/${taskId}`, {
      payload: { name: 'Tarefa renomeada' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Tarefa renomeada');

    const started = await request('PUT', `/api/tarefas/${taskId}/start`);
    expect(started.statusCode).toBe(200);
    expect(started.result.task.status).toBe('running');

    const completed = await request('PUT', `/api/tarefas/${taskId}/complete`, {
      payload: { result: { ok: true } },
    });
    expect(completed.statusCode).toBe(200);
    expect(completed.result.task.status).toBe('completed');

    const failed = await request('PUT', `/api/tarefas/${taskId}/fail`, {
      payload: { errorMessage: 'tempo esgotado' },
    });
    expect(failed.statusCode).toBe(200);
    expect(failed.result.task.status).toBe('failed');
    expect(failed.result.task.errorMessage).toBe('tempo esgotado');

    const removed = await request('DELETE', `/api/tarefas/${taskId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/tarefas/${taskId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de integrações e testa a conexão HTTP', async () => {
    const invalid = await request('POST', '/api/integracoes', {
      payload: { name: 'Inválida', type: 'rest_api', url: 'ftp://teste' },
    });
    expect(invalid.statusCode).toBe(400);

    const created = await request('POST', '/api/integracoes', {
      payload: {
        name: 'API local',
        description: 'Integração de teste',
        type: 'rest_api',
        url: targetUrl,
        method: 'GET',
        auth_type: 'none',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.createdBy).toBe(userId);
    const integrationId = created.result._id;

    const list = await request('GET', '/api/integracoes');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === integrationId)).toBe(true);

    const byId = await request('GET', `/api/integracoes/${integrationId}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/integracoes/${integrationId}`, {
      payload: { description: 'Descrição atualizada', method: 'POST', body_template: '{"ping":true}' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.description).toBe('Descrição atualizada');
    expect(updated.result.method).toBe('POST');

    const tested = await request('POST', `/api/integracoes/${integrationId}/test`);
    expect(tested.statusCode).toBe(200);
    expect(tested.result.status).toBe(200);
    expect(tested.result.response).toBe('ok');

    const afterTest = await request('GET', `/api/integracoes/${integrationId}`);
    expect(afterTest.result.status).toBe('active');
    expect(afterTest.result.success_count).toBe(1);

    const removed = await request('DELETE', `/api/integracoes/${integrationId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/integracoes/${integrationId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD e movimentação de estoque', async () => {
    const created = await request('POST', '/api/estoque', {
      payload: {
        name: 'Teclado mecânico',
        sku: 'TEC-001',
        quantity: 3,
        minQuantity: 5,
        category: 'eletronico',
        price: 250.5,
      },
    });
    expect(created.statusCode).toBe(201);
    const itemId = created.result._id;

    const lowStock = await request('GET', '/api/estoque?lowStock=true');
    expect(lowStock.statusCode).toBe(200);
    expect(lowStock.result.some((item) => item._id === itemId)).toBe(true);

    const byId = await request('GET', `/api/estoque/${itemId}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/estoque/${itemId}`, {
      payload: { name: 'Teclado ABNT2', price: 300 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Teclado ABNT2');
    expect(updated.result.price).toBe(300);

    const stock = await request('PUT', `/api/estoque/${itemId}/stock`, {
      payload: { quantity: 12 },
    });
    expect(stock.statusCode).toBe(200);
    expect(stock.result.quantity).toBe(12);

    const invalidStock = await request('PUT', `/api/estoque/${itemId}/stock`, {
      payload: { quantity: -1 },
    });
    expect(invalidStock.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/estoque/${itemId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/estoque/${itemId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('mantém as rotas placeholder registradas e autenticadas', async () => {
    const response = await request('GET', '/api/vendas');
    expect(response.statusCode).toBe(200);
    expect(response.result.message).toContain('Placeholder');
  });
});
