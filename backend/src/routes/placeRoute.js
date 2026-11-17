const express = require('express');
const placeController = require('../controllers/placeController');

const router = express.Router();

router.get('/', placeController.getAllPlaces);
router.get('/:id', placeController.getPlaceById);
router.get('/:id/narration', placeController.getPlaceNarration);
router.post('/', placeController.createPlace);
router.put('/:id', placeController.updatePlace);
router.post('/:id/narration', placeController.addNarrationTrack);
router.delete('/:id', placeController.deletePlace);

module.exports = router;
