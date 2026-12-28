const workflowController = require('../controllers/workflowController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const canRead = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente', 'funcionario') }] };
const canWrite = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente', 'funcionario') }] };
const canDelete = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente') }] };

module.exports = {
  name: 'workflow-routes',
  register(server) {
    server.route([
      { method: 'GET', path: '/', options: canRead, handler: workflowController.getAll },
      { method: 'GET', path: '/{id}', options: canRead, handler: workflowController.getById },
      { method: 'POST', path: '/', options: canWrite, handler: workflowController.create },
      { method: 'PUT', path: '/{id}', options: canWrite, handler: workflowController.update },
      { method: 'DELETE', path: '/{id}', options: canDelete, handler: workflowController.remove },
      {
        method: 'POST',
        path: '/{id}/tasks',
        options: canWrite,
        handler: workflowController.createAutomationTask,
      },
      {
        method: 'GET',
        path: '/{id}/tasks',
        options: canRead,
        handler: workflowController.getAutomationTasksByWorkflow,
      },
      {
        method: 'PUT',
        path: '/tasks/{id}',
        options: canWrite,
        handler: workflowController.updateAutomationTask,
      },
      {
        method: 'DELETE',
        path: '/tasks/{id}',
        options: canDelete,
        handler: workflowController.removeAutomationTask,
      },
    ]);
  },
};
