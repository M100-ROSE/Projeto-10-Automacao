const integrationController = require('../controllers/integrationController');
const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'integration-routes',
  register(server) {
    server.route([
      { method: 'GET', path: '/', options: authenticated, handler: integrationController.getAll },
      { method: 'GET', path: '/{id}', options: authenticated, handler: integrationController.getById },
      { method: 'POST', path: '/', options: authenticated, handler: integrationController.create },
      { method: 'PUT', path: '/{id}', options: authenticated, handler: integrationController.update },
      { method: 'DELETE', path: '/{id}', options: authenticated, handler: integrationController.remove },
      {
        method: 'POST',
        path: '/{id}/test',
        options: authenticated,
        handler: integrationController.testConnection,
      },
    ]);
  },
};
