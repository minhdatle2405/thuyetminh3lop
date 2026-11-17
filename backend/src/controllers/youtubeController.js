// Tầng 1: Controller xử lý nạp và dịch video YouTube
const youtubeService = require('../sevices/youtubeService');

async function handleLoadAndTranslateYoutube(req, res) {
  try {
    const { videoUrl, targetLanguage, voice } = req.body;
    if (!videoUrl) {
      return res.status(400).json({ success: false, message: 'Thiếu đường dẫn video YouTube (videoUrl).' });
    }

    const result = await youtubeService.processYoutubeSubtitlesAndAudio({
      videoUrl,
      targetLang: targetLanguage || 'vi',
      voice: voice || 'Nam',
    });

    return res.status(200).json({
      success: true,
      message: 'Nạp và dịch phụ đề YouTube thành công!',
      data: result,
    });
  } catch (err) {
    console.error('Lỗi nạp video YouTube:', err.message);
    return res.status(500).json({
      success: false,
      message: err.message || 'Lỗi khi xử lý video YouTube.',
    });
  }
}

module.exports = {
  handleLoadAndTranslateYoutube,
};
