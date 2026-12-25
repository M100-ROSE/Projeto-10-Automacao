const express = require('express');
const router = express.Router();
const workflowController = require('../controllers/workflowController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, workflowController.getAll);
router.get('/:id', authMiddleware, workflowController.getById);
router.post('/', authMiddleware, workflowController.create);
router.put('/:id', authMiddleware, workflowController.update);
router.delete('/:id', authMiddleware, workflowController.remove);

// Tarefas de automação vinculadas ao fluxo
router.post('/:id/tasks', authMiddleware, workflowController.createAutomationTask);
router.get('/:id/tasks', authMiddleware, workflowController.getAutomationTasksByWorkflow);
router.put('/tasks/:id', authMiddleware, workflowController.updateAutomationTask);
router.delete('/tasks/:id', authMiddleware, workflowController.removeAutomationTask);

module.exports = router;