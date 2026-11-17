// Tầng 1: Controller Layer cho Quản lý địa điểm và bài thuyết minh

const placeService = require('../sevices/placeService');

function sendOk(res, message, data, status = 200) {
  return res.status(status).json({ success: true, message, data });
}

function sendError(res, status, message) {
  return res.status(status).json({ success: false, message });
}

function getAllPlaces(req, res) {
  try {
    const { search, tag } = req.query;
    const places = placeService.getAllPlaces({ search, tag });
    return sendOk(res, 'Lấy danh sách địa điểm thành công.', places);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
}

function getPlaceById(req, res) {
  try {
    const { id } = req.params;
    const place = placeService.getPlaceById(id);
    return sendOk(res, 'Lấy chi tiết địa điểm thành công.', place);
  } catch (error) {
    return sendError(res, 404, error.message);
  }
}

function getPlaceNarration(req, res) {
  try {
    const { id } = req.params;
    const { lang } = req.query;
    const narration = placeService.getNarrationForPlace(id, lang || 'vi');
    return sendOk(res, 'Lấy nội dung thuyết minh thành công.', narration);
  } catch (error) {
    return sendError(res, 404, error.message);
  }
}

function createPlace(req, res) {
  try {
    const created = placeService.createPlace(req.body);
    return sendOk(res, 'Tạo mới địa điểm thành công.', created, 201);
  } catch (error) {
    return sendError(res, 400, error.message);
  }
}

function updatePlace(req, res) {
  try {
    const { id } = req.params;
    const updated = placeService.updatePlace(id, req.body);
    return sendOk(res, 'Cập nhật địa điểm thành công.', updated);
  } catch (error) {
    return sendError(res, 400, error.message);
  }
}

function addNarrationTrack(req, res) {
  try {
    const { id } = req.params;
    const updated = placeService.addNarrationTrack(id, req.body);
    return sendOk(res, 'Cập nhật bản thuyết minh thành công.', updated);
  } catch (error) {
    return sendError(res, 400, error.message);
  }
}

function deletePlace(req, res) {
  try {
    const { id } = req.params;
    placeService.deletePlace(id);
    return sendOk(res, 'Xóa địa điểm thành công.', null);
  } catch (error) {
    return sendError(res, 404, error.message);
  }
}

module.exports = {
  getAllPlaces,
  getPlaceById,
  getPlaceNarration,
  createPlace,
  updatePlace,
  addNarrationTrack,
  deletePlace,
};
