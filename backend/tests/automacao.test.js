const path = require('path');
const fs = require('fs');

const src = path.join(__dirname, '..', 'src');

describe('Automação de Processos (Projeto 10) - estrutura do domínio', () => {
  it('deve conter os models de workflow, automationTask e integration', () => {
    ['models/workflowModel.js', 'models/automationTaskModel.js', 'models/integrationModel.js'].forEach(
      (f) => expect(fs.existsSync(path.join(src, f))).toBe(true)
    );
  });

  it('deve conter as rotas do domínio', () => {
    ['routes/workflow.js', 'routes/automation-task.js', 'routes/integration.js'].forEach((f) =>
      expect(fs.existsSync(path.join(src, f))).toBe(true)
    );
  });

  it('controllers devem exportar funções CRUD', () => {
    const workflowController = require('../src/controllers/workflowController');
    expect(typeof workflowController.getAll).toBe('function');
    expect(typeof workflowController.create).toBe('function');
    expect(typeof workflowController.remove).toBe('function');
  });
});
