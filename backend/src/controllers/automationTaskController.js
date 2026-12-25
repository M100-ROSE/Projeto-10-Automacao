const AutomationTask = require('../models/automationTaskModel');

exports.getAll = async (req, res) => {
  try {
    const tasks = await AutomationTask.find({}).populate('workflow', 'name');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar tarefas automáticas' });
  }
};

exports.getById = async (req, res) => {
  try {
    const task = await AutomationTask.findById(req.params.id).populate('workflow', 'name');
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar tarefa' });
  }
};

exports.create = async (req, res) => {
  try {
    const taskData = req.body;
    const task = new AutomationTask(taskData);
    const saved = await task.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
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

exports.remove = async (req, res) => {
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

exports.start = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await AutomationTask.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    task.status = 'running';
    task.lastRun = new Date();
    const saved = await task.save();
    res.json({ message: 'Tarefa iniciada', task: saved });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao iniciar tarefa' });
  }
};

exports.complete = async (req, res) => {
  try {
    const { id } = req.params;
    const { result } = req.body;
    const task = await AutomationTask.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    task.status = 'completed';
    task.result = result || {};
    task.lastRun = new Date();
    const saved = await task.save();
    res.json({ message: 'Tarefa concluída', task: saved });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao concluir tarefa' });
  }
};

exports.fail = async (req, res) => {
  try {
    const { id } = req.params;
    const { errorMessage } = req.body;
    const task = await AutomationTask.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    task.status = 'failed';
    task.errorMessage = errorMessage;
    task.lastRun = new Date();
    const saved = await task.save();
    res.json({ message: 'Tarefa falhou', task: saved });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao registrar falha da tarefa' });
  }
};