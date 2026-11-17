const express = require('express');
const ttsController = require('../controllers/ttsController');
const streamTTSController = require('../controllers/streamTTSController');

const router = express.Router();

router.get('/voices', ttsController.getVoices);
router.post('/synthesize', ttsController.synthesizeSpeech);
// Stream file âm thanh MP3 chuẩn giọng nữ / nam trực tiếp qua server
router.get('/stream', streamTTSController.handleStreamSpeech);

module.exports = router;
