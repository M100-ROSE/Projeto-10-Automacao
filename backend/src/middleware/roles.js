const ROLES = ['admin', 'gerente', 'funcionario', 'cliente'];

function requireRole(...allowed) {
  return (request, h) => {
    if (!request.user) {
      return h.response({ error: 'Token não fornecido' }).code(401).takeover();
    }
    if (!allowed.includes(request.user.role)) {
      return h.response({ error: 'Acesso negado' }).code(403).takeover();
    }
    return h.continue;
  };
}

module.exports = { requireRole, ROLES };
