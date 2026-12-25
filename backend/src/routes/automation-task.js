const express = require('express');
const router = express.Router();
const automationTaskController = require('../controllers/automationTaskController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, automationTaskController.getAll);
router.get('/:id', authMiddleware, automationTaskController.getById);
router.post('/', authMiddleware, automationTaskController.create);
router.put('/:id', authMiddleware, automationTaskController.update);
router.delete('/:id', authMiddleware, automationTaskController.remove);
router.put('/:id/start', authMiddleware, automationTaskController.start);
router.put('/:id/complete', authMiddleware, automationTaskController.complete);
router.put('/:id/fail', authMiddleware, automationTaskController.fail);

module.exports = router;