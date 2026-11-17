const express = require('express');
const youtubeController = require('../controllers/youtubeController');

const router = express.Router();

router.post('/process', youtubeController.handleLoadAndTranslateYoutube);

module.exports = router;
