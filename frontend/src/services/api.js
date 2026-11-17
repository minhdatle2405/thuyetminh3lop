import axios from 'axios';

const BASE_URL = 'http://localhost:3001/api';

const narrationAPI = axios.create({
  baseURL: `${BASE_URL}/narration`,
  headers: {
    'Content-Type': 'application/json',
  },
});

const ttsAPI = axios.create({
  baseURL: `${BASE_URL}/tts`,
  headers: {
    'Content-Type': 'application/json',
  },
});

const youtubeAPI = axios.create({
  baseURL: `${BASE_URL}/youtube`,
  headers: {
    'Content-Type': 'application/json',
  },
});

const translateAPI = axios.create({
  baseURL: `${BASE_URL}/translate`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getSettings = () => narrationAPI.get('/settings');
export const startNarration = (settings) => narrationAPI.post('/start', settings);
export const stopNarration = () => narrationAPI.post('/stop');
export const updateLanguage = (targetLanguage) => narrationAPI.put('/language', { targetLanguage });
export const updateVoice = (voice) => narrationAPI.put('/voice', { voice });
export const updateSubtitles = (showSubtitles) => narrationAPI.put('/subtitles', { showSubtitles });
export const updateOriginalVolume = (originalVolume) => narrationAPI.put('/volume/original', { originalVolume });
export const updateNarrationVolume = (narrationVolume) => narrationAPI.put('/volume/narration', { narrationVolume });

// API cho giọng đọc AI & Text-To-Speech tự động
export const getAvailableVoices = (lang) => ttsAPI.get('/voices', { params: { lang } });
export const synthesizeSpeech = ({ text, lang, voice, speed }) => 
  ttsAPI.post('/synthesize', { text, lang, voice, speed });

// API nạp và dịch video YouTube
export const loadAndTranslateYoutube = ({ videoUrl, targetLanguage, voice }) =>
  youtubeAPI.post('/process', { videoUrl, targetLanguage, voice });

// API dịch tức thời cho phụ đề realtime và toàn bộ danh sách phụ đề
export const quickTranslate = ({ text, targetLang, voice }) =>
  translateAPI.post('/quick', { text, targetLang, voice });

export const retranslateAllSegments = ({ segments, targetLang, voice }) =>
  translateAPI.post('/retranslate-all', { segments, targetLang, voice });

export default narrationAPI;
