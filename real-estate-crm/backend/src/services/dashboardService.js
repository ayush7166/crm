const leadRepository = require('../repositories/leadRepository');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

class DashboardService {
  // `user` is passed for future per-agent scoping.
  // To enable: change matchFilter based on user.role and a User ref on assignedAgent.
  async getStats(/* user */) {
    const matchFilter = {};
    // Future: const matchFilter = user?.role === 'agent' ? { assignedAgent: user.id } : {};

    const [
      total, statusDist, sourceDist, leadsOverTime,
      propertyTypeDist, staleLeads, budgetAgg,
      overdueFollowUps, todayFollowUps,
    ] = await Promise.all([
      leadRepository.count(matchFilter),
      leadRepository.getStatusDistribution(matchFilter),
      leadRepository.getSourceDistribution(matchFilter),
      leadRepository.getLeadsOverTime(matchFilter),
      leadRepository.getPropertyTypeDistribution(matchFilter),
      leadRepository.getStaleLeadsCount(matchFilter),
      leadRepository.getBudgetAggregation(matchFilter),
      leadRepository.getOverdueFollowUpsCount(matchFilter),
      leadRepository.getTodayFollowUpsCount(matchFilter),
    ]);

    const closedCount    = statusDist.find(s => s._id === 'Closed')?.count    || 0;
    const newCount       = statusDist.find(s => s._id === 'New')?.count       || 0;
    const contactedCount = statusDist.find(s => s._id === 'Contacted')?.count || 0;
    const siteVisitCount = statusDist.find(s => s._id === 'Site Visit')?.count || 0;
    const engagedCount   = contactedCount + siteVisitCount + closedCount;

    const conversionRate = total > 0 ? parseFloat(((closedCount  / total) * 100).toFixed(1)) : 0;
    const contactRate    = total > 0 ? parseFloat(((engagedCount / total) * 100).toFixed(1)) : 0;

    return {
      total,
      newCount,
      contactedCount,
      siteVisitCount,
      closedCount,
      staleLeads,
      conversionRate,
      contactRate,
      overdueFollowUps,
      todayFollowUps,
      avgBudget:    budgetAgg.avg,
      totalPipeline: budgetAgg.pipeline,
      statusDistribution:       statusDist.map(s => ({ name: s._id, value: s.count })),
      sourceDistribution:       sourceDist.map(s => ({ name: s._id, value: s.count })),
      propertyTypeDistribution: propertyTypeDist.map(s => ({ name: s._id, value: s.count })),
      leadsOverTime: leadsOverTime.map(l => ({
        month: `${MONTH_NAMES[l._id.month - 1]} ${l._id.year}`,
        count: l.count,
      })),
    };
  }
}

module.exports = new DashboardService();
