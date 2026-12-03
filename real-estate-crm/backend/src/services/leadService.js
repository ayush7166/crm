const leadRepository = require('../repositories/leadRepository');
const AppError = require('../utils/AppError');

const VALID_SORT_FIELDS = ['createdAt', 'budget', 'name', 'status', 'followUpDate'];

class LeadService {
  async createLead(dto, performedBy = 'System') {
    // Warn on duplicate phone — throw 409 so frontend can surface it
    const dup = await leadRepository.findOne({ phone: dto.phone.trim() });
    if (dup) {
      const err = new AppError(
        `A lead with phone number ${dto.phone} already exists`,
        409
      );
      err.existingId = dup._id;
      throw err;
    }

    dto.activities = [{
      action: 'created',
      detail: 'Lead created',
      performedBy,
    }];

    return leadRepository.create(dto);
  }

  async getLeads({ search, source, status, sortBy, sortOrder, page, limit } = {}) {
    const filter = {};

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name:  { $regex: escaped, $options: 'i' } },
        { phone: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (source && source !== 'all') filter.source = source;
    if (status && status !== 'all') filter.status = status;

    const sortField = VALID_SORT_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
    const sort = { [sortField]: sortOrder === 'asc' ? 1 : -1 };

    const pageNum  = Math.max(1, parseInt(page)  || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const skip     = (pageNum - 1) * limitNum;

    const [leads, total] = await Promise.all([
      leadRepository.findAll({ filter, sort, skip, limit: limitNum }),
      leadRepository.count(filter),
    ]);

    return {
      leads,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    };
  }

  async exportLeads({ search, source, status } = {}) {
    const filter = {};
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name:  { $regex: escaped, $options: 'i' } },
        { phone: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
      ];
    }
    if (source && source !== 'all') filter.source = source;
    if (status && status !== 'all') filter.status = status;
    return leadRepository.exportLeads(filter);
  }

  async getLeadById(id) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw new AppError('Lead not found', 404);
    return lead;
  }

  async updateLead(id, dto, performedBy = 'System') {
    delete dto.notes;
    delete dto.activities;

    const current = await leadRepository.findById(id);
    if (!current) throw new AppError('Lead not found', 404);

    const activityPushes = [];
    if (dto.status && dto.status !== current.status) {
      activityPushes.push({
        action: 'status_changed',
        detail: `Status changed from "${current.status}" to "${dto.status}"`,
        performedBy,
      });
    }

    const lead = await leadRepository.update(id, dto, activityPushes);
    if (!lead) throw new AppError('Lead not found', 404);
    return lead;
  }

  async deleteLead(id) {
    const lead = await leadRepository.delete(id);
    if (!lead) throw new AppError('Lead not found', 404);
    return lead;
  }

  async addNote(id, { content, createdBy }, performedBy = 'System') {
    const note = { content, createdBy: createdBy || performedBy };
    const activity = {
      action: 'note_added',
      detail: `Note added by ${note.createdBy}`,
      performedBy,
    };
    const lead = await leadRepository.addNote(id, note, activity);
    if (!lead) throw new AppError('Lead not found', 404);
    return lead;
  }
}

module.exports = new LeadService();
