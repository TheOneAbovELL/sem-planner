/* Calendar and attendance calculations. No DOM, so it can be tested with Node. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./data.js'));
  else root.Logic = factory(root.SEM);
})(this, function (SEM) {
  'use strict';

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function minutes(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }

  function officialHolidays() {
    var out = {};
    SEM.HOLIDAY_LIST.forEach(function (h) { if (!h[2]) out[h[0]] = h[1]; });
    return out;
  }

  function eventsOn(date) {
    return SEM.EVENTS.filter(function (e) { return date >= e.from && date <= (e.to || e.from); });
  }

  function eventsFrom(date) {
    return SEM.EVENTS.filter(function (e) { return (e.to || e.from) >= date; })
      .sort(function (a, b) { return a.from < b.from ? -1 : a.from > b.from ? 1 : 0; });
  }

  function breakOn(date) { return eventsOn(date).filter(function (e) { return e.noClass; })[0] || null; }

  function defaultState() {
    return {
      version: 1,
      saved: 0,
      backedUp: 0,
      branch: null,
      name: '',
      start: SEM.SEMESTER.start,
      end: SEM.SEMESTER.end,
      target: 75,
      labCount: 'periods',
      theme: 'dark',
      look: 2,
      elective: '',
      holidays: officialHolidays(),
      follows: {},
      marks: {},
      extras: [],
      opening: {},
      tasks: [],
      scores: {},
      topics: {},
      notes: {}
    };
  }

  /* Accept saved or imported data without trusting its shape. */
  function normalise(raw) {
    var base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    Object.keys(base).forEach(function (k) {
      var v = raw[k], d = base[k];
      if (v === undefined || v === null) return;
      if (Array.isArray(d)) { if (Array.isArray(v)) base[k] = v.filter(function (x) { return x && typeof x === 'object'; }); }
      else if (d && typeof d === 'object') { if (typeof v === 'object' && !Array.isArray(v)) base[k] = v; }
      else if (k === 'branch') { if (SEM.BRANCHES[v]) base[k] = v; }
      else if (typeof v === typeof d) base[k] = v;
    });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(base.start)) base.start = SEM.SEMESTER.start;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(base.end)) base.end = SEM.SEMESTER.end;
    if (raw.look !== 2) { base.look = 2; base.theme = 'dark'; }
    base.target = Math.min(100, Math.max(1, base.target || 75));
    return base;
  }

  function weekdayFor(state, date) {
    if (date < state.start || date > state.end) return null;
    if (state.holidays[date] !== undefined) return null;
    if (state.follows[date]) return Number(state.follows[date]);
    if (breakOn(date)) return null;
    var d = parse(date).getDay();
    return d >= 1 && d <= 5 ? d : null;
  }

  function keyOf(date, period, course) { return date + '|' + period + '|' + course; }

  function sessionsOn(state, date) {
    var branch = SEM.BRANCHES[state.branch];
    if (!branch) return [];
    var day = weekdayFor(state, date);
    var list = day ? branch.week[day].map(function (s) {
      return { date: date, period: s[0], course: s[1], len: s[2] || 1, extra: false, key: keyOf(date, s[0], s[1]) };
    }) : [];
    state.extras.forEach(function (x) {
      if (x.date !== date || branch.courses.indexOf(x.course) < 0) return;
      list.push({ date: date, period: x.period, course: x.course, len: SEM.COURSES[x.course].type === 'Lab' ? 3 : 1, extra: true, key: keyOf(date, 'x' + x.id, x.course), id: x.id });
    });
    return list.sort(function (a, b) { return a.period - b.period; });
  }

  /* Courses that have timetable slots, and so attendance. */
  function timetabled(branch) {
    var b = SEM.BRANCHES[branch];
    return b.courses.filter(function (c) {
      return [1, 2, 3, 4, 5].some(function (d) { return b.week[d].some(function (s) { return s[1] === c; }); });
    });
  }

  function units(state, course) {
    return SEM.COURSES[course].type === 'Lab' && state.labCount === 'periods' ? 3 : 1;
  }

  function stats(state, course) {
    var o = state.opening[course] || {};
    var held = Number(o.held) || 0, attended = Math.min(Number(o.attended) || 0, held);
    var u = units(state, course);
    Object.keys(state.marks).forEach(function (k) {
      if (k.split('|')[2] !== course) return;
      var m = state.marks[k];
      if (m === 'P') { held += u; attended += u; }
      else if (m === 'A') held += u;
    });
    return { attended: attended, held: held, pct: held ? attended / held * 100 : null };
  }

  function advice(attended, held, target) {
    var t = target / 100;
    if (!held) return { status: 'none', skip: 0, need: 0 };
    if (attended / held >= t - 1e-9) return { status: 'safe', skip: Math.max(0, Math.floor(attended / t - held + 1e-9)), need: 0 };
    return { status: 'short', skip: 0, need: t >= 1 ? Infinity : Math.ceil((t * held - attended) / (1 - t) - 1e-9) };
  }

  /* Every timetabled session between two dates, inclusive. */
  function sessionsBetween(state, from, to) {
    var out = [], d = from < state.start ? state.start : from, last = to > state.end ? state.end : to, guard = 0;
    while (d <= last && guard++ < 800) { out = out.concat(sessionsOn(state, d)); d = addDays(d, 1); }
    return out;
  }

  /* Can the target still be met by the end of the semester? */
  function projection(state, course, today) {
    var s = stats(state, course), u = units(state, course), left = 0;
    sessionsBetween(state, today, state.end).forEach(function (x) {
      if (x.course === course && !state.marks[x.key]) left += u;
    });
    var must = Math.max(0, Math.ceil(state.target / 100 * (s.held + left) - s.attended - 1e-9));
    return { left: left, must: must, possible: must <= left, spare: Math.max(0, left - must) };
  }

  /* What the percentages become if every unmarked class in a date range is missed. */
  function simulate(state, from, to) {
    var missed = {};
    sessionsBetween(state, from, to).forEach(function (x) {
      if (!state.marks[x.key]) missed[x.course] = (missed[x.course] || 0) + units(state, x.course);
    });
    return timetabled(state.branch).map(function (c) {
      var s = stats(state, c), m = missed[c] || 0;
      return { course: c, missed: m, before: s.pct, after: s.held + m ? s.attended / (s.held + m) * 100 : null };
    });
  }

  function unmarkedBefore(state, today) {
    return sessionsBetween(state, state.start, addDays(today, -1)).filter(function (x) { return !state.marks[x.key]; });
  }

  function timesOf(session) {
    var first = SEM.PERIODS[session.period - 1];
    var last = SEM.PERIODS[Math.min(session.period + session.len - 2, SEM.PERIODS.length - 1)];
    return { start: first.start, end: last.end };
  }

  function roomOf(state, course) {
    var c = SEM.COURSES[course];
    if (course === 'COI') return 'Online';
    if (c.type === 'Project') return 'With your supervisor';
    if (course === 'OE3') { var e = electiveOf(state); return e ? e.room : 'Room by elective'; }
    return c.type === 'Lab' ? 'CC-1' : SEM.BRANCHES[state.branch].room;
  }

  function electiveOf(state) {
    return SEM.ELECTIVES.filter(function (e) { return e.code === state.elective; })[0] || null;
  }

  function teacherOf(state, course) {
    if (course === 'OE3') { var e = electiveOf(state); return e ? SEM.FACULTY[e.faculty] : 'Faculty by elective'; }
    var t = SEM.BRANCHES[state.branch].teachers[course];
    if (!t) return 'Your project supervisor';
    return t.split(' / ').map(function (x) { return SEM.FACULTY[x]; }).join(' and ');
  }

  function icsText(s) { return String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n'); }

  /* Calendar file with one event per class, so holidays and compensatory days are respected. */
  function toICS(state, stamp) {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sem Six//Timetable//EN', 'CALSCALE:GREGORIAN'];
    sessionsBetween(state, state.start, state.end).forEach(function (x) {
      var c = SEM.COURSES[x.course], t = timesOf(x), d = x.date.replace(/-/g, '');
      lines.push('BEGIN:VEVENT', 'UID:' + x.key.replace(/[^A-Za-z0-9-]/g, '-') + '@sem-six', 'DTSTAMP:' + stamp,
        'DTSTART:' + d + 'T' + t.start.replace(':', '') + '00', 'DTEND:' + d + 'T' + t.end.replace(':', '') + '00',
        'SUMMARY:' + icsText(c.title), 'LOCATION:' + icsText(roomOf(state, x.course)),
        'DESCRIPTION:' + icsText(c.code + ', ' + teacherOf(state, x.course)),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(c.title), 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT');
    });
    SEM.EVENTS.forEach(function (e, i) {
      if (e.type !== 'exam') return;
      lines.push('BEGIN:VEVENT', 'UID:event-' + i + '@sem-six', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + e.from.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + addDays(e.to || e.from, 1).replace(/-/g, ''),
        'SUMMARY:' + icsText(e.name), 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  return {
    eventsOn: eventsOn, eventsFrom: eventsFrom, breakOn: breakOn,
    timetabled: timetabled, iso: iso, parse: parse, addDays: addDays, minutes: minutes, defaultState: defaultState, normalise: normalise,
    weekdayFor: weekdayFor, keyOf: keyOf, sessionsOn: sessionsOn, sessionsBetween: sessionsBetween, units: units,
    stats: stats, advice: advice, projection: projection, simulate: simulate, unmarkedBefore: unmarkedBefore,
    timesOf: timesOf, roomOf: roomOf, teacherOf: teacherOf, electiveOf: electiveOf, toICS: toICS
  };
});
