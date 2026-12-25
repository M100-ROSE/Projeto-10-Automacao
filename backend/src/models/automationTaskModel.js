const mongoose = require('mongoose');

const automationTaskSchema = new mongoose.Schema({
  workflow: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workflow',
    required: true,
  },
  name: {
    type: String,
    required: [true, 'Nome da tarefa é obrigatório'],
    trim: true,
  },
  type: {
    type: String,
    enum: ['cron', 'webhook', 'timer', 'api'],
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed'],
    default: 'pending',
  },
  schedule: {
    type: String,
    trim: true,
    default: '0 */5 * * *',
  },
  endpoint: {
    type: String,
    trim: true,
  },
  method: {
    type: String,
    enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    default: 'POST',
  },
  payload: {
    type: {},
    default: {},
  },
  lastRun: {
    type: Date,
  },
  nextRun: {
    type: Date,
  },
  result: {
    type: {},
    default: {},
  },
  config: {
    type: {},
    default: {},
  },
  errorMessage: {
    type: String,
    trim: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('AutomationTask', automationTaskSchema);