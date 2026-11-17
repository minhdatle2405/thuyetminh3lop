// Tầng 2: Service Layer xử lý chuyển văn bản thành giọng nói AI (Text-To-Speech)
const googleTTS = require('google-tts-api');
const voiceRepository = require('../repositories/voiceRepository');

/**
 * Lấy danh sách giọng đọc AI đang hoạt động
 */
function getVoices(lang) {
  if (lang) {
    return voiceRepository.getByLanguage(lang);
  }
  return voiceRepository.getActiveVoices();
}

/**
 * Sinh URL audio thuyết minh tự động từ văn bản bằng AI
 * @param {string} text - Nội dung câu cần đọc
 * @param {string} lang - Mã ngôn ngữ (vi, en, ja, ...)
 * @param {string} voiceName - Tên giọng (Nam, Marin, David,...)
 * @param {number} speed - Tốc độ đọc (mặc định 1.0)
 */
async function generateSpeechAudio({ text, lang = 'vi', voiceName = 'Nam', speed = 1.0 }) {
  if (!text || !text.trim()) {
    throw new Error('Văn bản (text) để AI đọc không được để trống.');
  }

  const voice = voiceRepository.getByName(voiceName);
  const targetLang = (voice ? voice.languageCode : lang) || 'vi';

  try {
    // google-tts-api tạo URL trực tiếp từ dịch vụ Text-To-Speech của Google
    const audioUrl = googleTTS.getAudioUrl(text.trim(), {
      lang: targetLang,
      slow: speed < 0.9,
      host: 'https://translate.google.com',
      timeout: 10000,
    });

    return {
      success: true,
      text: text.trim(),
      language: targetLang,
      voice: voiceName,
      audioUrl,
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    throw new Error(`Lỗi khi tạo giọng đọc AI: ${err.message}`);
  }
}

module.exports = {
  getVoices,
  generateSpeechAudio,
};
