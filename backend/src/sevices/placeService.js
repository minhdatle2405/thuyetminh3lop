// Tầng 2: Service Layer
// Xử lý nghiệp vụ thuyết minh địa điểm, lọc theo ngôn ngữ, tìm kiếm và định dạng thuyết minh

const placeRepository = require('../repositories/placeRepository');

function getAllPlaces({ search, tag } = {}) {
  let places = placeRepository.getAll();

  if (search) {
    const keyword = search.toLowerCase();
    places = places.filter(
      (p) =>
        p.name.toLowerCase().includes(keyword) ||
        p.location.toLowerCase().includes(keyword) ||
        p.description.toLowerCase().includes(keyword)
    );
  }

  if (tag) {
    places = places.filter((p) => p.tags && p.tags.includes(tag.toLowerCase()));
  }

  return places;
}

function getPlaceById(id) {
  const place = placeRepository.getById(id);
  if (!place) {
    throw new Error(`Không tìm thấy địa điểm với mã ID: ${id}`);
  }
  return place;
}

function getNarrationForPlace(id, language = 'vi') {
  const place = getPlaceById(id);
  const track = place.narrationTracks.find(
    (t) => t.language.toLowerCase() === language.toLowerCase()
  );

  if (!track) {
    // Trả về mặc định tiếng Việt nếu ngôn ngữ yêu cầu chưa có bản dịch
    const fallbackTrack = place.narrationTracks.find((t) => t.language === 'vi') || place.narrationTracks[0];
    return {
      placeId: place.id,
      placeName: place.name,
      requestedLanguage: language,
      isFallback: true,
      narration: fallbackTrack,
    };
  }

  return {
    placeId: place.id,
    placeName: place.name,
    requestedLanguage: language,
    isFallback: false,
    narration: track,
  };
}

function createPlace(data) {
  if (!data.name || !data.location) {
    throw new Error('Tên địa điểm và vị trí là bắt buộc.');
  }

  const newPlace = {
    name: data.name,
    location: data.location,
    description: data.description || '',
    tags: Array.isArray(data.tags) ? data.tags : [],
    narrationTracks: Array.isArray(data.narrationTracks) ? data.narrationTracks : [],
  };

  return placeRepository.create(newPlace);
}

function updatePlace(id, data) {
  const existing = placeRepository.getById(id);
  if (!existing) {
    throw new Error(`Không tìm thấy địa điểm với mã ID: ${id}`);
  }

  return placeRepository.update(id, data);
}

function addNarrationTrack(id, { language, title, voice, content }) {
  const place = getPlaceById(id);

  if (!language || !content) {
    throw new Error('Ngôn ngữ (language) và nội dung (content) thuyết minh là bắt buộc.');
  }

  const tracks = Array.isArray(place.narrationTracks) ? place.narrationTracks : [];
  const existingTrackIndex = tracks.findIndex(
    (t) => t.language.toLowerCase() === language.toLowerCase()
  );

  const newTrack = {
    language: language.toLowerCase(),
    title: title || `Thuyết minh (${language})`,
    voice: voice || 'Nam',
    content,
  };

  const updatedTracks = [...tracks];
  if (existingTrackIndex !== -1) {
    updatedTracks[existingTrackIndex] = newTrack;
  } else {
    updatedTracks.push(newTrack);
  }

  return placeRepository.update(id, { narrationTracks: updatedTracks });
}

function deletePlace(id) {
  const existing = placeRepository.getById(id);
  if (!existing) {
    throw new Error(`Không tìm thấy địa điểm với mã ID: ${id}`);
  }
  return placeRepository.remove(id);
}

module.exports = {
  getAllPlaces,
  getPlaceById,
  getNarrationForPlace,
  createPlace,
  updatePlace,
  addNarrationTrack,
  deletePlace,
};
