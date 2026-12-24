// Pure calculations: no page access, so they can be tested with Node.
(function (root) {
  const DAY = 86400000;
  const day = s => Date.parse(s + 'T00:00:00Z') / DAY;

  function isDate(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
      !isNaN(day(s)) && new Date(day(s) * DAY).toISOString().slice(0, 10) === s;
  }

  function parseGB(text) {
    const t = String(text).trim();
    if (!/^(\d+(\.\d*)?|\.\d+)$/.test(t)) return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  }

  // readings: [{date:'YYYY-MM-DD', used:Number}], capacity in GB
  function forecast(readings, capacity) {
    const r = [...readings].sort((a, b) => day(a.date) - day(b.date));
    if (!r.length) return { status: 'empty' };
    const last = r[r.length - 1];
    const prev = r[r.length - 2];
    const out = {
      used: last.used,
      free: capacity - last.used,
      percent: last.used / capacity * 100,
      change: prev ? last.used - prev.used : null,
      perDay: null, daysLeft: null, fullDate: null, rough: true
    };
    // Growth comes from the last 180 days. A drop larger than 5% of the drive
    // counts as a one-off clean-up and is left out of the normal growth rate.
    let gb = 0, days = 0, intervals = 0;
    for (let i = 1; i < r.length; i++) {
      if (day(last.date) - day(r[i - 1].date) > 180) continue;
      const d = day(r[i].date) - day(r[i - 1].date);
      const delta = r[i].used - r[i - 1].used;
      if (d <= 0 || delta < -0.05 * capacity) continue;
      gb += delta; days += d; intervals++;
    }
    if (out.free <= 0) return { ...out, status: 'full', daysLeft: 0 };
    if (!days) return { ...out, status: 'need-more' };
    out.perDay = gb / days;
    out.rough = intervals < 2 || days < 14;
    if (out.perDay <= 0.001) return { ...out, status: 'stable' };
    out.daysLeft = Math.floor(out.free / out.perDay);
    if (out.daysLeft <= 3650)
      out.fullDate = new Date((day(last.date) + out.daysLeft) * DAY).toISOString().slice(0, 10);
    out.status = out.daysLeft <= 30 ? 'urgent' : out.daysLeft <= 90 ? 'soon' : 'ok';
    return out;
  }

  // GB to delete now so the drive lasts `months` more months.
  function gbToFree(f, months) {
    if (f.perDay == null || f.perDay <= 0) return 0;
    return Math.max(0, f.perDay * months * 30.44 - f.free);
  }

  const api = { forecast, gbToFree, parseGB, isDate };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Forecast = api;
})(this);
