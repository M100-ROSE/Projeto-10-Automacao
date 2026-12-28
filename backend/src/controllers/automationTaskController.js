const AutomationTask = require('../models/automationTaskModel');
const { isValidObjectId, handleError } = require('../utils/http');

const TASK_FIELDS = [
  'workflow',
  'name',
  'type',
  'status',
  'schedule',
  'endpoint',
  'method',
  'payload',
  'config',
  'nextRun',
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

exports.getAll = async (request, h) => {
  try {
    const tasks = await AutomationTask.find({})
      .populate('workflow', 'name')
      .sort({ createdAt: -1 });
    return tasks;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar tarefas automáticas');
  }
};

exports.getById = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const task = await AutomationTask.findById(id).populate('workflow', 'name');
    if (!task) {
      return h.response({ error: 'Tarefa não encontrada' }).code(404);
    }
    return task;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar tarefa');
  }
};

exports.create = async (request, h) => {
  try {
    const taskData = pick(request.payload, TASK_FIELDS);
    taskData.createdBy = request.user.id;
    const task = new AutomationTask(taskData);
    const saved = await task.save();
    return h.response(saved).code(201);
  } catch (error) {
    return handleError(h, error, 'Erro ao criar tarefa');
  }
};

exports.update = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const updateData = pick(request.payload, TASK_FIELDS);
    const task = await AutomationTask.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!task) {
      return h.response({ error: 'Tarefa não encontrada' }).code(404);
    }
    return task;
  } catch (error) {
    return handleError(h, error, 'Erro ao atualizar tarefa');
  }
};

exports.remove = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const task = await AutomationTask.findByIdAndDelete(id);
    if (!task) {
      return h.response({ error: 'Tarefa não encontrada' }).code(404);
    }
    return { message: 'Tarefa removida com sucesso' };
  } catch (error) {
    return handleError(h, error, 'Erro ao remover tarefa');
  }
};

exports.start = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const task = await AutomationTask.findById(id);
    if (!task) {
      return h.response({ error: 'Tarefa não encontrada' }).code(404);
    }
    task.status = 'running';
    task.lastRun = new Date();
    const saved = await task.save();
    return { message: 'Tarefa iniciada', task: saved };
  } catch (error) {
    return handleError(h, error, 'Erro ao iniciar tarefa');
  }
};

exports.complete = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const { result } = request.payload || {};
    const task = await AutomationTask.findById(id);
    if (!task) {
      return h.response({ error: 'Tarefa não encontrada' }).code(404);
    }
    task.status = 'completed';
    task.result = result || {};
    task.errorMessage = undefined;
    task.lastRun = new Date();
    const saved = await task.save();
    return { message: 'Tarefa concluída', task: saved };
  } catch (error) {
    return handleError(h, error, 'Erro ao concluir tarefa');
  }
};

exports.fail = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const { errorMessage } = request.payload || {};
    const task = await AutomationTask.findById(id);
    if (!task) {
      return h.response({ error: 'Tarefa não encontrada' }).code(404);
    }
    task.status = 'failed';
    task.errorMessage = errorMessage;
    task.lastRun = new Date();
    const saved = await task.save();
    return { message: 'Tarefa falhou', task: saved };
  } catch (error) {
    return handleError(h, error, 'Erro ao registrar falha da tarefa');
  }
};
