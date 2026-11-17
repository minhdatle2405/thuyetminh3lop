// Tầng 3: Data Access Layer (Repository)
// Quản lý dữ liệu địa điểm du lịch / di tích lịch sử và bài thuyết minh mẫu

let placesData = [
  {
    id: 'place_001',
    name: 'Hoàng thành Thăng Long',
    location: 'Hà Nội, Việt Nam',
    description: 'Di sản văn hóa thế giới được UNESCO công nhận, gắn liền với lịch sử kinh thành Thăng Long - Hà Nội.',
    tags: ['di-tich', 'lich-su', 'unesco'],
    narrationTracks: [
      {
        language: 'vi',
        title: 'Thuyết minh Hoàng thành Thăng Long',
        voice: 'Nam',
        content: 'Hoàng thành Thăng Long là quần thể di tích gắn với lịch sử kinh thành Thăng Long Đông Kinh bắt đầu từ thời kỳ tiền Thăng Long qua thời Đinh Tiền Lê...'
      },
      {
        language: 'en',
        title: 'Imperial Citadel of Thang Long Narration',
        voice: 'Marin',
        content: 'The Imperial Citadel of Thang Long is an intriguing relic of Vietnam’s history and, signifying its historical and cultural importance, was made a UNESCO World Heritage site in 2010...'
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'place_002',
    name: 'Vịnh Hạ Long',
    location: 'Quảng Ninh, Việt Nam',
    description: 'Kỳ quan thiên nhiên thế giới với hàng nghìn hòn đảo đá vôi kỳ vĩ trên biển.',
    tags: ['danh-lam', 'thien-nhien', 'unesco'],
    narrationTracks: [
      {
        language: 'vi',
        title: 'Thuyết minh Vịnh Hạ Long',
        voice: 'Marin',
        content: 'Vịnh Hạ Long là một vịnh nhỏ thuộc phần bờ tây vịnh Bắc Bộ tại khu vực biển Đông Bắc Việt Nam...'
      },
      {
        language: 'en',
        title: 'Ha Long Bay Audio Guide',
        voice: 'Marin',
        content: 'Ha Long Bay, in northeast Vietnam, is known for its emerald waters and thousands of towering limestone islands topped by rainforests...'
      }
    ],
    createdAt: new Date().toISOString()
  }
];

function getAll() {
  return [...placesData];
}

function getById(id) {
  return placesData.find((item) => item.id === id) || null;
}

function create(place) {
  const newPlace = {
    id: `place_${Date.now()}`,
    ...place,
    createdAt: new Date().toISOString()
  };
  placesData.push(newPlace);
  return newPlace;
}

function update(id, updateData) {
  const index = placesData.findIndex((item) => item.id === id);
  if (index === -1) return null;
  placesData[index] = { ...placesData[index], ...updateData };
  return placesData[index];
}

function remove(id) {
  const index = placesData.findIndex((item) => item.id === id);
  if (index === -1) return false;
  placesData.splice(index, 1);
  return true;
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
