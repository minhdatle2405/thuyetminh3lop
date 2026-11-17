// Tầng 1: Controller cho Giọng đọc AI & TTS
const ttsService = require('../sevices/ttsService');

function getVoices(req, res) {
  try {
    const { lang } = req.query;
    const voices = ttsService.getVoices(lang);
    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách giọng đọc AI thành công.',
      data: voices,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

async function synthesizeSpeech(req, res) {
  try {
    const { text, lang, voice, speed } = req.body;
    const result = await ttsService.generateSpeechAudio({
      text,
      lang,
      voiceName: voice,
      speed,
    });
    return res.status(200).json({
      success: true,
      message: 'Tạo giọng đọc AI thành công.',
      data: result,
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
}

module.exports = {
  getVoices,
  synthesizeSpeech,
};
