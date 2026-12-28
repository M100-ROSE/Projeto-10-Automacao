const automationTaskController = require('../controllers/automationTaskController');
const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'automation-task-routes',
  register(server) {
    server.route([
      { method: 'GET', path: '/', options: authenticated, handler: automationTaskController.getAll },
      { method: 'GET', path: '/{id}', options: authenticated, handler: automationTaskController.getById },
      { method: 'POST', path: '/', options: authenticated, handler: automationTaskController.create },
      { method: 'PUT', path: '/{id}', options: authenticated, handler: automationTaskController.update },
      { method: 'DELETE', path: '/{id}', options: authenticated, handler: automationTaskController.remove },
      {
        method: 'PUT',
        path: '/{id}/start',
        options: authenticated,
        handler: automationTaskController.start,
      },
      {
        method: 'PUT',
        path: '/{id}/complete',
        options: authenticated,
        handler: automationTaskController.complete,
      },
      {
        method: 'PUT',
        path: '/{id}/fail',
        options: authenticated,
        handler: automationTaskController.fail,
      },
    ]);
  },
};
