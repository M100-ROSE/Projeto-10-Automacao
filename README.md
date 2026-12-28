# Automação de Processos - Projeto 10

API REST em **Hapi** + **MongoDB (Mongoose)** para gerenciar fluxos de automação, tarefas, integrações HTTP e estoque, com autenticação JWT. O frontend React permite login, visualização do dashboard e CRUD de fluxos.

## Tecnologias

- **Frontend:** React 18, React Router, Axios, CSS próprio
- **Backend:** Node.js 18+, `@hapi/hapi`, Mongoose
- **Banco:** MongoDB
- **Autenticação:** JWT (`jsonwebtoken`) e hash de senha com `bcryptjs`
- **Testes:** Jest (estruturais e de integração com MongoDB)

## Estrutura

```
backend/
  server.js
  src/
    controllers/
    middleware/
    models/
    routes/
    utils/
  tests/automacao.test.js
frontend/
  src/
    pages/
    services/
    config.js
  public/
```

## Configuração

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start        # ou npm run dev
```

Variáveis de ambiente:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | Sim | Segredo usado para assinar/validar os tokens JWT. O servidor não inicia sem ela. |
| `MONGO_URI` | Recomendada | URI do MongoDB. Padrão: `mongodb://localhost:27017/automacao_db`. |
| `PORT` | Não | Porta HTTP do backend. Padrão: `5000`. |
| `CORS_ORIGIN` | Não | Origens permitidas, separadas por vírgula. Padrão: `http://localhost:3000`. |

O backend precisa de um MongoDB acessível. Exemplo com Docker:

```bash
docker run -d --name automacao-mongo -p 27017:27017 mongo:7
```

### Frontend

```bash
cd frontend
npm install
npm start        # http://localhost:3000
```

O frontend usa `REACT_APP_API_URL` (padrão `http://localhost:5000`). A tela de login autentica em `/api/auth/login`; o usuário pode ser criado via `POST /api/auth/register`.

## API

Todas as rotas abaixo de `/api`, exceto `/api/health` e `/api/auth/*`, exigem o header `Authorization: Bearer <token>`.

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica se o servidor está online. |
| `POST` | `/api/auth/register` | Cria usuário (`name`, `email`, `password`, `role` opcional). |
| `POST` | `/api/auth/login` | Autentica com `email` e `password` e retorna o token JWT. |

Exemplo de cadastro:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Usuário Teste","email":"usuario@teste.com","password":"senha123"}'
```

### Fluxos (`Workflow`)

Campos principais: `name` (obrigatório), `description`, `status` (`ativo`, `inativo`, `paused`), `triggers` (`cron`, `webhook`, `timer`), `config`, `steps`, `metadata`. O `createdBy` é preenchido automaticamente com o usuário do token.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/fluxos` | Lista fluxos. |
| `GET` | `/api/fluxos/{id}` | Busca fluxo por ID. |
| `POST` | `/api/fluxos` | Cria fluxo. |
| `PUT` | `/api/fluxos/{id}` | Atualiza fluxo. |
| `DELETE` | `/api/fluxos/{id}` | Remove o fluxo e suas tarefas vinculadas. |
| `POST` | `/api/fluxos/{id}/tasks` | Cria tarefa vinculada ao fluxo. |
| `GET` | `/api/fluxos/{id}/tasks` | Lista tarefas do fluxo. |
| `PUT` | `/api/fluxos/tasks/{id}` | Atualiza tarefa do fluxo. |
| `DELETE` | `/api/fluxos/tasks/{id}` | Remove tarefa do fluxo. |

### Tarefas de automação (`AutomationTask`)

Campos principais: `workflow` (ID do fluxo), `name`, `type` (`cron`, `webhook`, `timer`, `api`), `status` (`pending`, `running`, `completed`, `failed`), `schedule`, `endpoint`, `method`, `payload`, `config`, `nextRun`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/tarefas` | Lista tarefas. |
| `GET` | `/api/tarefas/{id}` | Busca tarefa por ID. |
| `POST` | `/api/tarefas` | Cria tarefa. |
| `PUT` | `/api/tarefas/{id}` | Atualiza tarefa. |
| `DELETE` | `/api/tarefas/{id}` | Remove tarefa. |
| `PUT` | `/api/tarefas/{id}/start` | Marca tarefa como `running`. |
| `PUT` | `/api/tarefas/{id}/complete` | Marca como `completed` (aceita `result` no corpo). |
| `PUT` | `/api/tarefas/{id}/fail` | Marca como `failed` (aceita `errorMessage` no corpo). |

Os endpoints registram e alteram status no banco; não há agendador/executor automático de tarefas em background.

### Integrações (`Integration`)

Campos principais: `name`, `description`, `type` (`webhook`, `rest_api`, `ftp`, `smtp`), `url` (`http://` ou `https://`), `method`, `headers`, `auth_type` (`none`, `basic`, `bearer`, `api_key`), `auth_credentials`, `body_template`, `status`, `timeout`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/integracoes` | Lista integrações. |
| `GET` | `/api/integracoes/{id}` | Busca integração por ID. |
| `POST` | `/api/integracoes` | Cria integração. |
| `PUT` | `/api/integracoes/{id}` | Atualiza integração. |
| `DELETE` | `/api/integracoes/{id}` | Remove integração. |
| `POST` | `/api/integracoes/{id}/test` | Executa uma requisição HTTP real usando a URL/configuração salva, atualiza `status`, `last_request`, `success_count`/`error_count` e retorna até 500 caracteres da resposta. |

### Estoque (`Inventory`)

Campos principais: `name`, `sku` (único), `quantity`, `minQuantity`, `maxQuantity`, `unit`, `category` (`eletronico`, `moveis`, `alimentos`, `vestuario`, `oficina`, `outros`), `price`, `supplier`, `status`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/estoque` | Lista itens; aceita `?category=...` e `?lowStock=true`. |
| `GET` | `/api/estoque/{id}` | Busca item por ID. |
| `POST` | `/api/estoque` | Cria item. |
| `PUT` | `/api/estoque/{id}` | Atualiza item. |
| `DELETE` | `/api/estoque/{id}` | Remove item. |
| `PUT` | `/api/estoque/{id}/stock` | Define a quantidade (`{"quantity": 10}`) e atualiza `lastStockUpdate`. |

### Rotas placeholder

`/api/financeiro`, `/api/relatorios`, `/api/usuarios` e `/api/vendas` estão registradas e exigem autenticação, mas respondem apenas com mensagem de placeholder (`GET` e `POST`). Não têm model, persistência ou regras de negócio implementadas.

## Testes

```bash
cd backend
npm test
```

- Sem `MONGO_URI`, executam 4 testes estruturais (models/controllers, rotas Hapi, ausência de Express e registro das rotas).
- Com `MONGO_URI`, executam também 7 testes de integração contra MongoDB (health, registro/login, CRUD de fluxos, tarefas, integrações com requisição HTTP real, estoque e rotas placeholder).

Exemplo:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/automacao_test npm test
```

No PowerShell:

```powershell
$env:MONGO_URI="mongodb://127.0.0.1:27017/automacao_test"; npm test
```

Build do frontend:

```bash
cd frontend
npm run build
```

## Limitações conhecidas

- O frontend cobre login, dashboard e CRUD de fluxos; tarefas, integrações e estoque são acessíveis apenas pela API.
- Não há tela de cadastro de usuário no frontend (use `POST /api/auth/register`).
- O teste de integração faz apenas a requisição HTTP e registra o resultado; não há execução agendada de fluxos/tarefas.
- As rotas de financeiro, relatórios, usuários e vendas são placeholders sem persistência.
