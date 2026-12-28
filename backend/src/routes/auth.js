const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const adminOnly = { pre: [{ method: authMiddleware }, { method: requireRole('admin') }] };

module.exports = {
  name: 'auth-routes',
  register(server) {
    server.route([
      {
        method: 'POST',
        path: '/register',
        handler: authController.register,
      },
      {
        method: 'POST',
        path: '/login',
        handler: authController.login,
      },
      {
        method: 'GET',
        path: '/users',
        options: adminOnly,
        handler: authController.listUsers,
      },
      {
        method: 'PUT',
        path: '/users/{id}/role',
        options: adminOnly,
        handler: authController.updateUserRole,
      },
    ]);
  },
};
