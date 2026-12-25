const mongoose = require('mongoose');

const integrationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome da integração é obrigatório'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  type: {
    type: String,
    enum: ['webhook', 'rest_api', 'ftp', 'smtp'],
    required: true,
  },
  url: {
    type: String,
    required: [true, 'URL da integração é obrigatória'],
    trim: true,
    match: [/^https?:\/\//, 'URL deve começar com http:// ou https://'],
  },
  method: {
    type: String,
    enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    default: 'GET',
  },
  headers: {
    type: {},
    default: {},
  },
  auth_type: {
    type: String,
    enum: ['none', 'basic', 'bearer', 'api_key'],
    default: 'none',
  },
  auth_credentials: {
    type: {},
    default: {},
  },
  body_template: {
    type: String,
    trim: true,
    default: '',
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'error'],
    default: 'active',
  },
  last_request: {
    type: Date,
  },
  error_count: {
    type: Number,
    default: 0,
  },
  success_count: {
    type: Number,
    default: 0,
  },
  timeout: {
    type: Number,
    default: 30000,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Integration', integrationSchema);