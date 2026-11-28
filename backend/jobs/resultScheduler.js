const Election = require('../models/Election');

const scheduled = new Map();

function scheduleElection(election) {
  if (!election.resultAnnouncementAt) return;
  if (election.resultsAnnounced) return;

  const when = new Date(election.resultAnnouncementAt).getTime();
  const now = Date.now();
  const delay = when - now;
  const id = String(election._id);

  if (delay <= 0) {
    // Past due: mark announced immediately
    Election.updateOne({ _id: id }, { $set: { resultsAnnounced: true } }).catch(() => {});
    return;
  }

  // Clear existing timer if present
  if (scheduled.has(id)) {
    clearTimeout(scheduled.get(id));
  }

  const timer = setTimeout(async () => {
    try {
      await Election.updateOne({ _id: id }, { $set: { resultsAnnounced: true } });
    } catch (_) {}
    scheduled.delete(id);
  }, Math.min(delay, 2 ** 31 - 1)); // cap to max setTimeout

  scheduled.set(id, timer);
}

async function initResultScheduler() {
  try {
    const elections = await Election.find({ resultsAnnounced: false, resultAnnouncementAt: { $ne: null } }).select('_id resultAnnouncementAt resultsAnnounced');
    elections.forEach(scheduleElection);
  } catch (err) {
    // no-op
  }
}

module.exports = { initResultScheduler, scheduleElection };


