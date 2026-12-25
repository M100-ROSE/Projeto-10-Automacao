const mongoose = require('mongoose');

const workflowSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do fluxo é obrigatório'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  status: {
    type: String,
    enum: ['ativo', 'inativo', 'paused'],
    default: 'ativo',
  },
  triggers: {
    type: String,
    enum: ['cron', 'webhook', 'timer'],
    default: 'cron',
  },
  config: {
    type: {},
    default: {},
  },
  steps: [
    {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      type: {
        type: String,
        enum: ['task', 'condition', 'branch'],
        default: 'task',
      },
      automationTask: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AutomationTask',
      },
      dependsOn: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'AutomationTask',
        },
      ],
      runIf: {
        type: String,
        enum: ['always', 'success', 'failure'],
        default: 'always',
      },
      config: {
        type: {},
        default: {},
      },
    },
  ],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  metadata: {
    type: {},
    default: {},
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Workflow', workflowSchema);