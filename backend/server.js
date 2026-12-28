require('dotenv').config();
const Hapi = require('@hapi/hapi');
const mongoose = require('mongoose');
const { getJwtSecret } = require('./src/utils/jwtSecret');

const routeModules = [
  { prefix: '/api/auth', plugin: require('./src/routes/auth') },
  { prefix: '/api/fluxos', plugin: require('./src/routes/workflow') },
  { prefix: '/api/tarefas', plugin: require('./src/routes/automation-task') },
  { prefix: '/api/integracoes', plugin: require('./src/routes/integration') },
  { prefix: '/api/estoque', plugin: require('./src/routes/estoque') },
  { prefix: '/api/financeiro', plugin: require('./src/routes/financeiro') },
  { prefix: '/api/relatorios', plugin: require('./src/routes/relatorios') },
  { prefix: '/api/usuarios', plugin: require('./src/routes/usuarios') },
  { prefix: '/api/vendas', plugin: require('./src/routes/vendas') },
];

async function buildServer() {
  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
  const server = Hapi.server({
    port: Number(process.env.PORT) || 5000,
    host: process.env.HOST || '0.0.0.0',
    routes: {
      cors: {
        origin: corsOrigin.split(',').map((origin) => origin.trim()).filter(Boolean),
        credentials: true,
      },
    },
  });

  server.route({
    method: 'GET',
    path: '/api/health',
    handler: () => ({
      status: 'online',
      service: 'Automação',
      timestamp: new Date().toISOString(),
    }),
  });

  for (const { prefix, plugin } of routeModules) {
    await server.register(plugin, { routes: { prefix } });
  }

  return server;
}

async function connectDb(uri = process.env.MONGO_URI || 'mongodb://localhost:27017/automacao_db') {
  await mongoose.connect(uri);
}

async function init() {
  getJwtSecret();
  const server = await buildServer();
  await connectDb();
  await server.start();
  console.log('Servidor rodando na porta ' + server.info.port);
  return server;
}

if (require.main === module) {
  init()
    .then((server) => {
      const shutdown = async () => {
        try {
          await server.stop({ timeout: 5000 });
          await mongoose.disconnect();
          process.exit(0);
        } catch (error) {
          process.exit(1);
        }
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((error) => {
      console.error('Falha ao iniciar servidor:', error.message);
      process.exit(1);
    });
}

module.exports = { init, buildServer, connectDb };
