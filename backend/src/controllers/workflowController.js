const Workflow = require('../models/workflowModel');
const AutomationTask = require('../models/automationTaskModel');

exports.getAll = async (req, res) => {
  try {
    const workflows = await Workflow.find({}).populate('createdBy', 'name email');
    res.json(workflows);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar fluxos' });
  }
};

exports.getById = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id).populate('createdBy', 'name email');
    if (!workflow) {
      return res.status(404).json({ error: 'Fluxo não encontrado' });
    }
    res.json(workflow);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar fluxo' });
  }
};

exports.create = async (req, res) => {
  try {
    const workflowData = req.body;
    const workflow = new Workflow(workflowData);
    const saved = await workflow.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const updateData = req.body;
    const workflow = await Workflow.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    if (!workflow) {
      return res.status(404).json({ error: 'Fluxo não encontrado' });
    }
    res.json(workflow);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const workflow = await Workflow.findByIdAndDelete(req.params.id);
    if (!workflow) {
      return res.status(404).json({ error: 'Fluxo não encontrado' });
    }
    res.json({ message: 'Fluxo removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover fluxo' });
  }
};

exports.createAutomationTask = async (req, res) => {
  try {
    const { workflowId, name, type, config } = req.body;
    const task = new AutomationTask({
      workflow: workflowId,
      name,
      type,
      config,
    });
    const saved = await task.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getAutomationTasksByWorkflow = async (req, res) => {
  try {
    const tasks = await AutomationTask.find({ workflow: req.params.id });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar tarefas' });
  }
};

exports.updateAutomationTask = async (req, res) => {
  try {
    const updateData = req.body;
    const task = await AutomationTask.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    res.json(task);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.removeAutomationTask = async (req, res) => {
  try {
    const task = await AutomationTask.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    res.json({ message: 'Tarefa removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover tarefa' });
  }
};