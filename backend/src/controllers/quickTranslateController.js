const quickTranslateService = require('../sevices/quickTranslateService');

async function handleQuickTranslate(req, res) {
  try {
    const { text, targetLang, voice } = req.body;
    const result = await quickTranslateService.translateTextAndSynthesize({
      text,
      targetLang: targetLang || 'vi',
      voice: voice || 'Nam',
    });
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

async function handleRetranslateAll(req, res) {
  try {
    const { segments, targetLang, voice } = req.body;
    const result = await quickTranslateService.retranslateSegmentsList({
      segments,
      targetLang: targetLang || 'vi',
      voice: voice || 'Nam',
    });
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  handleQuickTranslate,
  handleRetranslateAll,
};
