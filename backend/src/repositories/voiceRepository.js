// Tầng 3: Data Access Layer cho Voice Profile & Giọng đọc AI
// Tương thích với bảng VOICE_PROFILE trong database video_narration_db

let voiceProfiles = [
  {
    voiceId: 1,
    voiceName: 'Nam',
    languageCode: 'vi',
    providerName: 'Google Cloud TTS',
    providerVoiceId: 'vi-VN-Standard-B',
    gender: 'MALE',
    description: 'Giọng Nam miền Bắc - truyền cảm, chuẩn phát âm tiếng Việt',
    isActive: true,
  },
  {
    voiceId: 2,
    voiceName: 'Marin',
    languageCode: 'vi',
    providerName: 'Google Cloud TTS',
    providerVoiceId: 'vi-VN-Standard-A',
    gender: 'FEMALE',
    description: 'Giọng Nữ miền Nam - nhẹ nhàng, tự nhiên',
    isActive: true,
  },
  {
    voiceId: 3,
    voiceName: 'David',
    languageCode: 'en',
    providerName: 'Google Cloud TTS',
    providerVoiceId: 'en-US-Standard-B',
    gender: 'MALE',
    description: 'Natural English Male Voice (US Accent)',
    isActive: true,
  },
  {
    voiceId: 4,
    voiceName: 'Emma',
    languageCode: 'en',
    providerName: 'Google Cloud TTS',
    providerVoiceId: 'en-US-Standard-C',
    gender: 'FEMALE',
    description: 'Warm English Female Voice (US Accent)',
    isActive: true,
  },
  {
    voiceId: 5,
    voiceName: 'Kenji',
    languageCode: 'ja',
    providerName: 'Google Cloud TTS',
    providerVoiceId: 'ja-JP-Standard-C',
    gender: 'MALE',
    description: 'Standard Japanese Male Voice',
    isActive: true,
  },
  {
    voiceId: 6,
    voiceName: 'Sakura',
    languageCode: 'ja',
    providerName: 'Google Cloud TTS',
    providerVoiceId: 'ja-JP-Standard-A',
    gender: 'FEMALE',
    description: 'Sweet Japanese Female Voice',
    isActive: true,
  }
];

function getAll() {
  return [...voiceProfiles];
}

function getActiveVoices() {
  return voiceProfiles.filter((v) => v.isActive);
}

function getByLanguage(lang) {
  return voiceProfiles.filter(
    (v) => v.isActive && v.languageCode.toLowerCase() === lang.toLowerCase()
  );
}

function getByName(name) {
  return (
    voiceProfiles.find(
      (v) => v.voiceName.toLowerCase() === String(name).toLowerCase()
    ) || null
  );
}

function getById(id) {
  return voiceProfiles.find((v) => v.voiceId === Number(id)) || null;
}

function create(voice) {
  const newVoice = {
    voiceId: Date.now(),
    isActive: true,
    ...voice,
  };
  voiceProfiles.push(newVoice);
  return newVoice;
}

module.exports = {
  getAll,
  getActiveVoices,
  getByLanguage,
  getByName,
  getById,
  create,
};
