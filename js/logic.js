/* Calendar and attendance calculations. No DOM, so it can be tested with Node. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) {
    require('./courses.js');
    require('./plans.js');
    module.exports = factory(require('./data.js'));
  } else root.Logic = factory(root.SEM);
})(this, function (SEM) {
  'use strict';

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function minutes(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }

  function officialHolidays() {
    var out = {};
    SEM.HOLIDAY_LIST.forEach(function (h) { /* Only the half year the semester can reach is applied to the timetable. */
      if (!h[2] && h[0] <= '2027-06-30') out[h[0]] = h[1]; });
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
      sem: 6,
      custom: {},
      name: '',
      start: SEM.SEMESTER.start,
      end: SEM.SEMESTER.end,
      target: 75,
      labCount: 'periods',
      theme: 'dark',
      look: 2,
      elective: '',
      choices: {},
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

  var DATE = /^\d{4}-\d{2}-\d{2}$/;
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function text(v) { return typeof v === 'string' ? v : ''; }
  function count(v) { return Math.max(0, Math.floor(Number(v)) || 0); }

  /* Keeps the entries of a map for which `value` returns something. */
  function clean(map, key, value) {
    var out = {};
    Object.keys(map).forEach(function (k) {
      if (k === '__proto__' || !key(k)) return;
      var v = value(map[k]);
      if (v !== undefined) out[k] = v;
    });
    return out;
  }

  function sanitise(s) {
    var isDate = function (k) { return DATE.test(k); };
    var isCourse = function (k) { return has(SEM.COURSES, k); };
    s.holidays = clean(s.holidays, isDate, function (v) { return text(v); });
    s.follows = clean(s.follows, isDate, function (v) { return Number(v) >= 1 && Number(v) <= 5 ? Math.floor(Number(v)) : undefined; });
    s.marks = clean(s.marks, function (k) { var p = k.split('|'); return p.length === 3 && DATE.test(p[0]) && isCourse(p[2]); },
      function (v) { return v === 'P' || v === 'A' || v === 'C' ? v : undefined; });
    s.opening = clean(s.opening, isCourse, function (v) { var h = count(obj(v).held); return { held: h, attended: Math.min(h, count(obj(v).attended)) }; });
    s.scores = clean(s.scores, isCourse, function (v) {
      return clean(obj(v), function (k) { return /^\d+$/.test(k); }, function (n) { return n !== '' && isFinite(n) ? Number(n) : undefined; });
    });
    s.topics = clean(s.topics, function () { return true; }, function (v) { return v ? 1 : undefined; });
    s.notes = clean(s.notes, isCourse, function (v) { return text(v) || undefined; });
    s.custom = clean(s.custom, function (k) { return /^[A-Z]+\|[246]\|[1-5]$/.test(k); }, function (v) {
      if (!Array.isArray(v)) return undefined;
      var used = {};
      return v.filter(function (x) {
        if (!Array.isArray(x) || !isCourse(x[1])) return false;
        var p = x[0], len = x[2] || 1;
        if (!(p >= 1 && len >= 1 && p + len - 1 <= SEM.PERIODS.length) || p % 1 || len % 1) return false;
        for (var i = p; i < p + len; i++) { if (used[i]) return false; used[i] = true; }
        return true;
      }).map(function (x) { return [x[0], x[1], x[2] || 1]; }).sort(function (a, b) { return a[0] - b[0]; });
    });
    s.extras = s.extras.filter(function (x) { return x.id && DATE.test(x.date) && isCourse(x.course) && x.period >= 1 && x.period <= SEM.PERIODS.length; })
      .map(function (x) { return { id: String(x.id), date: x.date, course: x.course, period: Math.floor(x.period) }; });
    s.tasks = s.tasks.map(function (t, i) {
      return { id: String(t.id || 't' + i), title: text(t.title), type: text(t.type) || 'Other', course: isCourse(t.course) ? t.course : '', date: DATE.test(t.date) ? t.date : '', done: !!t.done };
    });
    s.choices = clean(s.choices, function (k) { return choiceList().some(function (c) { return c.key === k; }); }, function (v) { return text(v) || undefined; });
    Object.keys(s.choices).forEach(function (k) {
      if (!choiceList().some(function (c) { return c.key === k && c.options.some(function (o) { return o[0] === s.choices[k]; }); })) delete s.choices[k];
    });
    if (s.elective && !electivesOf(s).some(function (e) { return e.code === s.elective; })) s.elective = '';
    return s;
  }

  function semOf(state) { return (state && SEM.PLANS[state.sem]) ? state.sem : 6; }
  /* The branch as it runs in the student's semester. */
  function planOf(state, branch) { return SEM.PLANS[semOf(state)][branch || (state && state.branch)]; }
  function electivesOf(state) { return SEM.ELECTIVES_BY[semOf(state)]; }
  function electiveId(state) { return SEM.ELECTIVE_ID[semOf(state)] || null; }
  function isElective(course) { return course === 'OE1' || course === 'OE3'; }

  /* Elective and lab group choices that a branch asks for. */
  function choiceList() {
    return [2, 4, 6].reduce(function (all, sem) {
      return Object.keys(SEM.PLANS[sem]).reduce(function (some, b) { return some.concat(SEM.PLANS[sem][b].choices || []); }, all);
    }, []);
  }

  function fits(state, cond) {
    return !cond || Object.keys(cond).every(function (k) { return ((state && state.choices) || {})[k] === cond[k]; });
  }

  function missingChoices(state) {
    var b = planOf(state);
    return ((b && b.choices) || []).filter(function (c) { return !state.choices[c.key]; });
  }

  /* The courses this student takes: a branch also lists the electives not chosen. */
  function coursesOf(state, branch) {
    var b = planOf(state, branch);
    return b.courses.filter(function (c) { return !state || fits(state, (b.only || {})[c]); });
  }

  /* One weekday's timetable slots, without the ones that are not this student's. */
  function customKey(state, day, branch) { return (branch || state.branch) + '|' + semOf(state) + '|' + day; }

  /* A day the student rearranged replaces the printed one. */
  function daySlots(state, day, branch) {
    var mine = state && state.custom && state.custom[customKey(state, day, branch)];
    return mine || planOf(state, branch).week[day];
  }

  function weekSlots(state, day, branch) {
    var b = planOf(state, branch);
    return daySlots(state, day, branch).filter(function (s) {
      if (!state) return true;
      if (isElective(s[1]) && (s[1] !== electiveId(state) || isOnline(state))) return false;
      return b.courses.indexOf(s[1]) >= 0 && fits(state, (b.only || {})[s[1]]) && fits(state, s[3]);
    });
  }

  function hasCustomWeek(state) {
    return [1, 2, 3, 4, 5].some(function (d) { return !!state.custom[customKey(state, d)]; });
  }

  /* How many periods a class of a course runs for. Takes a state, or a branch code. */
  function lengthOf(who, course, period) {
    var state = typeof who === 'string' ? null : who;
    var b = state ? planOf(state) : SEM.BRANCHES[who], at = 0, longest = 0;
    if (b) [1, 2, 3, 4, 5].forEach(function (d) {
      (state ? daySlots(state, d) : b.week[d]).forEach(function (s) {
        if (s[1] !== course) return;
        longest = Math.max(longest, s[2] || 1);
        if (s[0] === Number(period)) at = s[2] || 1;
      });
    });
    var c = SEM.COURSES[course];
    return at || longest || c.periods || (c.type === 'Lab' ? 3 : 1);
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
      else if (k === 'sem') { if (SEM.PLANS[v]) base[k] = Number(v); }
      else if (typeof v === typeof d) base[k] = v;
    });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(base.start)) base.start = SEM.SEMESTER.start;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(base.end)) base.end = SEM.SEMESTER.end;
    if (raw.look !== 2) { base.look = 2; base.theme = 'dark'; }
    base.target = Math.min(100, Math.max(1, base.target || 75));
    return sanitise(base);
  }

  /* Equal whatever the order of the keys. */
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join() + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join() + '}';
    return String(JSON.stringify(v));
  }
  /* Theme and timestamps differ between devices without the data differing. */
  function same(a, b) {
    var strip = function (s) {
      var c = Object.assign({}, s, { saved: 0, theme: '', look: 2 });
      ['tasks', 'extras'].forEach(function (k) { c[k] = s[k].slice().sort(function (x, y) { return x.id < y.id ? -1 : 1; }); });
      return stable(c);
    };
    return strip(a) === strip(b);
  }

  /* Three-way merge. `base` is what both sides last agreed on: whatever this device
     changed since then wins, everything else comes from the other side. */
  function merge(base, local, remote) {
    base = base ? normalise(base) : defaultState();
    var pick = function (b, l, r) { return stable(l) !== stable(b) ? l : r; };
    var maps = function (b, l, r) {
      var out = {};
      Object.keys(Object.assign({}, b, l, r)).forEach(function (k) {
        var v = pick(b[k], l[k], r[k]);
        if (v !== undefined) out[k] = v;
      });
      return out;
    };
    var byId = function (list) { var m = {}; list.forEach(function (x) { m[x.id] = x; }); return m; };
    var out = defaultState();
    Object.keys(out).forEach(function (k) {
      if (Array.isArray(out[k])) {
        var all = maps(byId(base[k]), byId(local[k]), byId(remote[k]));
        out[k] = Object.keys(all).map(function (id) { return all[id]; });
      } else if (out[k] && typeof out[k] === 'object') out[k] = maps(base[k], local[k], remote[k]);
      else out[k] = pick(base[k], local[k], remote[k]);
    });
    out.theme = local.theme;
    out.saved = Math.max(local.saved, remote.saved);
    out.backedUp = Math.max(local.backedUp, remote.backedUp);
    return out;
  }

  function clock(date, time) {
    var d = parse(date);
    d.setMinutes(minutes(time));
    return d.getTime();
  }

  /* What the phone should raise: one notification as each unmarked class ends over
     the next two weeks, and an evening one on days that still have something open. */
  function notifications(state, now) {
    var out = { classes: [], days: [] };
    if (!SEM.BRANCHES[state.branch]) return out;
    var date = iso(new Date(now)), guard = 0;
    if (date < state.start) date = state.start;
    var last = addDays(date, 14);
    while (date <= state.end && out.days.length < 30 && guard++ < 90) {
      var open = sessionsOn(state, date).filter(function (x) { return !state.marks[x.key]; });
      var evening = clock(date, '17:00');
      if (open.length && evening > now) out.days.push({ at: evening, keys: open.map(function (x) { return x.key; }) });
      if (date < last) open.forEach(function (x) {
        var t = timesOf(x), at = clock(date, t.end);
        /* One that ended within the hour may not have been delivered yet, so it stays listed. */
        if (at <= now - 3600000 || out.classes.length >= 60) return;
        out.classes.push({ at: at, key: x.key, title: SEM.COURSES[x.course].title, when: t.start + ' to ' + t.end });
      });
      date = addDays(date, 1);
    }
    return out;
  }

  /* Answers given on a notification. A mark already made in the app stays. */
  function takeMarks(state, list) {
    var added = 0;
    (Array.isArray(list) ? list : []).forEach(function (m) {
      var p = String(m && m.key).split('|');
      if (p.length !== 3 || !DATE.test(p[0]) || !has(SEM.COURSES, p[2]) || (m.v !== 'P' && m.v !== 'A') || state.marks[m.key]) return;
      state.marks[m.key] = m.v;
      added++;
    });
    return added;
  }

  /* An older version of the app drops what it does not know. Put that back
     before merging, so its copy cannot erase newer records. */
  function keepNewer(base, remote) {
    if (!base) return remote;
    base = normalise(base);
    remote.sem = base.sem;
    remote.custom = base.custom;
    var older = SEM.BRANCHES;
    var known = {};
    Object.keys(older).forEach(function (b) { older[b].courses.forEach(function (c) { known[c] = true; }); });
    Object.keys(base.marks).forEach(function (k) { if (!known[k.split('|')[2]]) remote.marks[k] = base.marks[k]; });
    ['opening', 'scores', 'notes'].forEach(function (field) {
      Object.keys(base[field]).forEach(function (c) { if (!known[c]) remote[field][c] = base[field][c]; });
    });
    Object.keys(base.topics).forEach(function (k) { if (!known[k.split('.')[0]]) remote.topics[k] = base.topics[k]; });
    base.extras.forEach(function (x) { if (!known[x.course]) remote.extras.push(x); });
    base.tasks.forEach(function (t) {
      var same = remote.tasks.filter(function (y) { return y.id === t.id; })[0];
      if (same && t.course && !known[t.course]) same.course = t.course;
    });
    return remote;
  }

  /* Marks left on classes that no longer exist, for one date or for all of them. */
  function orphanMarks(state, date) {
    var days = {};
    return Object.keys(state.marks).filter(function (k) {
      var d = k.split('|')[0];
      if (date && d !== date) return false;
      days[d] = days[d] || sessionsOn(state, d);
      return !days[d].some(function (x) { return x.key === k; });
    });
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
    if (!SEM.BRANCHES[state.branch]) return [];
    var day = weekdayFor(state, date);
    var list = day ? weekSlots(state, day).map(function (s) {
      return { date: date, period: s[0], course: s[1], len: s[2] || 1, extra: false, key: keyOf(date, s[0], s[1]) };
    }) : [];
    state.extras.forEach(function (x) {
      if (x.date !== date || coursesOf(state).indexOf(x.course) < 0 || (isElective(x.course) && isOnline(state))) return;
      list.push({ date: date, period: x.period, course: x.course, len: lengthOf(state, x.course), extra: true, key: keyOf(date, 'x' + x.id, x.course), id: x.id });
    });
    return list.sort(function (a, b) { return a.period - b.period; });
  }

  /* Courses that have timetable slots, and so attendance. */
  function isOnline(state) { var e = state && electiveOf(state); return !!(e && e.online); }

  function timetabled(branch, state) {
    return coursesOf(state, branch).filter(function (c) {
      if (isElective(c) && state && (c !== electiveId(state) || isOnline(state))) return false;
      if (state && state.extras.some(function (x) { return x.course === c; })) return true;
      return [1, 2, 3, 4, 5].some(function (d) { return weekSlots(state, d, branch).some(function (s) { return s[1] === c; }); });
    });
  }

  /* Classes one session counts as: a lab counts its periods unless set to count once. */
  function units(state, course, period) {
    return SEM.COURSES[course].type === 'Lab' && state.labCount === 'periods' ? lengthOf(state, course, period) : 1;
  }

  function stats(state, course) {
    var o = state.opening[course] || {};
    var held = Number(o.held) || 0, attended = Math.min(Number(o.attended) || 0, held);
    Object.keys(state.marks).forEach(function (k) {
      var p = k.split('|');
      if (p[2] !== course) return;
      var m = state.marks[k], u = units(state, course, p[1]);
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
    var s = stats(state, course), left = 0;
    sessionsBetween(state, today, state.end).forEach(function (x) {
      if (x.course === course && !state.marks[x.key]) left += units(state, course, x.period);
    });
    var must = Math.max(0, Math.ceil(state.target / 100 * (s.held + left) - s.attended - 1e-9));
    return { left: left, must: must, possible: must <= left, spare: Math.max(0, left - must) };
  }

  /* What the percentages become if every unmarked class in a date range is missed. */
  function simulate(state, from, to) {
    var missed = {};
    sessionsBetween(state, from, to).forEach(function (x) {
      if (!state.marks[x.key]) missed[x.course] = (missed[x.course] || 0) + units(state, x.course, x.period);
    });
    return timetabled(state.branch, state).map(function (c) {
      var s = stats(state, c), m = missed[c] || 0;
      return { course: c, missed: m, before: s.pct, after: s.held + m ? s.attended / (s.held + m) * 100 : null };
    });
  }

  function unmarkedBefore(state, today) {
    return sessionsBetween(state, state.start, addDays(today, -1)).filter(function (x) { return !state.marks[x.key]; });
  }

  /* Every class that has ended and has no mark: past days, and today's finished ones. */
  function pending(state, today, mins) {
    return unmarkedBefore(state, today).concat(sessionsOn(state, today).filter(function (x) {
      return today >= state.start && today <= state.end && !state.marks[x.key] && minutes(timesOf(x).end) <= mins;
    }));
  }

  function timesOf(session) {
    var first = SEM.PERIODS[session.period - 1];
    var last = SEM.PERIODS[Math.min(session.period + session.len - 2, SEM.PERIODS.length - 1)];
    /* The one class the timetable prints as running two hours in a single slot. */
    return { start: first.start, end: session.course === 'IKS' && session.period === 7 ? '18:00' : last.end };
  }

  function picked(state, course) {
    var by = (planOf(state).byChoice || {})[course];
    return by ? by[state.choices[by.key]] || {} : null;
  }

  function roomOf(state, course, period) {
    var c = SEM.COURSES[course];
    if (course === 'COI' || course === 'IKS' || (isElective(course) && isOnline(state))) return 'Online';
    if (c.type === 'Project') return 'With your supervisor';
    if (isElective(course)) { var e = electiveOf(state); return e ? e.room : 'Room by elective'; }
    var b = planOf(state), by = picked(state, course);
    if (by) return by.room || 'Room by choice';
    if (b.rooms && b.rooms[course]) return b.rooms[course];
    /* A single-period class of a lab course is its lecture. */
    if (c.type !== 'Lab' || (period && lengthOf(state, course, period) === 1)) return b.room || 'Room not set';
    return b.labRoom || (semOf(state) === 6 ? 'CC-1' : 'Room not set');
  }

  function electiveOf(state) {
    return electivesOf(state).filter(function (e) { return e.code === state.elective; })[0] || null;
  }

  function teacherOf(state, course) {
    if (isElective(course)) { var e = electiveOf(state); return !e ? 'Faculty by elective' : e.online ? 'Online course' : SEM.FACULTY[e.faculty]; }
    var by = picked(state, course);
    var t = by ? by.teacher : planOf(state).teachers[course];
    if (!t) return SEM.COURSES[course].type === 'Project' ? 'Your project supervisor' : 'Not printed';
    return t.split(' / ').map(function (x) { return SEM.FACULTY[x]; }).join(' and ');
  }

  function icsText(s) { return String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n'); }

  /* Calendar file with one event per class, so holidays and compensatory days are respected. */
  /* What is still needed from the parts of a course not yet marked, to end on each total out of 100. */
  function marksNeeded(evaluation, scores, targets) {
    var got = 0, left = 0;
    evaluation.forEach(function (e, i) {
      if (scores && scores[i] !== undefined && scores[i] !== '') got += Number(scores[i]); else left += e.max;
    });
    return { got: got, left: left, rows: targets.map(function (t) {
      var need = Math.max(0, Math.round((t - got) * 10) / 10);
      return { target: t, need: need, possible: need <= left };
    }) };
  }

  /* A code a branch book prints differently, or the course's own. */
  function codeOf(state, course) {
    var e = isElective(course) && electiveOf(state);
    if (e && e.courseCode && e.courseCode[state.branch]) return e.courseCode[state.branch];
    return (planOf(state).codes || {})[course] || SEM.COURSES[course].code;
  }

  /* Attendance so far, one course to a row, for a spreadsheet. */
  function reportCSV(state, date) {
    var cell = function (v) {
      var s = String(v);
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    var rows = [['Name', state.name], ['Branch', SEM.BRANCHES[state.branch].name], ['Semester', semOf(state)], ['Up to', date], ['Target %', state.target], [],
      ['Code', 'Course', 'Attended', 'Held', 'Percentage']];
    var a = 0, h = 0;
    timetabled(state.branch, state).forEach(function (c) {
      var s = stats(state, c);
      a += s.attended; h += s.held;
      rows.push([codeOf(state, c), isElective(c) && state.elective ? SEM.ELECTIVE_NAME[semOf(state)] + ': ' + state.elective : SEM.COURSES[c].title, s.attended, s.held, s.pct === null ? '' : s.pct.toFixed(1)]);
    });
    rows.push(['', 'All courses', a, h, h ? (a / h * 100).toFixed(1) : '']);
    return rows.map(function (r) { return r.map(cell).join(','); }).join('\r\n') + '\r\n';
  }

  function toICS(state, stamp) {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sem Planner//Timetable//EN', 'CALSCALE:GREGORIAN'];
    sessionsBetween(state, state.start, state.end).forEach(function (x) {
      var c = SEM.COURSES[x.course], t = timesOf(x), d = x.date.replace(/-/g, '');
      lines.push('BEGIN:VEVENT', 'UID:' + x.key.replace(/[^A-Za-z0-9-]/g, '-') + '@sem-planner', 'DTSTAMP:' + stamp,
        'DTSTART:' + d + 'T' + t.start.replace(':', '') + '00', 'DTEND:' + d + 'T' + t.end.replace(':', '') + '00',
        'SUMMARY:' + icsText(c.title), 'LOCATION:' + icsText(roomOf(state, x.course, x.period)),
        'DESCRIPTION:' + icsText(codeOf(state, x.course) + ', ' + teacherOf(state, x.course)),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(c.title), 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT');
    });
    /* One nudge each class day, so no class is left unmarked. */
    var days = {};
    sessionsBetween(state, state.start, state.end).forEach(function (x) { days[x.date] = true; });
    Object.keys(days).forEach(function (date) {
      var d = date.replace(/-/g, '');
      lines.push('BEGIN:VEVENT', 'UID:mark-' + d + '@sem-planner', 'DTSTAMP:' + stamp, 'DTSTART:' + d + 'T180000', 'DTEND:' + d + 'T181000',
        'SUMMARY:Mark today’s attendance', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Mark today’s attendance', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    });
    SEM.EVENTS.forEach(function (e, i) {
      if (e.type !== 'exam') return;
      lines.push('BEGIN:VEVENT', 'UID:event-' + i + '@sem-planner', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + e.from.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + addDays(e.to || e.from, 1).replace(/-/g, ''),
        'SUMMARY:' + icsText(e.name), 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  return {
    pending: pending, keepNewer: keepNewer, notifications: notifications, takeMarks: takeMarks, semOf: semOf, planOf: planOf, electivesOf: electivesOf, electiveId: electiveId, isElective: isElective,
    customKey: customKey, daySlots: daySlots, hasCustomWeek: hasCustomWeek,
    eventsOn: eventsOn, eventsFrom: eventsFrom, breakOn: breakOn,
    stable: stable, coursesOf: coursesOf, weekSlots: weekSlots, missingChoices: missingChoices, lengthOf: lengthOf,
    timetabled: timetabled, isOnline: isOnline, merge: merge, same: same, orphanMarks: orphanMarks, iso: iso, parse: parse, addDays: addDays, minutes: minutes, defaultState: defaultState, normalise: normalise,
    weekdayFor: weekdayFor, keyOf: keyOf, sessionsOn: sessionsOn, sessionsBetween: sessionsBetween, units: units,
    stats: stats, advice: advice, projection: projection, simulate: simulate, unmarkedBefore: unmarkedBefore,
    timesOf: timesOf, roomOf: roomOf, teacherOf: teacherOf, electiveOf: electiveOf, toICS: toICS,
    marksNeeded: marksNeeded, reportCSV: reportCSV, codeOf: codeOf
  };
});
