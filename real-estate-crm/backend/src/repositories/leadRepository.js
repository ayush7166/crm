const Lead = require('../models/Lead');

class LeadRepository {
  async create(leadData) {
    const lead = new Lead(leadData);
    return lead.save();
  }

  async findOne(filter) {
    return Lead.findOne(filter).lean();
  }

  async findAll({ filter = {}, sort = { createdAt: -1 }, skip = 0, limit = 10 }) {
    return Lead.find(filter).sort(sort).skip(skip).limit(limit).lean();
  }

  async count(filter = {}) {
    return Lead.countDocuments(filter);
  }

  async findById(id) {
    return Lead.findById(id);
  }

  async update(id, updateData, activityPushes = []) {
    const op = { $set: updateData };
    if (activityPushes.length) {
      op.$push = { activities: { $each: activityPushes } };
    }
    return Lead.findByIdAndUpdate(id, op, { new: true, runValidators: true });
  }

  async delete(id) {
    return Lead.findByIdAndDelete(id);
  }

  async addNote(id, note, activity) {
    return Lead.findByIdAndUpdate(
      id,
      {
        $push: {
          notes: { $each: [note], $position: 0 },
          activities: activity,
        },
      },
      { new: true }
    );
  }

  // ── Export (no pagination, all matched leads) ──────────────────────────────
  async exportLeads(filter = {}) {
    return Lead.find(filter)
      .select('-activities -__v')
      .sort({ createdAt: -1 })
      .lean();
  }

  // ── Follow-up counts ───────────────────────────────────────────────────────
  async getOverdueFollowUpsCount(filter = {}) {
    return Lead.countDocuments({
      ...filter,
      followUpDate: { $lt: new Date(), $ne: null },
      status: { $ne: 'Closed' },
    });
  }

  async getTodayFollowUpsCount(filter = {}) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end   = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    return Lead.countDocuments({
      ...filter,
      followUpDate: { $gte: start, $lt: end },
      status: { $ne: 'Closed' },
    });
  }

  async getStatusDistribution(filter = {}) {
    const pipeline = [];
    if (Object.keys(filter).length) pipeline.push({ $match: filter });
    pipeline.push(
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    );
    return Lead.aggregate(pipeline);
  }

  async getSourceDistribution(filter = {}) {
    const pipeline = [];
    if (Object.keys(filter).length) pipeline.push({ $match: filter });
    pipeline.push(
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    );
    return Lead.aggregate(pipeline);
  }

  async getLeadsOverTime(filter = {}) {
    const pipeline = [];
    if (Object.keys(filter).length) pipeline.push({ $match: filter });
    pipeline.push(
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    );
    return Lead.aggregate(pipeline);
  }

  // --- Future-ready aggregations: all accept an optional filter for per-agent scoping ---

  async getPropertyTypeDistribution(filter = {}) {
    const pipeline = [];
    if (Object.keys(filter).length) pipeline.push({ $match: filter });
    pipeline.push(
      { $group: { _id: '$propertyType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    );
    return Lead.aggregate(pipeline);
  }

  // Leads with no status update in the last 7 days that are not yet Closed
  async getStaleLeadsCount(filter = {}) {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return Lead.countDocuments({
      ...filter,
      updatedAt: { $lt: sevenDaysAgo },
      status: { $ne: 'Closed' },
    });
  }

  // Average budget (budget > 0) and total pipeline value (non-Closed, budget > 0)
  async getBudgetAggregation(filter = {}) {
    const matchStage = Object.keys(filter).length ? [{ $match: filter }] : [];
    const [result] = await Lead.aggregate([
      ...matchStage,
      {
        $facet: {
          avg: [
            { $match: { budget: { $gt: 0 } } },
            { $group: { _id: null, value: { $avg: '$budget' } } },
          ],
          pipeline: [
            { $match: { status: { $ne: 'Closed' }, budget: { $gt: 0 } } },
            { $group: { _id: null, value: { $sum: '$budget' } } },
          ],
        },
      },
    ]);
    return {
      avg:      Math.round(result?.avg?.[0]?.value      || 0),
      pipeline: Math.round(result?.pipeline?.[0]?.value || 0),
    };
  }
}

module.exports = new LeadRepository();
