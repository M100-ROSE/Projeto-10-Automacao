const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'vendas-routes',
  register(server) {
    server.route([
      {
        method: 'GET',
        path: '/',
        options: authenticated,
        handler: () => ({ message: 'Placeholder for vendas routes' }),
      },
      {
        method: 'POST',
        path: '/',
        options: authenticated,
        handler: () => ({ message: 'Placeholder for vendas POST' }),
      },
    ]);
  },
};
