const estoqueController = require('../controllers/estoqueController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const canRead = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente', 'funcionario') }] };
const canWrite = { pre: [{ method: authMiddleware }, { method: requireRole('admin', 'gerente') }] };
const canDelete = { pre: [{ method: authMiddleware }, { method: requireRole('admin') }] };

module.exports = {
  name: 'estoque-routes',
  register(server) {
    server.route([
      { method: 'GET', path: '/', options: canRead, handler: estoqueController.getAll },
      { method: 'GET', path: '/{id}', options: canRead, handler: estoqueController.getById },
      { method: 'POST', path: '/', options: canWrite, handler: estoqueController.create },
      { method: 'PUT', path: '/{id}', options: canWrite, handler: estoqueController.update },
      { method: 'DELETE', path: '/{id}', options: canDelete, handler: estoqueController.remove },
      {
        method: 'PUT',
        path: '/{id}/stock',
        options: canWrite,
        handler: estoqueController.updateStock,
      },
    ]);
  },
};
