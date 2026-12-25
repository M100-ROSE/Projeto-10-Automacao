const Integration = require('../models/integrationModel');

exports.getAll = async (req, res) => {
  try {
    const integrations = await Integration.find({});
    res.json(integrations);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar integrações' });
  }
};

exports.getById = async (req, res) => {
  try {
    const integration = await Integration.findById(req.params.id);
    if (!integration) {
      return res.status(404).json({ error: 'Integração não encontrada' });
    }
    res.json(integration);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar integração' });
  }
};

exports.create = async (req, res) => {
  try {
    const integrationData = req.body;
    const integration = new Integration(integrationData);
    const saved = await integration.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const updateData = req.body;
    const integration = await Integration.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    if (!integration) {
      return res.status(404).json({ error: 'Integração não encontrada' });
    }
    res.json(integration);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const integration = await Integration.findByIdAndDelete(req.params.id);
    if (!integration) {
      return res.status(404).json({ error: 'Integração não encontrada' });
    }
    res.json({ message: 'Integração removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover integração' });
  }
};

exports.testConnection = async (req, res) => {
  try {
    const { id } = req.params;
    const integration = await Integration.findById(id);
    if (!integration) {
      return res.status(404).json({ error: 'Integração não encontrada' });
    }

    const { method = 'GET', body = {}, headers = {} } = integration;
    const fetch = (await import('node-fetch')).default;

    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...integration.headers,
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    };

    const response = await fetch(integration.url, options);
    const data = await response.text();

    res.json({
      status: response.status,
      url: integration.url,
      response: data.substring(0, 500),
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao testar conexão com integração' });
  }
};