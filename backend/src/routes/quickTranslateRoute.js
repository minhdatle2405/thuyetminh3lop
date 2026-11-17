const express = require('express');
const quickTranslateController = require('../controllers/quickTranslateController');

const router = express.Router();

router.post('/quick', quickTranslateController.handleQuickTranslate);
router.post('/retranslate-all', quickTranslateController.handleRetranslateAll);

module.exports = router;
