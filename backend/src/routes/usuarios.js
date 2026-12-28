const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'usuarios-routes',
  register(server) {
    server.route([
      {
        method: 'GET',
        path: '/',
        options: authenticated,
        handler: () => ({ message: 'Placeholder for usuarios routes' }),
      },
      {
        method: 'POST',
        path: '/',
        options: authenticated,
        handler: () => ({ message: 'Placeholder for usuarios POST' }),
      },
    ]);
  },
};
