const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getJwtSecret } = require('../utils/jwtSecret');
const { handleError, isValidObjectId } = require('../utils/http');
const { ROLES } = require('../middleware/roles');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: '1h' }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

exports.login = async (request, h) => {
  try {
    const { email, password } = request.payload || {};

    if (!email || !password) {
      return h.response({ error: 'E-mail e senha são obrigatórios' }).code(400);
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return h.response({ error: 'Credenciais inválidas' }).code(401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return h.response({ error: 'Credenciais inválidas' }).code(401);
    }

    return h.response({
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    if (error && error.message === 'JWT_SECRET não configurado') {
      return h.response({ error: error.message }).code(500);
    }
    return h.response({ error: 'Erro interno do servidor' }).code(500);
  }
};

exports.register = async (request, h) => {
  try {
    const { name, email, password } = request.payload || {};

    if (!name || !email || !password) {
      return h.response({ error: 'Nome, e-mail e senha são obrigatórios' }).code(400);
    }

    if (String(password).length < 6) {
      return h.response({ error: 'Senha precisa ter ao menos 6 caracteres' }).code(400);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return h.response({ error: 'E-mail já cadastrado' }).code(400);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      // Cadastro público sempre cria o usuário com o papel de menor acesso.
      role: 'cliente',
    });

    await user.save();

    return h.response({
      token: signToken(user),
      user: publicUser(user),
    }).code(201);
  } catch (error) {
    if (error && error.message === 'JWT_SECRET não configurado') {
      return h.response({ error: error.message }).code(500);
    }
    return handleError(h, error, 'Erro interno do servidor');
  }
};

exports.listUsers = async (request, h) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: 1 });
    return users;
  } catch (error) {
    return handleError(h, error, 'Erro ao listar usuários');
  }
};

exports.updateUserRole = async (request, h) => {
  try {
    const { id } = request.params;
    const { role } = request.payload || {};
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    if (!ROLES.includes(role)) {
      return h.response({ error: 'Papel inválido' }).code(400);
    }
    const user = await User.findByIdAndUpdate(id, { role }, { new: true, runValidators: true }).select('-password');
    if (!user) {
      return h.response({ error: 'Usuário não encontrado' }).code(404);
    }
    return publicUser(user);
  } catch (error) {
    return handleError(h, error, 'Erro ao atualizar papel do usuário');
  }
};
