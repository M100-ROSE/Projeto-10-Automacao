const workflowController = require('../controllers/workflowController');
const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'workflow-routes',
  register(server) {
    server.route([
      { method: 'GET', path: '/', options: authenticated, handler: workflowController.getAll },
      { method: 'GET', path: '/{id}', options: authenticated, handler: workflowController.getById },
      { method: 'POST', path: '/', options: authenticated, handler: workflowController.create },
      { method: 'PUT', path: '/{id}', options: authenticated, handler: workflowController.update },
      { method: 'DELETE', path: '/{id}', options: authenticated, handler: workflowController.remove },
      {
        method: 'POST',
        path: '/{id}/tasks',
        options: authenticated,
        handler: workflowController.createAutomationTask,
      },
      {
        method: 'GET',
        path: '/{id}/tasks',
        options: authenticated,
        handler: workflowController.getAutomationTasksByWorkflow,
      },
      {
        method: 'PUT',
        path: '/tasks/{id}',
        options: authenticated,
        handler: workflowController.updateAutomationTask,
      },
      {
        method: 'DELETE',
        path: '/tasks/{id}',
        options: authenticated,
        handler: workflowController.removeAutomationTask,
      },
    ]);
  },
};
