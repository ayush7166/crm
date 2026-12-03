const leadService = require('../services/leadService');
const cacheService = require('../services/cacheService');
const User = require('../models/User');
const logger = require('../utils/logger');

const LEADS_TTL = 30; // seconds
const DASHBOARD_KEY = 'dashboard:stats';

function leadsKey(query) {
  const sorted = Object.keys(query).sort().reduce((acc, k) => {
    acc[k] = query[k];
    return acc;
  }, {});
  return `leads:${JSON.stringify(sorted)}`;
}

async function invalidateLeadsCache() {
  await Promise.all([
    cacheService.delByPattern('leads:*'),
    cacheService.del(DASHBOARD_KEY),
  ]);
}

// Resolve the user's display name once for activity logging
async function resolvePerformedBy(userId) {
  try {
    const user = await User.findById(userId).select('name').lean();
    return user?.name || 'Unknown';
  } catch {
    return 'Unknown';
  }
}

class LeadController {
  async createLead(req, res, next) {
    try {
      const performedBy = await resolvePerformedBy(req.user.id);
      const lead = await leadService.createLead(req.body, performedBy);
      logger.info(`Lead created: ${lead._id} — ${lead.name}`);
      await invalidateLeadsCache();
      res.status(201).json({ success: true, data: lead });
    } catch (error) {
      // Surface duplicate-phone as a structured response the client can handle
      if (error.statusCode === 409 && error.existingId) {
        return res.status(409).json({
          success: false,
          message: error.message,
          existingId: error.existingId,
        });
      }
      next(error);
    }
  }

  async getLeads(req, res, next) {
    try {
      const key = leadsKey(req.query);
      const cached = await cacheService.get(key);
      if (cached) {
        return res.json({ success: true, ...cached, cached: true });
      }

      const result = await leadService.getLeads(req.query);
      await cacheService.set(key, result, LEADS_TTL);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async exportLeads(req, res, next) {
    try {
      const leads = await leadService.exportLeads(req.query);

      const HEADERS = [
        'Name', 'Phone', 'Email', 'Budget (INR)', 'Location',
        'Property Type', 'Source', 'Status', 'Assigned Agent',
        'Follow Up Date', 'Created At',
      ];

      const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

      const rows = leads.map((l) => [
        l.name,
        l.phone,
        l.email,
        l.budget ?? '',
        l.location ?? '',
        l.propertyType ?? '',
        l.source ?? '',
        l.status ?? '',
        l.assignedAgent ?? '',
        l.followUpDate ? new Date(l.followUpDate).toISOString().split('T')[0] : '',
        new Date(l.createdAt).toISOString().split('T')[0],
      ].map(escape).join(','));

      const csv = [HEADERS.join(','), ...rows].join('\n');
      const filename = `leads-${new Date().toISOString().split('T')[0]}.csv`;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csv);
    } catch (error) {
      next(error);
    }
  }

  async getLeadById(req, res, next) {
    try {
      const lead = await leadService.getLeadById(req.params.id);
      res.json({ success: true, data: lead });
    } catch (error) {
      next(error);
    }
  }

  async updateLead(req, res, next) {
    try {
      const performedBy = await resolvePerformedBy(req.user.id);
      const lead = await leadService.updateLead(req.params.id, req.body, performedBy);
      logger.info(`Lead updated: ${lead._id}`);
      await invalidateLeadsCache();
      res.json({ success: true, data: lead });
    } catch (error) {
      next(error);
    }
  }

  async deleteLead(req, res, next) {
    try {
      await leadService.deleteLead(req.params.id);
      logger.info(`Lead deleted: ${req.params.id}`);
      await invalidateLeadsCache();
      res.json({ success: true, message: 'Lead deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async addNote(req, res, next) {
    try {
      const performedBy = await resolvePerformedBy(req.user.id);
      const lead = await leadService.addNote(req.params.id, req.body, performedBy);
      await invalidateLeadsCache();
      res.json({ success: true, data: lead });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LeadController();
