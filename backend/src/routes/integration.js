const integrationController = require('../controllers/integrationController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

// Credenciais e endpoints de integração são dados sensíveis: admin/gerente.
const canRead = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente') }] };
const canWrite = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente') }] };
const canDelete = { pre: [{ method: authMiddleware }, { method: requireRole('admin') }] };

module.exports = {
  name: 'integration-routes',
  register(server) {
    server.route([
      { method: 'GET', path: '/', options: canRead, handler: integrationController.getAll },
      { method: 'GET', path: '/{id}', options: canRead, handler: integrationController.getById },
      { method: 'POST', path: '/', options: canWrite, handler: integrationController.create },
      { method: 'PUT', path: '/{id}', options: canWrite, handler: integrationController.update },
      { method: 'DELETE', path: '/{id}', options: canDelete, handler: integrationController.remove },
      {
        method: 'POST',
        path: '/{id}/test',
        options: canWrite,
        handler: integrationController.testConnection,
      },
    ]);
  },
};
