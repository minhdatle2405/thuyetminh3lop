// Test Suite cho mô hình 3 lớp (Place Module & Narration API)
const assert = require('assert');
const placeRepository = require('../src/repositories/placeRepository');
const placeService = require('../src/sevices/placeService');

console.log('--- BẮT ĐẦU CHẠY UNIT TEST CHO MODULE BACKEND 3 LỚP ---');

// 1. Kiểm tra Repository Layer
console.log('1. Testing placeRepository...');
const allPlaces = placeRepository.getAll();
assert(Array.isArray(allPlaces), 'Repository getAll() phải trả về một mảng');
assert(allPlaces.length >= 2, 'Repository phải có sẵn ít nhất 2 địa điểm mẫu');

const newPlace = placeRepository.create({
  name: 'Chùa Một Cột',
  location: 'Hà Nội',
  description: 'Di tích lịch sử văn hóa ngàn năm',
  tags: ['di-tich', 'ha-noi']
});
assert(newPlace.id, 'Tạo mới phải sinh ra ID');
assert.strictEqual(newPlace.name, 'Chùa Một Cột');

const found = placeRepository.getById(newPlace.id);
assert.strictEqual(found.name, 'Chùa Một Cột');

// 2. Kiểm tra Service Layer
console.log('2. Testing placeService...');
const filtered = placeService.getAllPlaces({ search: 'Hạ Long' });
assert(filtered.length >= 1, 'Phải tìm thấy địa điểm chứa chữ Hạ Long');
assert(filtered[0].name.includes('Hạ Long'));

const narrationVi = placeService.getNarrationForPlace('place_001', 'vi');
assert.strictEqual(narrationVi.isFallback, false);
assert(narrationVi.narration.content.length > 0);

// Test fallback ngôn ngữ
const narrationUnknown = placeService.getNarrationForPlace('place_001', 'fr');
assert.strictEqual(narrationUnknown.isFallback, true);

// Test addNarrationTrack
placeService.addNarrationTrack(newPlace.id, {
  language: 'vi',
  title: 'Thuyết minh Chùa Một Cột',
  voice: 'Nam',
  content: 'Chùa Một Cột có tên ban đầu là Liên Hoa Đài...'
});
const updatedPlace = placeService.getPlaceById(newPlace.id);
assert.strictEqual(updatedPlace.narrationTracks.length, 1);

// Test xóa place
placeService.deletePlace(newPlace.id);
assert.throws(() => {
  placeService.getPlaceById(newPlace.id);
}, /Không tìm thấy địa điểm/);

console.log('✅ TẤT CẢ CÁC BÀI TEST TẦNG REPOSITORY VÀ SERVICE ĐỀU ĐẠT THÀNH CÔNG!');
