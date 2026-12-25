const express = require('express');
const router = express.Router();
const integrationController = require('../controllers/integrationController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, integrationController.getAll);
router.get('/:id', authMiddleware, integrationController.getById);
router.post('/', authMiddleware, integrationController.create);
router.put('/:id', authMiddleware, integrationController.update);
router.delete('/:id', authMiddleware, integrationController.remove);
router.post('/:id/test', authMiddleware, integrationController.testConnection);

module.exports = router;