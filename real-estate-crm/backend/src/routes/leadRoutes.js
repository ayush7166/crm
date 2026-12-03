const express = require('express');
const router = express.Router();
const leadController = require('../controllers/leadController');
const authorize = require('../middleware/authorize');
const { validateLead, validateNote, validateObjectId } = require('../middleware/validation');

// Export must be before /:id to avoid matching 'export' as an ObjectId
router.get('/export', leadController.exportLeads.bind(leadController));

router.route('/')
  .get(leadController.getLeads.bind(leadController))
  .post(validateLead, leadController.createLead.bind(leadController));

router.route('/:id')
  .get(validateObjectId, leadController.getLeadById.bind(leadController))
  .put(validateObjectId, leadController.updateLead.bind(leadController))
  .delete(validateObjectId, authorize('admin'), leadController.deleteLead.bind(leadController));

router.post('/:id/notes', validateObjectId, validateNote, leadController.addNote.bind(leadController));

module.exports = router;
