/**
 * Module dịch thuật đa tầng chính xác cao & chống lỗi Too Many Requests
 * Ưu tiên:
 * 1. Google Translate GTX API (chuẩn ngữ nghĩa, tức thì, không bị chặn 429)
 * 2. MyMemory Translation API (dự phòng)
 */

async function translateText(text, targetLang = 'vi') {
  if (!text || !text.trim()) return '';
  const trimmed = text.trim();
  const lang = targetLang.toLowerCase();

  // 1. Thử qua Google Translate GTX endpoint
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translated = data[0].map((item) => item[0]).join('');
        if (translated && translated.trim()) {
          return translated.trim();
        }
      }
    }
  } catch (err) {
    console.warn(`[GTX Translate Fail]:`, err.message);
  }

  // 2. Dự phòng bằng MyMemory API
  try {
    const memUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=autodetect|${lang}`;
    const memRes = await fetch(memUrl);
    if (memRes.ok) {
      const memData = await memRes.json();
      if (memData?.responseData?.translatedText) {
        return memData.responseData.translatedText;
      }
    }
  } catch (memErr) {
    console.warn(`[MyMemory Fail]:`, memErr.message);
  }

  // Trường hợp bất khả kháng, trả về nguyên văn
  return trimmed;
}

module.exports = {
  translateText,
};
