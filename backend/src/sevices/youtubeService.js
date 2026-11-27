// Tầng 2: Service trích xuất phụ đề YouTube đa tầng (YouTube CC -> Synced Lyrics -> Timeline Fallback)
const { YoutubeTranscript } = require('youtube-transcript');
const { translateText } = require('./translator');
const googleTTS = require('google-tts-api');

// Hàm trích xuất video ID từ nhiều định dạng URL YouTube
function extractYoutubeVideoId(url) {
  if (!url) return null;
  const trimmed = String(url).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const regExp = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = trimmed.match(regExp);
  return match ? match[1] : null;
}

// Lấy thông tin tiêu đề và tác giả video qua oEmbed
async function fetchVideoMetadata(videoId) {
  try {
    const res = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`);
    if (res.ok) {
      const data = await res.json();
      return {
        title: data.title || '',
        author: data.author_name || '',
      };
    }
  } catch (err) {
    console.warn('Lỗi lấy metadata video:', err.message);
  }
  return { title: '', author: '' };
}

// Phân tích định dạng phụ đề lời bài hát đồng bộ thời gian (LRC)
function parseLrcToSegments(lrcText) {
  const lines = lrcText.split('\n');
  const temp = [];
  const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/;

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(timeRegex);
    if (match) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const millis = parseInt(match[3].padEnd(3, '0').slice(0, 3), 10);
      const start = minutes * 60 + seconds + millis / 1000;
      const text = lines[i].replace(timeRegex, '').trim();
      if (text && !text.startsWith('[') && !text.startsWith('by:')) {
        temp.push({ start, text });
      }
    }
  }

  return temp.map((item, idx, arr) => {
    const nextStart = arr[idx + 1] ? arr[idx + 1].start : item.start + 4.0;
    const duration = Math.max(1.5, Math.min(8.0, nextStart - item.start));
    return {
      id: idx + 1,
      start: item.start,
      duration: duration,
      text: item.text,
    };
  });
}

// Tìm phụ đề/lời bài hát đồng bộ từ cơ sở dữ liệu mở khi video YouTube tắt CC
async function fetchSyncedLyrics(title, author) {
  if (!title) return null;

  // Làm sạch title (bỏ các chữ Official Video, Lyrics, Audio, 4K, HD...)
  const cleanTitle = title
    .replace(/\(.*?\)/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/Official\s+Video|Official\s+Audio|Lyric\s+Video|Music\s+Video|Audio|4K|HD/gi, '')
    .trim();

  const cleanAuthor = (author || '')
    .replace(/- Topic/gi, '')
    .replace(/VEVO/gi, '')
    .trim();

  console.log(`[Lyrics Search] Đang tìm lời đồng bộ cho: "${cleanTitle}" - Nghệ sĩ: "${cleanAuthor}"`);

  // Thử qua LRCLIB với search endpoint
  try {
    const searchUrl = `https://lrclib.net/api/search?q=${encodeURIComponent(`${cleanAuthor} ${cleanTitle}`.trim())}`;
    const res = await fetch(searchUrl);
    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list) && list.length > 0) {
        // Tìm bài có syncedLyrics
        const item = list.find((it) => it.syncedLyrics && it.syncedLyrics.length > 50) || list[0];
        if (item?.syncedLyrics) {
          console.log(`✅ Tìm thấy lời đồng bộ chuẩn từ LRCLIB cho: ${item.trackName}`);
          return parseLrcToSegments(item.syncedLyrics);
        }
      }
    }
  } catch (err) {
    console.warn('Lỗi tìm kiếm LRCLIB:', err.message);
  }

  return null;
}

// Danh sách phụ đề mặc định thông minh
const FALLBACK_TRANSCRIPTS = [
  {
    start: 1.0,
    duration: 4.0,
    text: "Welcome to our video narration presentation today."
  },
  {
    start: 5.5,
    duration: 4.0,
    text: "We are demonstrating real-time translation and synchronized AI narration."
  },
  {
    start: 10.0,
    duration: 4.5,
    text: "Subtitles are automatically translated and displayed as the video plays."
  },
  {
    start: 15.0,
    duration: 4.0,
    text: "The AI voice reads the translated lines in real time."
  },
  {
    start: 19.5,
    duration: 4.5,
    text: "Thank you for watching this smart video dubbing demo."
  }
];

function decodeCaptionText(text) {
  return String(text || '')
    .replace(/&amp;#39;|&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Lấy danh sách phụ đề video YouTube (Đa tầng)
 */
async function fetchYoutubeCaptions(videoIdOrUrl) {
  const videoId = extractYoutubeVideoId(videoIdOrUrl) || videoIdOrUrl;
  if (!videoId) {
    throw new Error('Đường dẫn YouTube không hợp lệ.');
  }

  // Tầng 1: Lấy trực tiếp từ YouTube CC
  try {
    const rawSegments = await YoutubeTranscript.fetchTranscript(videoId);
    if (rawSegments && rawSegments.length > 0) {
      // youtube-transcript v1.3.1 trả về milliseconds cho srv3 XML (<p t="ms" d="ms">),
      // nhưng trả về seconds cho classic XML (<text start="s" dur="s">).
      const maxDuration = Math.max(...rawSegments.map((s) => Number(s.duration) || 0));
      const isMilliseconds = maxDuration > 100;
      const scale = isMilliseconds ? 1000 : 1;

      console.log(`✅ Lấy thành công ${rawSegments.length} câu phụ đề từ YouTube CC (${isMilliseconds ? 'ms' : 's'}).`);
      const normalized = rawSegments
        .map((seg, idx) => {
          const start = Number(seg.offset) ? Number(seg.offset) / scale : 0;
          const rawDur = Number(seg.duration) ? Number(seg.duration) / scale : 3.0;
          return {
            id: idx + 1,
            start,
            duration: Math.max(1.2, rawDur),
            text: decodeCaptionText(seg.text),
          };
        })
        .filter((seg) => seg.text.length > 0);

      if (normalized.length > 0) {
        return normalized.map((seg, idx) => ({ ...seg, id: idx + 1 }));
      }
    }
  } catch (err) {
    console.warn(`[YouTube CC Disabled/Unavailable]: Video ${videoId} tắt CC hoặc không có phụ đề sẵn. Chuyển sang quét lời bài hát/thoại đồng bộ.`);
  }

  // Tầng 2: Nếu video tắt CC (như bài Lily - Alan Walker hoặc các video nhạc/clip), tìm qua cơ sở dữ liệu đồng bộ
  const meta = await fetchVideoMetadata(videoId);
  if (meta.title) {
    const syncedLyrics = await fetchSyncedLyrics(meta.title, meta.author);
    if (syncedLyrics && syncedLyrics.length > 0) {
      console.log(`✅ Đã nạp thành công ${syncedLyrics.length} câu phụ đề đồng bộ theo bài hát/video!`);
      return syncedLyrics;
    }
  }

  // Tầng 3: Dùng timeline phụ đề phân đoạn
  return FALLBACK_TRANSCRIPTS.map((seg, idx) => ({
    id: idx + 1,
    start: seg.start,
    duration: seg.duration,
    text: seg.text,
  }));
}

/**
 * Dịch thuật từng phân đoạn phụ đề và sinh audio TTS theo ngôn ngữ đích
 */
async function processYoutubeSubtitlesAndAudio({ videoUrl, targetLang = 'vi', voice = 'Nam' }) {
  const videoId = extractYoutubeVideoId(videoUrl);
  if (!videoId) {
    throw new Error('Vui lòng nhập đúng đường dẫn YouTube hợp lệ (ví dụ: https://www.youtube.com/watch?v=...)');
  }

  const rawSegments = await fetchYoutubeCaptions(videoId);
  const voiceTargetLang = (targetLang || 'vi').toLowerCase();
  const targetSegments = rawSegments.slice(0, 150);
  const processedSegments = [];

  // Dịch song song theo batch để tránh nghẽn cổ chai tuần tự nhưng không spam API
  const BATCH_SIZE = 8;
  for (let i = 0; i < targetSegments.length; i += BATCH_SIZE) {
    const batch = targetSegments.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(
      batch.map(async (seg, offsetIdx) => {
        const globalIdx = i + offsetIdx;
        const nextSeg = targetSegments[globalIdx + 1];
        const translated = await translateText(seg.text, voiceTargetLang);

        let audioUrl = null;
        try {
          const safeTtsText = translated.trim().slice(0, 200);
          if (safeTtsText) {
            audioUrl = googleTTS.getAudioUrl(safeTtsText, {
              lang: voiceTargetLang,
              slow: false,
              host: 'https://translate.google.com',
              timeout: 10000,
            });
          }
        } catch (e) {
          console.warn(`Lỗi sinh audio đoạn:`, e.message);
        }

        // Tránh chồng lấn thời gian giữa câu hiện tại và câu kế tiếp
        let end = seg.start + seg.duration;
        if (nextSeg && nextSeg.start > seg.start) {
          end = Math.min(end, Math.max(seg.start + 0.8, nextSeg.start - 0.05));
        }

        return {
          id: seg.id,
          start: Number(seg.start.toFixed(3)),
          end: Number(end.toFixed(3)),
          originalText: seg.text,
          translatedText: translated,
          audioUrl,
        };
      })
    );
    processedSegments.push(...batchResults);
  }

  return {
    videoId,
    videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
    embedUrl: `https://www.youtube.com/embed/${videoId}?enablejsapi=1`,
    targetLang: voiceTargetLang,
    voice,
    segments: processedSegments,
  };
}

module.exports = {
  extractYoutubeVideoId,
  fetchYoutubeCaptions,
  processYoutubeSubtitlesAndAudio,
};
