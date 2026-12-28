const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'financeiro-routes',
  register(server) {
    server.route([
      {
        method: 'GET',
        path: '/',
        options: authenticated,
        handler: () => ({ message: 'Placeholder for financeiro routes' }),
      },
      {
        method: 'POST',
        path: '/',
        options: authenticated,
        handler: () => ({ message: 'Placeholder for financeiro POST' }),
      },
    ]);
  },
};
