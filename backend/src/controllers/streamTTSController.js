// Controller xuất luồng Audio TTS trực tiếp từ server
// Giọng đọc AI tiếng Việt chuẩn xác (nữ và nam) qua Google TTS
const fetch = globalThis.fetch || require('node-fetch');

// Cache in-memory để tăng tốc độ phát lại và giảm tải request
const audioCache = new Map();
const MAX_CACHE_SIZE = 200;

async function handleStreamSpeech(req, res) {
  try {
    const text = req.query.text || '';
    const lang = req.query.lang || 'vi';

    if (!text || !text.trim()) {
      return res.status(400).send('Missing text parameter');
    }

    const cleanText = text.trim().slice(0, 200);
    const cacheKey = `${lang}:${cleanText}`;

    // Kiểm tra cache
    if (audioCache.has(cacheKey)) {
      const cachedBuffer = audioCache.get(cacheKey);
      res.set({
        'Content-Type': 'audio/mpeg',
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400',
        'Content-Length': cachedBuffer.length,
      });
      return res.end(cachedBuffer);
    }

    const encodedText = encodeURIComponent(cleanText);
    const googleTTSUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=${lang}&client=tw-ob&ttsspeed=1`;

    const response = await fetch(googleTTSUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://translate.google.com/',
      },
    });

    if (!response.ok) {
      return res.status(500).send('Google TTS service error');
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Lưu vào cache
    if (audioCache.size >= MAX_CACHE_SIZE) {
      const firstKey = audioCache.keys().next().value;
      audioCache.delete(firstKey);
    }
    audioCache.set(cacheKey, buffer);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400',
      'Content-Length': buffer.length,
    });

    return res.end(buffer);
  } catch (err) {
    console.error('Lỗi stream audio TTS:', err);
    return res.status(500).send(err.message);
  }
}

module.exports = {
  handleStreamSpeech,
};
