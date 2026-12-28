const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');
const User = require('../models/userModel');

module.exports = async (request, h) => {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return h.response({ error: 'Token não fornecido' }).code(401).takeover();
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return h.response({ error: 'Token não fornecido' }).code(401).takeover();
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (error) {
    return h.response({ error: 'JWT_SECRET não configurado' }).code(500).takeover();
  }

  try {
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('_id name email role');
    if (!user) {
      return h.response({ error: 'Token inválido ou expirado' }).code(401).takeover();
    }
    request.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    return h.continue;
  } catch (error) {
    return h.response({ error: 'Token inválido ou expirado' }).code(401).takeover();
  }
};
