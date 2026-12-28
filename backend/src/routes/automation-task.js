const automationTaskController = require('../controllers/automationTaskController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const canRead = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente', 'funcionario') }] };
const canWrite = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente', 'funcionario') }] };
const canDelete = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente') }] };
const canRun = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente', 'funcionario') }] };

module.exports = {
  name: 'automation-task-routes',
  register(server) {
    server.route([
      { method: 'GET', path: '/', options: canRead, handler: automationTaskController.getAll },
      { method: 'GET', path: '/{id}', options: canRead, handler: automationTaskController.getById },
      { method: 'POST', path: '/', options: canWrite, handler: automationTaskController.create },
      { method: 'PUT', path: '/{id}', options: canWrite, handler: automationTaskController.update },
      { method: 'DELETE', path: '/{id}', options: canDelete, handler: automationTaskController.remove },
      { method: 'PUT', path: '/{id}/start', options: canRun, handler: automationTaskController.start },
      { method: 'PUT', path: '/{id}/complete', options: canRun, handler: automationTaskController.complete },
      { method: 'PUT', path: '/{id}/fail', options: canRun, handler: automationTaskController.fail },
    ]);
  },
};
