const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'relatorios-routes',
  register(server) {
    server.route([
      {
        method: 'GET',
        path: '/',
        options: authenticated,
        handler: () => ({ message: 'Placeholder for relatorios routes' }),
      },
      {
        method: 'POST',
        path: '/',
        options: authenticated,
        handler: () => ({ message: 'Placeholder for relatorios POST' }),
      },
    ]);
  },
};
