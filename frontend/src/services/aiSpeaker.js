// Trình phát âm thanh AI chuẩn xác giữa Giọng Nữ và Giọng Nam

let currentAudio = null;
let currentVolume = 0.9;

export function stopCurrentAI() {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch (e) {}
    currentAudio = null;
  }
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }
}

/**
 * Điều chỉnh âm lượng tức thì cho giọng đọc đang phát
 */
export function setAIVolume(volume) {
  const safeVol = Math.max(0, Math.min(1, typeof volume === 'number' ? volume : 0.9));
  currentVolume = safeVol;
  if (currentAudio) {
    currentAudio.volume = safeVol;
  }
}

/**
 * Phát giọng đọc AI chuẩn tiếng Việt (hoặc en, ja)
 * - Giọng Nữ (Marin): Giữ nguyên bản giọng đọc tự nhiên, trong trẻo chuẩn Google TTS
 * - Giọng Nam (Nam): Giọng trầm ấm, nam tính với cao độ hạ sâu (pitch-shift nam trầm)
 */
export function playAISpeech(text, { lang = 'vi', voice = 'Marin', volume = 0.9 }) {
  return new Promise((resolve) => {
    if (!text || !text.trim()) {
      resolve(false);
      return;
    }

    stopCurrentAI();

    const safeVol = Math.max(0, Math.min(1, typeof volume === 'number' ? volume : 0.9));
    currentVolume = safeVol;

    // Nếu âm lượng = 0 thì không phát âm thanh
    if (safeVol === 0) {
      resolve(true);
      return;
    }

    const isFemale = voice === 'Marin' || String(voice).toLowerCase().includes('nữ') || String(voice).toLowerCase().includes('female');

    const cleanText = text.trim().slice(0, 200);
    const backendStreamUrl = `http://localhost:3001/api/tts/stream?text=${encodeURIComponent(cleanText)}&lang=${lang}&voice=${voice}&t=${Date.now()}`;
    const directGoogleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(cleanText)}&tl=${lang}&client=tw-ob&ttsspeed=1`;

    const playAudioElement = (url, isFallback = false) => {
      const audio = new Audio(url);
      currentAudio = audio;
      audio.volume = currentVolume;

      if (isFemale) {
        // GIỌNG NỮ: Giữ lại nguyên bản giọng trong trẻo, tự nhiên
        audio.preservesPitch = true;
        audio.playbackRate = 1.0;
      } else {
        // GIỌNG NAM: Giọng trầm ấm, nam tính đặc trưng
        audio.preservesPitch = false;
        if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = false;
        if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = false;
        audio.playbackRate = 0.72; // Hạ cao độ xuống dải tần số trầm nam ấm áp
      }

      audio.onended = () => {
        if (currentAudio === audio) currentAudio = null;
        resolve(true);
      };

      audio.onerror = (e) => {
        if (!isFallback) {
          console.warn('Lỗi kết nối stream backend, chuyển sang trực tiếp Google TTS:', e);
          playAudioElement(directGoogleUrl, true);
        } else {
          console.warn('Lỗi phát Google TTS trực tiếp, chuyển sang Web Speech:', e);
          speakViaWebSpeech(cleanText, lang, isFemale, currentVolume).then(resolve);
        }
      };

      audio.play().catch((err) => {
        if (!isFallback) {
          playAudioElement(directGoogleUrl, true);
        } else {
          speakViaWebSpeech(cleanText, lang, isFemale, currentVolume).then(resolve);
        }
      });
    };

    // Bắt đầu phát bằng Backend stream
    playAudioElement(backendStreamUrl, false);
  });
}

function speakViaWebSpeech(text, lang, isFemale, volume) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices() || [];

      // CHỈ chọn voice phù hợp với ngôn ngữ (tránh gán voice tiếng Anh cho tiếng Việt làm hỏng âm)
      const langPrefix = lang.toLowerCase();
      const matchedVoices = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith(langPrefix));

      if (matchedVoices.length > 0) {
        if (isFemale) {
          const femaleV = matchedVoices.find(v => /female|nữ|zira|susan|haruka|yuki|eva/i.test(v.name));
          utterance.voice = femaleV || matchedVoices[0];
          utterance.pitch = 1.1;
          utterance.rate = 1.0;
        } else {
          const maleV = matchedVoices.find(v => /male|nam|david|mark|an|george/i.test(v.name));
          utterance.voice = maleV || matchedVoices[0];
          utterance.pitch = 0.6; // Giọng trầm nam
          utterance.rate = 0.88;
        }
      } else {
        // Nếu không có voice tiếng Việt chuyên dụng, KHÔNG gán voice tiếng Anh
        utterance.pitch = isFemale ? 1.1 : 0.6; // Giọng trầm nam
        utterance.rate = isFemale ? 1.0 : 0.88;
      }

      if (lang === 'vi') utterance.lang = 'vi-VN';
      else if (lang === 'ja') utterance.lang = 'ja-JP';
      else utterance.lang = 'en-US';

      utterance.volume = Math.max(0, Math.min(1, volume));
      utterance.onend = () => resolve(true);
      utterance.onerror = () => resolve(false);

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      resolve(false);
    }
  });
}
