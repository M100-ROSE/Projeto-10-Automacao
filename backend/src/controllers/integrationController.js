const Integration = require('../models/integrationModel');
const { isValidObjectId, handleError } = require('../utils/http');

const INTEGRATION_FIELDS = [
  'name',
  'description',
  'type',
  'url',
  'method',
  'headers',
  'auth_type',
  'auth_credentials',
  'body_template',
  'status',
  'timeout',
];

function pick(source, fields) {
  const result = {};
  fields.forEach((field) => {
    if (source && source[field] !== undefined) {
      result[field] = source[field];
    }
  });
  return result;
}

function buildAuthHeaders(integration) {
  const credentials = integration.auth_credentials || {};
  const authType = integration.auth_type || 'none';

  if (authType === 'bearer' && credentials.token) {
    return { Authorization: `Bearer ${credentials.token}` };
  }
  if (authType === 'basic' && credentials.username !== undefined) {
    const token = Buffer.from(
      `${credentials.username}:${credentials.password || ''}`
    ).toString('base64');
    return { Authorization: `Basic ${token}` };
  }
  if (authType === 'api_key' && credentials.key) {
    return { [credentials.header || 'x-api-key']: credentials.key };
  }
  return {};
}

exports.getAll = async (request, h) => {
  try {
    const integrations = await Integration.find({}).sort({ createdAt: -1 });
    return integrations;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar integrações');
  }
};

exports.getById = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const integration = await Integration.findById(id);
    if (!integration) {
      return h.response({ error: 'Integração não encontrada' }).code(404);
    }
    return integration;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar integração');
  }
};

exports.create = async (request, h) => {
  try {
    const integrationData = pick(request.payload, INTEGRATION_FIELDS);
    integrationData.createdBy = request.user.id;
    const integration = new Integration(integrationData);
    const saved = await integration.save();
    return h.response(saved).code(201);
  } catch (error) {
    return handleError(h, error, 'Erro ao criar integração');
  }
};

exports.update = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const updateData = pick(request.payload, INTEGRATION_FIELDS);
    const integration = await Integration.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!integration) {
      return h.response({ error: 'Integração não encontrada' }).code(404);
    }
    return integration;
  } catch (error) {
    return handleError(h, error, 'Erro ao atualizar integração');
  }
};

exports.remove = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const integration = await Integration.findByIdAndDelete(id);
    if (!integration) {
      return h.response({ error: 'Integração não encontrada' }).code(404);
    }
    return { message: 'Integração removida com sucesso' };
  } catch (error) {
    return handleError(h, error, 'Erro ao remover integração');
  }
};

exports.testConnection = async (request, h) => {
  let integration;
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    integration = await Integration.findById(id);
    if (!integration) {
      return h.response({ error: 'Integração não encontrada' }).code(404);
    }

    const method = (integration.method || 'GET').toUpperCase();
    const headers = {
      'Content-Type': 'application/json',
      ...buildAuthHeaders(integration),
      ...(integration.headers || {}),
    };
    const options = { method, headers };

    if (!['GET', 'HEAD'].includes(method)) {
      if (integration.body_template) {
        options.body = integration.body_template;
      } else {
        options.body = JSON.stringify({});
      }
    }

    const timeout = Number(integration.timeout) > 0 ? Number(integration.timeout) : 30000;
    options.signal = AbortSignal.timeout(timeout);

    const response = await fetch(integration.url, options);
    const data = await response.text();

    integration.last_request = new Date();
    if (response.ok) {
      integration.success_count = (integration.success_count || 0) + 1;
      integration.status = 'active';
    } else {
      integration.error_count = (integration.error_count || 0) + 1;
      integration.status = 'error';
    }
    await integration.save();

    return {
      status: response.status,
      url: integration.url,
      response: data.substring(0, 500),
    };
  } catch (error) {
    if (integration) {
      try {
        integration.last_request = new Date();
        integration.error_count = (integration.error_count || 0) + 1;
        integration.status = 'error';
        await integration.save();
      } catch (saveError) {
        // mantém o erro original da conexão
      }
    }
    return h.response({
      error: 'Erro ao testar conexão com integração',
      details: error.message,
    }).code(502);
  }
};
