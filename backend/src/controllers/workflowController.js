const Workflow = require('../models/workflowModel');
const AutomationTask = require('../models/automationTaskModel');
const { isValidObjectId, handleError } = require('../utils/http');

const WORKFLOW_FIELDS = [
  'name',
  'description',
  'status',
  'triggers',
  'config',
  'steps',
  'metadata',
];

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
    const workflows = await Workflow.find({})
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    return workflows;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar fluxos');
  }
};

exports.getById = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const workflow = await Workflow.findById(id).populate('createdBy', 'name email');
    if (!workflow) {
      return h.response({ error: 'Fluxo não encontrado' }).code(404);
    }
    return workflow;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar fluxo');
  }
};

exports.create = async (request, h) => {
  try {
    const workflowData = pick(request.payload, WORKFLOW_FIELDS);
    workflowData.createdBy = request.user.id;
    const workflow = new Workflow(workflowData);
    const saved = await workflow.save();
    return h.response(saved).code(201);
  } catch (error) {
    return handleError(h, error, 'Erro ao criar fluxo');
  }
};

exports.update = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const updateData = pick(request.payload, WORKFLOW_FIELDS);
    const workflow = await Workflow.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email');
    if (!workflow) {
      return h.response({ error: 'Fluxo não encontrado' }).code(404);
    }
    return workflow;
  } catch (error) {
    return handleError(h, error, 'Erro ao atualizar fluxo');
  }
};

exports.remove = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const workflow = await Workflow.findByIdAndDelete(id);
    if (!workflow) {
      return h.response({ error: 'Fluxo não encontrado' }).code(404);
    }
    await AutomationTask.deleteMany({ workflow: id });
    return { message: 'Fluxo removido com sucesso' };
  } catch (error) {
    return handleError(h, error, 'Erro ao remover fluxo');
  }
};

exports.createAutomationTask = async (request, h) => {
  try {
    const workflowId = request.params.id;
    if (!isValidObjectId(workflowId)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const workflow = await Workflow.findById(workflowId);
    if (!workflow) {
      return h.response({ error: 'Fluxo não encontrado' }).code(404);
    }

    const taskData = pick(request.payload, TASK_FIELDS);
    taskData.workflow = workflowId;
    taskData.createdBy = request.user.id;
    const task = new AutomationTask(taskData);
    const saved = await task.save();
    return h.response(saved).code(201);
  } catch (error) {
    return handleError(h, error, 'Erro ao criar tarefa');
  }
};

exports.getAutomationTasksByWorkflow = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const tasks = await AutomationTask.find({ workflow: id }).sort({ createdAt: -1 });
    return tasks;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar tarefas');
  }
};

exports.updateAutomationTask = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const updateData = pick(request.payload, TASK_FIELDS);
    delete updateData.workflow;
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

exports.removeAutomationTask = async (request, h) => {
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
