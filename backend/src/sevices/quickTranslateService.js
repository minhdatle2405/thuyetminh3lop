// Tầng 2: Service dịch thuật nhanh và cập nhật danh sách phụ đề theo ngôn ngữ đích
const { translateText } = require('./translator');
const googleTTS = require('google-tts-api');

/**
 * Dịch nhanh 1 câu và sinh TTS
 */
async function translateTextAndSynthesize({ text, targetLang = 'vi', voice = 'Nam' }) {
  if (!text || !text.trim()) {
    return { translatedText: '', audioUrl: null };
  }

  const lang = targetLang.toLowerCase();
  const translated = await translateText(text, lang);

  let audioUrl = null;
  try {
    audioUrl = googleTTS.getAudioUrl(translated, {
      lang: lang,
      slow: false,
      host: 'https://translate.google.com',
      timeout: 10000,
    });
  } catch (err) {
    console.warn(`Sinh TTS nhanh lỗi: ${err.message}`);
  }

  return {
    originalText: text,
    translatedText: translated,
    targetLang: lang,
    voice,
    audioUrl,
  };
}

/**
 * Dịch lại toàn bộ danh sách phân đoạn phụ đề theo ngôn ngữ đích mới được chọn
 */
async function retranslateSegmentsList({ segments = [], targetLang = 'vi', voice = 'Nam' }) {
  const updatedSegments = [];
  const lang = targetLang.toLowerCase();
  const BATCH_SIZE = 8;

  for (let i = 0; i < segments.length; i += BATCH_SIZE) {
    const batch = segments.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(
      batch.map(async (seg) => {
        const textToTranslate = seg.originalText || seg.text || '';
        const translated = await translateText(textToTranslate, lang);

        let audioUrl = null;
        try {
          const safeTtsText = translated.trim().slice(0, 200);
          if (safeTtsText) {
            audioUrl = googleTTS.getAudioUrl(safeTtsText, {
              lang: lang,
              slow: false,
              host: 'https://translate.google.com',
              timeout: 10000,
            });
          }
        } catch (e) {
          console.warn(`Sinh audio phân đoạn lỗi:`, e.message);
        }

        return {
          ...seg,
          translatedText: translated,
          audioUrl,
        };
      })
    );
    updatedSegments.push(...batchResults);
  }

  return updatedSegments;
}

module.exports = {
  translateTextAndSynthesize,
  retranslateSegmentsList,
};
