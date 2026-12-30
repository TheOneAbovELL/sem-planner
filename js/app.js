/* Screens and interaction. */
(function () {
  'use strict';
  var SEM = window.SEM, L = window.Logic, Store = window.Store, CONFIG = window.CONFIG;
  var cloud = window.Sync.create({ config: CONFIG.firebase, fetch: window.fetch.bind(window), storage: window.localStorage });
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var TABS = [['today', 'Today'], ['week', 'Week'], ['attendance', 'Attendance'], ['planner', 'Planner'], ['courses', 'Courses']];
  var GUIDE_KEY = 'semsix.guide', NUDGE_KEY = 'semsix.nudge';
  var SEMS = [[2, '2nd'], [4, '4th'], [6, '6th']];
  var CONTACT = 'omjeergiri@gmail.com';
  var taps = 0, tapped = 0;
  var HELP = '<button type="button" class="hero-help icon-btn" data-act="guide" aria-label="How this app works"><svg class="icon" aria-hidden="true"><use href="#i-help"/></svg></button>';

  var state = L.normalise(Store.read());
  var ui = { selected: null, month: null, weekDay: null, skipFrom: '', skipTo: '', taskFilter: 'open', days: [], protected: null, editing: null, calendar: 'dates', newAccount: false, busy: false, syncError: '', authError: '' };
  var main = document.getElementById('main');

  /* Some in-app and private browsers accept the app but keep nothing. */
  var keeps = (function () {
    try { window.localStorage.setItem('semsix.probe', '1'); window.localStorage.removeItem('semsix.probe'); return true; } catch (e) { return false; }
  })();
  var NOT_KEEPING = '<p class="notice" role="alert">This browser is not keeping data, so it will be gone when you close or refresh. Open the site in Chrome or Safari, outside private mode.</p>';

  /* ---------- storage and helpers ---------- */
  function save() {
    state.saved = Math.max(Date.now(), state.saved + 1);
    persist();
    scheduleSync(2000);
  }
  function persist() {
    Store.write(state, today()).then(function (ok) {
      if (!ok) toast('This browser is blocking storage, so changes will be lost when you close it.');
    });
  }

  /* ---------- account sync ---------- */
  var syncTimer = null, syncing = false;
  function scheduleSync(wait) {
    if (!cloud.enabled || !cloud.user()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(syncNow, wait);
  }
  function syncNow() {
    if (!cloud.enabled || !cloud.user()) return Promise.resolve();
    if (syncing) { scheduleSync(1500); return Promise.resolve(); }
    syncing = true;
    var sent = JSON.parse(JSON.stringify(state));
    showSync();
    return cloud.sync(sent).then(function (r) {
      /* Anything changed while the request was on its way is kept on top. */
      var next = L.merge(sent, state, r.state);
      var changed = !L.same(next, state);
      if (changed) {
        state = next;
        undoState = null;
        persist();
      }
      r.done();
      ui.syncError = '';
      if (changed) refresh();
      if (!L.same(next, r.state)) scheduleSync(2000);
    }).catch(function (e) {
      ui.syncError = e.message;
      if (e.code === 'SIGNED_OUT') { toast(e.message); refresh(); }
    }).then(function () { syncing = false; showSync(); });
  }
  /* Redraw, unless that would throw away something being typed. */
  function refresh() {
    var a = document.activeElement;
    if (a && main.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox') return;
    render();
  }
  function syncLine() {
    if (syncing) return 'Syncing…';
    if (ui.syncError) return 'Not synced yet. ' + ui.syncError + ' Your changes are kept on this device.';
    var at = cloud.lastSync();
    return at ? 'Synced ' + nice(L.iso(new Date(at))) + ' at ' + new Date(at).toTimeString().slice(0, 5) + '.' : 'Waiting for the first sync.';
  }
  function showSync() {
    var el = document.getElementById('sync-line');
    if (el) el.textContent = syncLine();
  }
  /* The database copy wins if it is newer, or if the working copy was lost. */
  function recover() {
    return Store.backup().then(function (copy) {
      if (copy && (copy.saved || 0) > state.saved) {
        var lost = !state.branch && copy.branch;
        state = L.normalise(copy);
        Store.write(state, today());
        render();
        if (lost) toast('Your saved data was restored.');
      } else if (state.branch) Store.write(state, today());
    });
  }
  function refreshStorageInfo() {
    Promise.all([Store.days(), state.branch ? Store.protect() : Promise.resolve(false)]).then(function (r) {
      var changed = r[0].join() !== ui.days.join() || r[1] !== ui.protected;
      ui.days = r[0];
      ui.protected = r[1];
      if (changed && route().name === 'settings') render();
    });
  }
  function needsBackup() {
    return Object.keys(state.marks).length >= 25 && Date.now() - state.backedUp > 30 * 86400000;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function today() { return L.iso(new Date()); }
  function nice(date, long) {
    var d = L.parse(date);
    return long ? DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()]
      : DAYS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3);
  }
  function daysBetween(a, b) { return Math.round((L.parse(b) - L.parse(a)) / 86400000); }
  function course(id) { return SEM.COURSES[id]; }
  function moocCode() { var e = L.electiveOf(state); return e && e.courseCode && e.courseCode[state.branch] || 'MOOC'; }
  /* A branch book can print its own code for a shared course. */
  function codeOf(id) {
    if (L.isElective(id)) return L.isOnline(state) ? moocCode() : 'Elective';
    return L.codeOf(state, id);
  }
  function electiveName() { return SEM.ELECTIVE_NAME[state.sem] || 'Open elective'; }
  function title(id) { return L.isElective(id) && state.elective ? electiveName() + ': ' + state.elective : course(id).title; }
  function short(id) { return L.isElective(id) && state.elective ? state.elective : course(id).short; }
  function branch() { return L.planOf(state); }
  function semName(n) { return SEMS.filter(function (x) { return x[0] === Number(n); })[0][1] + ' semester'; }
  function nowMinutes() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function pendingList() { return state.branch ? L.pending(state, today(), nowMinutes()) : []; }
  function hasTimetable() { return [1, 2, 3, 4, 5].some(function (d) { return weekSlots(d).length; }); }
  function flag(key, value) {
    try {
      if (value === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, value);
    } catch (e) { return null; }
  }
  function pct(v) { return v == null ? '–' : (Math.round(v * 10) / 10) + '%'; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 'es'); }
  function cls(id) { return 'c' + course(id).color; }

  var toastTimer, undoState = null;
  function toast(msg, undoable) {
    var t = document.getElementById('toast');
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (undoable ? '<button type="button" data-act="undo">Undo</button>' : '');
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); undoState = null; }, undoable ? 6000 : 3000);
  }
  /* Run a change that can be taken back, in place of asking first. */
  function undoable(message, change) {
    var before = JSON.stringify(state);
    change();
    commit();
    undoState = before;
    toast(message, true);
  }
  function classCourses() { return L.timetabled(state.branch, state); }
  function hasClasses(c) { return classCourses().indexOf(c) >= 0; }
  function weekSlots(d) { return L.weekSlots(state, d); }
  /* The choices and elective that one branch has in one semester. */
  function planFields(sem, b, values) {
    var plan = SEM.PLANS[sem][b];
    if (!plan) return '';
    var select = function (name, label, options, current) {
      return '<label>' + label + '<select name="' + name + '"><option value="">Not chosen</option>' + options.map(function (o) {
        return '<option value="' + o[0] + '"' + (current === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select></label>';
    };
    var html = (plan.choices || []).map(function (c) { return select('choice-' + c.key, c.label, c.options, values.choices[c.key]); }).join('');
    var list = SEM.ELECTIVES_BY[sem];
    if (list.length) html += select('elective', SEM.ELECTIVE_NAME[sem], list.map(function (e) {
      return [e.code, e.code + ' (' + (e.online ? 'online course' : SEM.FACULTY[e.faculty] + ', ' + e.room) + ')'];
    }), values.elective);
    return html;
  }
  function choicesFrom(f) {
    var out = {};
    ((SEM.PLANS[f.get('sem')][f.get('branch')] || {}).choices || []).forEach(function (c) { var v = f.get('choice-' + c.key); if (v) out[c.key] = v; });
    return out;
  }
  function choiceNotice() {
    var missing = L.missingChoices(state);
    return missing.length ? '<p class="notice">Choose your ' + missing.map(function (c) { return c.key === 'mc' ? 'mandatory course' : c.label.toLowerCase(); }).join(' and ') + ' in <a href="#settings">Settings</a>. Those classes stay off your timetable until you do.</p>' : '';
  }
  function ring(value, status) {
    return '<span class="ring-wrap"><svg class="ring ' + status + '" viewBox="0 0 100 100" aria-hidden="true" style="--p:' + (value || 0) + '"><circle class="track" cx="50" cy="50" r="44" pathLength="100"/><circle class="value" cx="50" cy="50" r="44" pathLength="100"/></svg><b>' + (value == null ? '–' : Math.round(value) + '%') + '</b></span>';
  }
  function overall() {
    var a = 0, h = 0;
    classCourses().forEach(function (c) { var s = L.stats(state, c); a += s.attended; h += s.held; });
    return { attended: a, held: h, pct: h ? a / h * 100 : null };
  }
  function summaryCard(extra) {
    var o = overall();
    var short_ = classCourses().filter(function (c) { return statusOf(L.stats(state, c)) === 'short'; }).length;
    var line = !o.held ? 'Mark a class and your percentage shows here.'
      : short_ ? short_ + (short_ === 1 ? ' course is' : ' courses are') + ' below ' + state.target + '%.'
        : 'Every course is at ' + state.target + '% or more.';
    return '<div class="card summary">' + ring(o.pct, !o.held ? 'none' : o.pct < state.target ? 'short' : 'safe') + '<div><h2>' + (o.held ? o.attended + ' of ' + o.held + ' attended' : 'Overall attendance') + '</h2><p class="muted">' + line + '</p>' + (extra || '') + '</div></div>';
  }
  function markDayButton(date) {
    var open = L.sessionsOn(state, date).filter(function (x) { return !state.marks[x.key]; }).length;
    return open > 1 ? '<button type="button" data-act="mark-day" data-date="' + date + '">Mark all present</button>' : '';
  }

  /* The Android and iPhone apps offer the page the same calls. */
  function nativeApp() { return window.AndroidApp || window.IOSApp; }
  function onIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function onAndroid() { return /Android/.test(navigator.userAgent); }
  function installed() { return navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; }

  function download(name, mime, text) {
    if (nativeApp()) { nativeApp().save(name, mime, text); return; }
    /* The iPhone Home Screen app has no downloads folder to drop a link into. */
    if (onIOS() && installed() && navigator.canShare && window.File) {
      var file = new File([text], name, { type: mime });
      if (navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(function (e) { if (e.name !== 'AbortError') save_(name, mime, text); });
        return;
      }
    }
    save_(name, mime, text);
  }
  function save_(name, mime, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: mime }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function adviceText(s) {
    var a = L.advice(s.attended, s.held, state.target);
    if (a.status === 'none') return 'No classes marked yet';
    if (a.status === 'safe') return a.skip ? 'You can miss ' + plural(a.skip, 'class') : 'On the line: do not miss the next one';
    return a.need === Infinity ? state.target + '% is no longer possible' : 'Attend the next ' + plural(a.need, 'class');
  }
  function placeOf(c) { var r = L.roomOf(state, c); return r === 'Online' ? 'online' : 'in ' + r; }
  function statusOf(s) { return L.advice(s.attended, s.held, state.target).status; }

  /* ---------- shared pieces ---------- */
  function markButtons(x) {
    var m = state.marks[x.key];
    return '<div class="marks" role="group" aria-label="Attendance for ' + esc(short(x.course)) + '">' +
      [['P', 'Present'], ['A', 'Absent'], ['C', 'Cancelled']].map(function (o) {
        return '<button type="button" class="mark mark-' + o[0] + '" aria-pressed="' + (m === o[0]) + '" data-act="mark" data-key="' + esc(x.key) + '" data-v="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>';
  }

  function classRow(x, opts) {
    var t = L.timesOf(x), note = SEM.TIME_NOTES[x.course];
    return '<li class="class ' + cls(x.course) + (opts.now === x.key ? ' is-now' : '') + '">' +
      '<div class="when"><b>' + t.start + '</b><span>' + t.end + '</span></div>' +
      '<div class="what"><a href="#course/' + x.course + '">' + esc(title(x.course)) + '</a>' +
      '<p>' + (L.isElective(x.course) && !state.elective ? '<a href="#settings">Choose your elective</a> to see room and faculty' : esc(L.roomOf(state, x.course, x.period)) + ', ' + esc(L.teacherOf(state, x.course))) + (x.extra ? ' (extra class)' : '') + '</p>' + (note ? '<p>' + note + '</p>' : '') +
      (opts.mark ? markButtons(x) : '') +
      (x.extra ? '<button type="button" class="link" data-act="remove-extra" data-id="' + esc(x.id) + '">Remove extra class</button>' : '') +
      '</div></li>';
  }

  function classList(date, opts) {
    var list = L.sessionsOn(state, date);
    if (!list.length) {
      if (!hasTimetable()) return '<p class="empty">Your week is empty. <a href="#week/edit">Add your classes</a> to start marking attendance.</p>';
      var pause = L.breakOn(date);
      var why = state.holidays[date] !== undefined ? 'Holiday: ' + (state.holidays[date] || 'no classes') + '.'
        : pause ? pause.name + ': no classes.'
        : date < state.start ? 'Classes have not started yet.'
          : date > state.end ? 'The semester is over.' : 'No classes on this day.';
      return '<p class="empty">' + esc(why) + '</p>';
    }
    return '<ul class="classes">' + list.map(function (x) { return classRow(x, opts); }).join('') + '</ul>';
  }

  /* The day drawn as its seven periods, with a marker at the current time. */
  function rail(date) {
    var list = L.sessionsOn(state, date);
    var cols = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 7, 7: 8 };
    var html = SEM.PERIODS.map(function (p) { return '<span class="slot" style="grid-column:' + cols[p.n] + '">' + p.start + '</span>'; }).join('') +
      '<span class="lunch" style="grid-column:5">Lunch</span>';
    var busy = {};
    list.forEach(function (x) { for (var i = x.period; i < x.period + x.len; i++) busy[i] = true; });
    SEM.PERIODS.forEach(function (p) { if (!busy[p.n]) html += '<span class="gap" style="grid-column:' + cols[p.n] + '"></span>'; });
    html += list.map(function (x) {
      var end = Math.min(x.period + x.len - 1, 7);
      return '<a class="block ' + cls(x.course) + '" href="#course/' + x.course + '" style="grid-column:' + cols[x.period] + ' / ' + (cols[end] + 1) + '" title="' + esc(title(x.course)) + '">' + esc(short(x.course)) + '</a>';
    }).join('');
    var now = new Date(), mins = now.getHours() * 60 + now.getMinutes(), marker = '';
    if (date === today() && mins >= 540 && mins <= 1010) {
      var edges = [540, 600, 660, 720, 770, 840, 900, 960, 1020], widths = [1, 1, 1, 1, 0.45, 1, 1, 1], x = 0;
      for (var i = 0; i < widths.length; i++) {
        var done = Math.min(1, Math.max(0, (mins - edges[i]) / (edges[i + 1] - edges[i])));
        x += widths[i] * done;
      }
      marker = '<i class="now-line" style="left:' + (x / 7.45 * 100) + '%"></i>';
    }
    return '<div class="rail-scroll"><div class="rail">' + html + marker + '</div></div>';
  }

  function span(e) { return e.to ? nice(e.from) + ' to ' + nice(e.to) : nice(e.from); }
  function eventList(events, compact) {
    var now = today();
    return '<ul class="events' + (compact ? ' compact' : '') + '">' + events.map(function (e) {
      var on = now >= e.from && now <= (e.to || e.from), past = (e.to || e.from) < now;
      var wait = daysBetween(now, e.from);
      return '<li class="ev-' + e.type + (past ? ' past' : '') + '"><b>' + span(e) + '</b><span>' + esc(e.name) + '</span><small>' +
        (on ? 'On now' : past ? 'Over' : 'In ' + wait + (wait === 1 ? ' day' : ' days')) + (e.noClass ? ', no classes' : '') + '</small></li>';
    }).join('') + '</ul>';
  }

  /* ---------- screens ---------- */
  function viewToday() {
    var date = today(), preview = false;
    if (date < state.start) { date = state.start; preview = true; }
    var list = L.sessionsOn(state, date);
    var now = new Date(), mins = now.getHours() * 60 + now.getMinutes();
    var current = null, next = null;
    if (!preview) list.forEach(function (x) {
      var t = L.timesOf(x);
      if (mins >= L.minutes(t.start) && mins < L.minutes(t.end)) current = x;
      else if (!next && mins < L.minutes(t.start)) next = x;
    });

    var headline, sub;
    if (preview) {
      var n = daysBetween(today(), state.start);
      headline = 'Classes start in ' + n + (n === 1 ? ' day' : ' days');
      sub = 'First day: ' + nice(state.start, true) + '.';
    } else if (current) {
      headline = title(current.course);
      sub = 'On now until ' + L.timesOf(current).end + ' ' + placeOf(current.course) + '.';
    } else if (next) {
      var wait = L.minutes(L.timesOf(next).start) - mins;
      headline = title(next.course);
      sub = 'Next, at ' + L.timesOf(next).start + ' ' + placeOf(next.course) + (wait <= 90 ? ', in ' + wait + ' minutes.' : '.');
    } else {
      headline = list.length ? 'Done for the day' : 'No classes today';
      var d = L.addDays(date, 1), guard = 0;
      while (d <= state.end && !L.sessionsOn(state, d).length && guard++ < 40) d = L.addDays(d, 1);
      sub = d <= state.end ? 'Next classes on ' + nice(d, true) + '.' : 'The semester timetable has ended.';
    }

    var low = classCourses().filter(function (c) { return statusOf(L.stats(state, c)) === 'short'; });
    var done = 0;
    if (current) { var ct = L.timesOf(current); done = (mins - L.minutes(ct.start)) / (L.minutes(ct.end) - L.minutes(ct.start)) * 100; }
    var due = state.tasks.filter(function (t) { return !t.done && t.date && daysBetween(today(), t.date) <= 7; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var waiting = pendingList();

    var coming = L.eventsFrom(today()).filter(function (e) { return e.type === 'exam' || e.name === 'Last day of classes' || e.from === state.start; }).slice(0, 3);
    return (keeps ? '' : NOT_KEEPING) + '<header class="hero">' + HELP + '<p class="date">' + nice(today(), true) + (state.name ? ', ' + esc(state.name) : '') + '</p>' +
      '<h1>' + esc(headline) + '</h1><p>' + esc(sub) + '</p>' + (current ? '<div class="progress" aria-hidden="true"><i style="width:' + done + '%"></i></div>' : '') + '</header>' + choiceNotice() +
      (hasTimetable() ? '' : '<div class="card prompt"><div><h2>Add your weekly timetable</h2><p class="muted">No 2nd semester timetable is published for Patna yet. Put in your classes once and attendance works from there.</p></div><a class="button primary" href="#week/edit">Add classes</a></div>') +
      (waiting.length ? '<a class="card waiting" href="#pending"><b>' + waiting.length + '</b><span><strong>' + (waiting.length === 1 ? 'Class waiting' : 'Classes waiting') + ' to be marked</strong><small>Since ' + nice(waiting[0].date) + '. Mark them so your percentage stays true.</small></span><span class="go">Mark now</span></a>' : '') +
      (iosPrompt(true) || (onAndroid() ? phonePrompt() || signInNudge() : signInNudge() || phonePrompt())) + rail(date) +
      '<div class="today-grid"><div>' +
      '<section><div class="section-head"><h2>' + (preview ? nice(date, true) : 'Today’s classes') + '</h2>' + (preview ? '' : markDayButton(date)) + '</div>' + classList(date, { mark: !preview, now: current && current.key }) + '</section>' +
      '</div><div>' +
      '<section>' + summaryCard('<a href="#attendance">See each course</a>') +
      (needsBackup() ? '<p class="notice">Keep a copy of your attendance outside this browser. <button type="button" class="link" data-act="export">Save a backup file</button></p>' : '') +
      (low.length ? '<ul class="plain">' + low.map(function (c) {
        var x = L.stats(state, c);
        return '<li class="short"><a href="#attendance">' + esc(short(c)) + '</a> ' + pct(x.pct) + '. ' + adviceText(x) + '.</li>';
      }).join('') + '</ul>' : '') + '</section>' +
      '<section><div class="section-head"><h2>Coming up</h2><a href="#calendar">Full calendar</a></div>' + eventList(coming, true) + '</section>' +
      '<section><div class="section-head"><h2>Due this week</h2><button type="button" class="link" data-act="add-work">Add work</button></div>' + (due.length ? taskList(due) : '<p class="empty">No assignments or exams added for the next 7 days.</p>') + '</section>' +
      '</div></div>';
  }

  function signInNudge() {
    if (!cloud.enabled || cloud.user() || flag(NUDGE_KEY) || !Object.keys(state.marks).length) return '';
    return '<div class="card prompt"><div><h2>Keep your attendance safe</h2><p class="muted">Sign in and it is saved to your account as well as this device, and shows up on your phone and laptop.</p></div><div class="toolbar"><a class="button primary" href="#account">Sign in</a><button type="button" data-act="nudge-off">Not now</button></div></div>';
  }

  var SHARE = '<svg viewBox="0 0 24 24" aria-label="Share"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
  function iosSteps() {
    return '<ol class="steps-list"><li>Tap Share ' + SHARE + ' in your browser.</li><li>Choose Add to Home Screen, then Add.</li><li>Open Sem Planner from its new icon.</li></ol>';
  }
  /* On iPhone the Home Screen app keeps its own data, so it is best added before anything is entered. */
  function iosPrompt(dismissible) {
    if (!onIOS() || installed() || nativeApp() || (dismissible && flag('semsix.ios'))) return '';
    return '<div class="card prompt"><div><h2>Add Sem Planner to your Home Screen</h2>' + iosSteps() + '<p class="muted">Safari can clear a website’s data if you do not open it for a week. The Home Screen app is safe from that. It keeps its own data, so sign in or add it before you start marking.</p></div>' +
      (dismissible ? '<button type="button" data-act="ios-off">Not now</button>' : '') + '</div>';
  }
  function getApp() {
    var latest = 'https://github.com/TheOneAbovELL/sem-planner/releases/latest';
    if (nativeApp()) return '<p>You are using the ' + (window.IOSApp ? 'iPhone' : 'Android') + ' app. <a href="' + latest + '/download/sem-planner.' + (window.IOSApp ? 'ipa' : 'apk') + '">Download the newest version</a></p>';
    if (onIOS()) {
      return installed() ? '<p>Installed on your Home Screen. It opens full screen and works without internet.</p>'
        : '<p>On iPhone and iPad the app is added from the browser:</p>' + iosSteps();
    }
    var file = '<p><a href="' + latest + '/download/sem-planner.html">Download the single-file version</a> for any computer.</p>';
    var apk = '<p><a class="button' + (onAndroid() ? ' primary' : '') + '" href="' + latest + '/download/sem-planner.apk">Download the Android app</a></p>';
    var web = '<p>' + (installed() ? 'Installed on this device. It works without internet.' : 'Install it from this page and it works without internet.') + '</p>' +
      (installPrompt && !installed() ? '<button type="button" data-act="install">Install on this device</button>' : '');
    return onAndroid() ? apk + '<p class="muted">The app adds reminders with Present and Absent buttons. Android asks you to allow installs from your browser.</p>' + web
      : web + apk + '<p class="muted">On iPhone or iPad, open this site there and add it to the Home Screen.</p>' + file;
  }

  var SITE = 'https://theoneabovell.github.io/sem-planner/';
  var APK = 'https://github.com/TheOneAbovELL/sem-planner/releases/latest/download/sem-planner.apk';
  var IPA = 'https://github.com/TheOneAbovELL/sem-planner/releases/latest/download/sem-planner.ipa';
  function steps(list) { return '<ol class="steps-list">' + list.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>'; }

  function viewPhone() {
    var android = '<section class="card"><h2>Android</h2>' +
      (nativeApp() ? '<p>You are using the ' + (window.IOSApp ? 'iPhone' : 'Android') + ' app.</p>' : steps([
        'Tap Download the Android app below, on your phone.',
        'Open the downloaded file, sem-planner.apk.',
        'Android asks to allow installs from your browser. Allow it for this one install. You can turn it off again afterwards.',
        'Tap Install, open Sem Planner and allow notifications.'
      ]) + '<p><a class="button primary" href="' + APK + '">Download the Android app</a></p>' +
      '<p class="muted">The app is not on the Play Store, so Android or Play Protect may warn that it does not know it. Download it only from this page or the project’s GitHub releases.</p>') + '</section>';
    var iphone = '<section class="card"><h2>iPhone and iPad</h2>' + (window.IOSApp ? '<p>You are using the iPhone app.</p>' : onIOS() && installed() ? '<p>Installed on your Home Screen.</p>'
      : '<p>The quickest way, with nothing to download. Open this site in Safari, then:</p>' + iosSteps() + '<p class="muted">Add it before you start marking: the Home Screen app keeps its own data.</p>' +
        '<h3>The native app</h3><p>It adds Present and Absent on notifications. Apple does not let an iPhone open a downloaded app by itself, so you sign it with your own Apple ID using <a href="https://sidestore.io">SideStore</a> or <a href="https://sideloadly.io">Sideloadly</a> on a computer. With a free Apple ID it has to be refreshed every 7 days.</p><p><a class="button" href="' + IPA + '">Download the iPhone app file</a></p>') + '</section>';
    var order = onIOS() ? iphone + android : android + iphone;
    return (state.branch ? '' : '<p><a href="#today">Back</a></p>') +
      '<header class="page"><h1>Get Sem Planner on your phone</h1><p class="muted">The phone is where it works best: mark a class as you walk out of it, and it opens without internet.</p></header>' +
      (onIOS() || onAndroid() || nativeApp() ? '' : '<section class="card"><h2>Reading this on a computer?</h2><p>Open this address on your phone:</p><p><b>' + SITE.slice(8) + '</b></p><button type="button" data-act="copy-link">Copy the address</button></section>') +
      order +
      '<section class="card"><h2>Is it safe?</h2><ul class="steps-list"><li>No viruses, no ads and no trackers.</li><li>The Android app asks only to use the internet, show notifications and restart its reminders. It cannot read your contacts, photos, files or location.</li><li>Both apps are built by GitHub from code that <a href="https://github.com/TheOneAbovELL/sem-planner">anyone can read</a>. The Android app is also signed there.</li><li>Your attendance stays on your device. If you sign in, a copy is also saved to your account.</li></ul></section>' +
      '<section class="card"><h2>Made for phones</h2><ul class="steps-list"><li>Small download that works without internet.</li><li>One thumb is enough: Present and Absent are large buttons.</li><li>In the Android and iPhone apps, mark from the notification as each class ends. On iPhone, hold the notification to see the buttons.</li></ul></section>';
  }

  /* Suggests the phone app to anyone using the website in a browser. */
  function phonePrompt() {
    if (nativeApp() || installed() || onIOS() || flag('semsix.phone')) return '';
    return '<div class="card prompt"><div><h2>' + (onAndroid() ? 'Get the Android app' : 'Best on your phone') + '</h2><p class="muted">' + (onAndroid() ? 'Mark classes from a notification, with no internet needed. Free, with no ads.' : 'Mark each class as you leave it. Free for Android and iPhone, with no ads.') + '</p></div><a class="button" href="#phone">How to install</a><button type="button" data-act="phone-off">Not now</button></div>';
  }

  function viewPending() {
    var list = pendingList(), days = [], map = {};
    list.forEach(function (x) { if (!map[x.date]) days.unshift(map[x.date] = { date: x.date, items: [] }); map[x.date].items.push(x); });
    return '<p class="back"><a href="#today">Today</a></p><header class="page"><h1>To be marked</h1><p class="muted">' + (list.length ? plural(list.length, 'finished class') + ' without a mark. Choose Cancelled for a class that did not happen.' : 'Every finished class is marked.') + '</p></header>' +
      (list.length ? '<div class="toolbar"><button type="button" data-act="mark-past">Mark all present</button></div>' : '<p class="empty done-note">Nothing is waiting.</p>') +
      days.map(function (d) {
        return '<section><div class="section-head"><h2>' + nice(d.date, true) + '</h2><button type="button" data-act="mark-day" data-date="' + d.date + '">All present</button></div><ul class="classes">' + d.items.map(function (x) { return classRow(x, { mark: true }); }).join('') + '</ul></section>';
      }).join('');
  }

  /* One day at a time: a course for each period, and how many periods it runs. */
  function viewWeekEdit() {
    var d = ui.weekDay || 1, slots = L.daySlots(state, d), courses = L.coursesOf(state).filter(function (c) { return course(c).type !== 'Project' && !(L.isElective(c) && L.isOnline(state)); });
    var rows = '', p = 1;
    var pick = function (period, current) {
      return '<select data-change="slot" data-period="' + period + '" aria-label="Class at ' + SEM.PERIODS[period - 1].start + '"><option value="">Free</option>' + courses.map(function (c) {
        return '<option value="' + c + '"' + (c === current ? ' selected' : '') + '>' + esc(short(c)) + (course(c).type === 'Lab' ? ' (lab)' : '') + '</option>';
      }).join('') + '</select>';
    };
    while (p <= SEM.PERIODS.length) {
      var here = slots.filter(function (x) { return x[0] === p; })[0], len = here ? here[2] || 1 : 1;
      var last = SEM.PERIODS[p + len - 2];
      rows += '<li class="' + (here ? cls(here[1]) : '') + '"><span class="when"><b>' + SEM.PERIODS[p - 1].start + '</b><span>' + last.end + '</span></span>' + pick(p, here && here[1]) +
        (here ? '<select data-change="slot-length" data-period="' + p + '" aria-label="Length of the class at ' + SEM.PERIODS[p - 1].start + '">' + [1, 2, 3, 4].filter(function (n) { return p + n - 1 <= SEM.PERIODS.length; }).map(function (n) {
          return '<option value="' + n + '"' + (n === len ? ' selected' : '') + '>' + n + (n === 1 ? ' period' : ' periods') + '</option>';
        }).join('') + '</select>' : '<span></span>') + '</li>';
      p += len;
    }
    return '<p class="back"><a href="#week">Week</a></p><header class="page"><h1>Edit your week</h1><p class="muted">Changes save as you make them. Attendance you have already marked stays.</p></header>' + choiceNotice() +
      '<div class="segmented">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-act="weekday" data-v="' + n + '" aria-pressed="' + (d === n) + '">' + DAYS[n].slice(0, 3) + '</button>'; }).join('') + '</div>' +
      '<ul class="editor">' + rows + '</ul>' +
      (L.hasCustomWeek(state) ? '<div class="toolbar"><button type="button" data-act="week-reset">' + (state.sem === 2 ? 'Clear the week' : 'Go back to the printed timetable') + '</button></div>' : '');
  }

  function viewWeek() {
    if (route().arg === 'edit') { if (!ui.weekDay) ui.weekDay = 1; return viewWeekEdit(); }
    var todayDay = new Date().getDay();
    if (!ui.weekDay) ui.weekDay = todayDay >= 1 && todayDay <= 5 ? todayDay : 1;
    var clock = new Date(), nowMins = clock.getHours() * 60 + clock.getMinutes();
    var cell = function (s, d) {
      var c = s[1], t = L.timesOf({ period: s[0], len: s[2] || 1 });
      var on = d === todayDay && today() >= state.start && today() <= state.end && nowMins >= L.minutes(t.start) && nowMins < L.minutes(t.end);
      return '<a class="block ' + cls(c) + (on ? ' is-now' : '') + '" href="#course/' + c + '"><b>' + esc(short(c)) + '</b><span>' + esc(L.roomOf(state, c, s[0])) + '</span></a>';
    };
    var grid = '<div class="grid-wrap"><table class="grid"><thead><tr><th scope="col">Day</th>' + SEM.PERIODS.map(function (p) {
      return (p.n === 5 ? '<th scope="col" class="lunch-col">Lunch</th>' : '') + '<th scope="col">' + p.start + '<small>' + p.end + '</small></th>';
    }).join('') + '</tr></thead><tbody>' + [1, 2, 3, 4, 5].map(function (d) {
      var row = '<tr' + (d === todayDay ? ' class="is-today"' : '') + '><th scope="row">' + DAYS[d] + '</th>', p = 1;
      while (p <= 7) {
        if (p === 5) row += '<td class="lunch-col"></td>';
        var s = weekSlots(d).filter(function (x) { return x[0] === p; })[0];
        var len = s ? s[2] || 1 : 1;
        row += '<td' + (len > 1 ? ' colspan="' + len + '"' : '') + '>' + (s ? cell(s, d) : '') + '</td>';
        p += len;
      }
      return row + '</tr>';
    }).join('') + '</tbody></table></div>';

    var daily = '<div class="day-view"><div class="segmented">' + [1, 2, 3, 4, 5].map(function (d) {
      return '<button type="button" data-act="weekday" data-v="' + d + '" aria-pressed="' + (ui.weekDay === d) + '">' + DAYS[d].slice(0, 3) + '</button>';
    }).join('') + '</div><ul class="classes">' + weekSlots(ui.weekDay).map(function (s) {
      return classRow({ period: s[0], course: s[1], len: s[2] || 1, key: '' }, {});
    }).join('') + '</ul></div>';

    var printed = state.sem !== 2 && !L.hasCustomWeek(state);
    var head = '<header class="page"><h1>Weekly timetable</h1><p>' + esc(branch().name) + ', ' + semName(state.sem) + (printed ? '. Lectures in ' + branch().room + ', effective from 5 January 2027.' : '.') + '</p></header>' + choiceNotice();
    if (!hasTimetable()) return head + '<div class="card prompt"><div><h2>No classes yet</h2><p class="muted">' + (state.sem === 2 ? 'No 2nd semester timetable is published for Patna yet, so add the one your class follows.' : 'Every day of your week is empty.') + '</p></div><a class="button primary" href="#week/edit">Add classes</a></div>';
    return head + '<div class="toolbar"><button type="button" data-act="ics">Add classes to my calendar</button><a class="button" href="#week/edit">Edit my week</a>' +
      (nativeApp() ? '' : '<button type="button" data-act="print">Print</button>') + '</div>' + grid + daily;
  }

  /* One course, one card: the percentage, what it means, and two buttons. */
  function courseCard(c) {
    var s = L.stats(state, c), p = L.projection(state, c, today()), o = state.opening[c] || {};
    var button = function (v, label) {
      return '<button type="button" class="log log-' + v + '" data-act="log" data-id="' + c + '" data-v="' + v + '" aria-label="' + label + ' in ' + esc(short(c)) + '">' + label + '</button>';
    };
    var end = !p.left ? 'No classes left this semester.' : p.possible ? 'Attend ' + p.must + ' of the ' + p.left + ' left to finish at ' + state.target + '%.' : 'Cannot reach ' + state.target + '%: only ' + p.left + ' left.';
    return '<li class="att card ' + statusOf(s) + '-course ' + cls(c) + '"><div class="att-head"><a href="#course/' + c + '">' + esc(title(c)) + '</a><b class="att-big ' + statusOf(s) + '">' + pct(s.pct) + '</b></div>' +
      '<div class="bar" aria-hidden="true"><i style="width:' + (s.pct || 0) + '%"></i><em style="left:' + state.target + '%"></em></div>' +
      '<p class="advice">' + (s.held ? s.attended + ' of ' + s.held + '. ' : '') + adviceText(s) + '.</p>' +
      '<div class="logs">' + button('P', 'Present') + button('A', 'Absent') + '</div>' +
      '<details data-id="open-' + c + '"><summary>Correct or check</summary><p class="muted">' + end + '</p><p class="muted">Change a single day in the <a href="#planner">Planner</a>. Totals from before you started using the app go here.</p><form data-form="opening" data-course="' + c + '" class="inline">' +
      '<label>Attended<input type="number" min="0" max="999" name="attended" value="' + esc(o.attended || 0) + '"></label>' +
      '<label>Held<input type="number" min="0" max="999" name="held" value="' + esc(o.held || 0) + '"></label><button>Save</button></form></details></li>';
  }

  function viewAttendance() {
    var waiting = pendingList().length;
    var sim = '';
    if (ui.skipFrom) {
      var to = ui.skipTo && ui.skipTo >= ui.skipFrom ? ui.skipTo : ui.skipFrom;
      var res = L.simulate(state, ui.skipFrom, to).filter(function (r) { return r.missed; });
      sim = res.length ? '<table class="sim"><thead><tr><th>Course</th><th>Missed</th><th>Now</th><th>After</th></tr></thead><tbody>' + res.map(function (r) {
        return '<tr><td>' + esc(short(r.course)) + '</td><td>' + r.missed + '</td><td>' + pct(r.before) + '</td><td class="' + (r.after < state.target ? 'short' : 'safe') + '">' + pct(r.after) + '</td></tr>';
      }).join('') + '</tbody></table>' : '<p class="empty">No unmarked classes in those dates.</p>';
    }

    return '<header class="page"><h1>Attendance</h1><p class="muted">Tap Present or Absent after a class. Target ' + state.target + '%.</p></header>' + choiceNotice() +
      summaryCard(waiting ? '<a href="#pending">' + plural(waiting, 'class') + ' still to mark</a>' : '') +
      '<ul class="att-list">' + classCourses().map(courseCard).join('') + '</ul>' +
      '<details class="panel" data-id="att-skip"' + (ui.skipFrom ? ' open' : '') + '><summary>Can I skip some days?</summary><form data-form="skip" class="inline"><label>From<input type="date" name="from" required value="' + ui.skipFrom + '" min="' + state.start + '" max="' + state.end + '"></label>' +
      '<label>To<input type="date" name="to" value="' + ui.skipTo + '" min="' + state.start + '" max="' + state.end + '"></label><button>Show effect</button></form>' + sim + '</details>' +
      '<div class="toolbar"><button type="button" data-act="report">Download attendance report</button></div>';
  }

  function taskList(tasks) {
    return '<ul class="tasks">' + tasks.map(function (t) {
      var late = !t.done && t.date && t.date < today();
      return '<li class="' + (t.done ? 'done' : '') + '"><label><input type="checkbox" data-change="task-done" data-id="' + esc(t.id) + '"' + (t.done ? ' checked' : '') + '><span>' + esc(t.title) + '</span></label>' +
        '<small class="' + (late ? 'short' : '') + '">' + esc(t.type) + (t.course && course(t.course) ? ', ' + esc(short(t.course)) : '') + (t.date ? ', ' + nice(t.date) : '') + (late ? ', overdue' : '') + '</small>' +
        '<span class="task-actions"><button type="button" class="link" data-act="task-edit" data-id="' + esc(t.id) + '">Edit</button><button type="button" class="link" data-act="task-delete" data-id="' + esc(t.id) + '">Delete</button></span></li>';
    }).join('') + '</ul>';
  }

  function courseOptions(selected, blank) {
    return (blank ? '<option value="">' + blank + '</option>' : '') + L.coursesOf(state).filter(function (c) { return blank || hasClasses(c) || (course(c).type !== 'Project' && !(L.isElective(c) && L.isOnline(state))); }).map(function (c) {
      return '<option value="' + c + '"' + (c === selected ? ' selected' : '') + '>' + esc(short(c)) + '</option>';
    }).join('');
  }

  function taskForm(sel) {
    var t = state.tasks.filter(function (x) { return x.id === ui.editing; })[0];
    return '<details id="work" class="panel" data-id="work' + (t ? t.id : '') + '"' + (t ? ' open' : '') + '><summary>' + (t ? 'Edit work' : 'Add work') + '</summary><form data-form="task" class="task-form"><label class="wide">What<input name="title" required maxlength="140" placeholder="ML assignment 1" value="' + esc(t ? t.title : '') + '"></label>' +
      '<label>Type<select name="type">' + ['Assignment', 'Quiz', 'Exam', 'Lab file', 'Study', 'Project', 'Other'].map(function (o) { return '<option' + (t && t.type === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>' +
      '<label>Course<select name="course">' + courseOptions(t && t.course, 'None') + '</select></label><label>Due<input type="date" name="date" value="' + esc(t ? t.date : sel) + '"></label><button class="primary">' + (t ? 'Save changes' : 'Add') + '</button>' +
      (t ? '<button type="button" data-act="task-cancel">Cancel</button>' : '') + '</form></details>';
  }

  /* Marks whose class has since left the timetable stay visible, so none goes unnoticed. */
  function earlierRecords(date) {
    var keys = L.orphanMarks(state, date).filter(function (k) { return L.coursesOf(state).indexOf(k.split('|')[2]) >= 0; });
    if (!keys.length) return '';
    var words = { P: 'Present', A: 'Absent', C: 'Cancelled' };
    return '<h3>Marked under an earlier timetable</h3><ul class="plain">' + keys.map(function (k) {
      return '<li>' + esc(short(k.split('|')[2])) + ': ' + words[state.marks[k]] + ' <button type="button" class="link" data-act="drop-mark" data-key="' + esc(k) + '">Remove</button></li>';
    }).join('') + '</ul>';
  }

  function viewPlanner() {
    if (!ui.selected) ui.selected = today() < state.start ? state.start : today() > state.end ? state.end : today();
    if (!ui.month) ui.month = ui.selected.slice(0, 7);
    var first = L.parse(ui.month + '-01'), count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    var offset = (first.getDay() + 6) % 7, cells = '';
    for (var i = 0; i < offset; i++) cells += '<span></span>';
    for (var d = 1; d <= count; d++) {
      var date = ui.month + '-' + String(d).padStart(2, '0');
      var sessions = L.sessionsOn(state, date);
      var missing = date < today() && sessions.some(function (x) { return !state.marks[x.key]; });
      var absent = sessions.some(function (x) { return state.marks[x.key] === 'A'; });
      var tasks = state.tasks.filter(function (t) { return t.date === date && !t.done; }).length;
      var events = L.eventsOn(date).filter(function (e) { return e.type === 'exam'; });
      var classes = [events.length ? 'exam' : '', state.holidays[date] !== undefined ? 'holiday' : '', date === today() ? 'today' : '', sessions.length ? '' : 'off', missing ? 'missing' : '', absent ? 'absent' : ''].join(' ');
      var label = nice(date, true) + ', ' + sessions.length + ' classes' + (tasks ? ', ' + tasks + ' due' : '') + (state.holidays[date] !== undefined ? ', holiday' : '') + (missing ? ', not marked' : '') + (absent ? ', absent' : '') + events.map(function (e) { return ', ' + e.name; }).join('');
      cells += '<button type="button" class="' + classes + '" data-act="select" data-date="' + date + '" aria-pressed="' + (date === ui.selected) + '" aria-label="' + label + '">' + d + (tasks ? '<i>' + tasks + '</i>' : '') + '</button>';
    }
    var sel = ui.selected, holiday = state.holidays[sel] !== undefined;
    var dayTasks = state.tasks.filter(function (t) { return t.date === sel; });
    var upcoming = state.tasks.filter(function (t) { return ui.taskFilter === 'open' ? !t.done : t.done; })
      .sort(function (a, b) { return (a.date || '9999') < (b.date || '9999') ? -1 : 1; });

    return '<header class="page"><h1>Planner</h1><p>Pick a day to mark attendance, add a holiday or plan work. <a href="#calendar">Academic calendar</a></p></header>' +
      '<div class="planner"><section class="calendar"><div class="cal-head"><button type="button" data-act="month" data-v="-1" aria-label="Previous month">‹</button><h2>' + MONTHS[first.getMonth()] + ' ' + first.getFullYear() + '</h2><button type="button" data-act="month" data-v="1" aria-label="Next month">›</button></div>' +
      '<div class="cal">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (x) { return '<b>' + x + '</b>'; }).join('') + cells + '</div>' +
      '<p class="muted legend"><span><i class="key missing"></i>Not marked</span><span><i class="key absent"></i>Absent</span><span><i class="key holiday"></i>Holiday</span><span><i class="key exam"></i>Quiz or exam</span></p></section>' +
      '<section class="day"><div class="section-head"><h2>' + nice(sel, true) + '</h2>' + (sel <= today() ? markDayButton(sel) : '') + '</div>' +
      L.eventsOn(sel).map(function (e) { return '<p class="notice">' + esc(e.name) + ' (' + span(e) + ')</p>'; }).join('') + classList(sel, { mark: sel <= today() }) + earlierRecords(sel) +
      (dayTasks.length ? '<h3>Planned</h3>' + taskList(dayTasks) : '') +
      '<details data-id="day-tools"><summary>Change this day</summary>' +
      (holiday ? '<button type="button" data-act="unholiday">Remove holiday</button>'
        : '<form data-form="holiday" class="inline"><label>Holiday name<input name="name" maxlength="60" placeholder="Holi"></label><button>Make it a holiday</button></form>') +
      '<form data-form="follows" class="inline"><label>Run the timetable of<select name="day"><option value="">The usual day</option>' + [1, 2, 3, 4, 5].map(function (n) {
        return '<option value="' + n + '"' + (Number(state.follows[sel]) === n ? ' selected' : '') + '>' + DAYS[n] + '</option>';
      }).join('') + '</select></label><button>Apply</button></form>' +
      '<form data-form="extra" class="inline"><label>Extra class<select name="course">' + courseOptions() + '</select></label><label>Period<select name="period">' + SEM.PERIODS.map(function (p) { return '<option value="' + p.n + '">' + p.start + '</option>'; }).join('') + '</select></label><button>Add class</button></form></details></section></div>' +
      taskForm(sel) +
      '<section><div class="segmented"><button type="button" data-act="filter" data-v="open" aria-pressed="' + (ui.taskFilter === 'open') + '">To do</button><button type="button" data-act="filter" data-v="done" aria-pressed="' + (ui.taskFilter === 'done') + '">Done</button></div>' +
      (upcoming.length ? taskList(upcoming) : '<p class="empty">' + (ui.taskFilter === 'open' ? 'Nothing to do. Use Add work to plan something.' : 'Nothing finished yet.') + '</p>') + '</section>';
  }

  function topicProgress(c) {
    var total = 0, done = 0;
    course(c).modules.forEach(function (m, i) {
      m.topics.forEach(function (t, j) { total++; if (state.topics[c + '.' + i + '.' + j]) done++; });
    });
    return { total: total, done: done };
  }

  function moduleDone(c, i) {
    return course(c).modules[i].topics.filter(function (t, j) { return state.topics[c + '.' + i + '.' + j]; }).length;
  }
  function moduleSize(m) { return m.hours ? m.hours + ' hours' : m.labs ? plural(m.labs, 'experiment') : plural(m.topics.length, 'topic'); }

  var searchText = '';
  function searchResults(q) {
    q = q.trim().toLowerCase();
    if (q.length < 2) return '';
    var hits = [];
    L.coursesOf(state).forEach(function (c) {
      course(c).modules.forEach(function (m, i) {
        var topic = m.topics.filter(function (t) { return t.toLowerCase().indexOf(q) >= 0; })[0];
        var text = (SYLLABUS[c] || [])[i] || '';
        if (!topic && (m.title + ' ' + text).toLowerCase().indexOf(q) < 0) return;
        hits.push('<li class="' + cls(c) + '"><a href="#course/' + c + '/m' + (i + 1) + '"><b>' + esc(topic || m.title) + '</b><small>' + esc(short(c)) + ', module ' + (i + 1) + ': ' + esc(m.title) + '</small></a></li>');
      });
    });
    return hits.length ? '<ul class="hits">' + hits.join('') + '</ul>' : '<p class="empty">Nothing in your syllabus matches that.</p>';
  }

  function viewCourses() {
    var credits = L.coursesOf(state).reduce(function (n, c) { return n + course(c).credits; }, 0);
    var searching = searchText.trim().length > 1;
    return '<header class="page"><h1>Courses</h1><p class="muted">' + L.coursesOf(state).length + ' courses, ' + credits + ' credits in the ' + semName(state.sem) + '. <a href="#faculty">Faculty list</a></p></header>' + choiceNotice() + '' +
      '<input id="syl-search" class="search" type="search" placeholder="Search all syllabus topics" aria-label="Search all syllabus topics" value="' + esc(searchText) + '"><div id="syl-results" aria-live="polite">' + searchResults(searchText) + '</div>' +
      '<ul class="course-list" id="course-cards"' + (searching ? ' hidden' : '') + '>' +
      L.coursesOf(state).map(function (c) {
        var k = course(c), p = topicProgress(c);
        return '<li class="' + cls(c) + '"><a href="#course/' + c + '"><span class="code">' + codeOf(c) + '</span><h2>' + esc(title(c)) + '</h2><p>' + esc(L.teacherOf(state, c)) + '</p><p class="muted">' + k.credits + ' credits, ' + k.category.toLowerCase() + '</p>' +
          (p.total ? '<div class="bar" aria-hidden="true"><i style="width:' + (p.done / p.total * 100) + '%"></i></div><p class="muted">' + p.done + ' of ' + p.total + ' topics covered</p>' : '') + '</a></li>';
      }).join('') + '</ul>';
  }

  function courseList(h, items, tag) {
    return items.length ? '<section><h2>' + h + '</h2><' + tag + '>' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</' + tag + '></section>' : '';
  }

  function courseOverview(c) {
    var k = course(c), s = L.stats(state, c), p = topicProgress(c);
    var slots = [];
    [1, 2, 3, 4, 5].forEach(function (d) {
      weekSlots(d).forEach(function (x) { if (x[1] === c) slots.push(DAYS[d] + ' ' + L.timesOf({ period: x[0], len: x[2] || 1 }).start); });
    });
    var next = -1;
    k.modules.some(function (m, i) { if (moduleDone(c, i) < m.topics.length) { next = i; return true; } return false; });
    var fold = function (id, h, items) {
      return items.length ? '<details class="fold" data-id="' + id + '-' + c + '"><summary>' + h + '</summary><ol>' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol></details>' : '';
    };
    return '<dl class="facts card"><dt>Taught by</dt><dd>' + esc(L.teacherOf(state, c)) + '</dd><dt>Room</dt><dd>' + esc(L.roomOf(state, c)) + '</dd><dt>Classes</dt><dd>' + (SEM.TIME_NOTES[c] || slots.join(', ') || 'No timetable slot') + '</dd>' +
      (slots.length ? '<dt>Attendance</dt><dd>' + pct(s.pct) + ' (' + s.attended + ' of ' + s.held + ')</dd>' : '') + (k.prereq ? '<dt>Before this</dt><dd>' + esc(k.prereq) + '</dd>' : '') + '</dl>' +
      (L.isElective(c) && L.isOnline(state) ? '<p class="notice">A massive open online course, 3 credits. It has no class slot, so there is no attendance to mark. Add its assignment deadlines in the <a href="#planner">Planner</a>.</p>' : k.note ? '<p class="notice">' + esc(k.note) + '</p>' : '') +
      (p.total ? '<section><h2>' + (next < 0 ? 'Syllabus covered' : 'Study next') + '</h2><p class="muted">' + p.done + ' of ' + p.total + ' topics covered.</p>' +
        (next < 0 ? '' : '<ul class="mods">' + moduleRow(c, next) + '</ul>') + '</section>' : '') +
      fold('co', 'Course outcomes', k.outcomes) + fold('obj', 'Objectives', k.objectives);
  }

  function moduleRow(c, i) {
    var m = course(c).modules[i], done = moduleDone(c, i);
    return '<li' + (done === m.topics.length ? ' class="done"' : '') + '><a href="#course/' + c + '/m' + (i + 1) + '"><span class="n">' + (i + 1) + '</span><b>' + esc(m.title) + '</b><span class="count">' + done + '/' + m.topics.length + '</span><small>' + moduleSize(m) + '</small></a></li>';
  }

  function courseSyllabus(c) {
    var k = course(c), p = topicProgress(c);
    var hours = k.modules.reduce(function (n, m) { return n + (m.hours || m.labs || 0); }, 0);
    return '<p class="muted">' + k.modules.length + ' modules, ' + hours + (k.modules[0].hours ? ' hours' : ' labs') + '. ' + p.done + ' of ' + p.total + ' topics covered. Open a module to tick topics off.</p>' +
      '<ul class="mods">' + k.modules.map(function (m, i) { return moduleRow(c, i); }).join('') + '</ul>' +
      courseList('Beyond the syllabus', k.beyond || [], 'ul') +
      (L.isElective(c) ? '' : '<p class="muted"><a href="' + SEM.SOURCES[state.branch] + '" target="_blank" rel="noopener">Official syllabus book on bitmesra.ac.in (PDF)</a></p>');
  }

  function courseModule(c, i) {
    var k = course(c), m = k.modules[i], done = moduleDone(c, i), text = (SYLLABUS[c] || [])[i];
    var link = function (j, label) { return '<a class="button" href="#course/' + c + '/m' + (j + 1) + '">' + label + '</a>'; };
    return '<div class="module-head"><div><h2>Module ' + (i + 1) + ': ' + esc(m.title) + '</h2><p class="muted">' + moduleSize(m) + ', ' + done + ' of ' + m.topics.length + ' topics covered</p></div>' +
      '<button data-act="mark-module" data-id="' + c + '.' + i + '">' + (done === m.topics.length ? 'Clear all' : 'Mark all covered') + '</button></div>' +
      '<ul class="topics">' + m.topics.map(function (t, j) {
        var id = c + '.' + i + '.' + j;
        return '<li><label><input type="checkbox" data-change="topic" data-id="' + id + '"' + (state.topics[id] ? ' checked' : '') + '><span>' + esc(t) + '</span></label></li>';
      }).join('') + '</ul>' +
      (text ? '<section><h2>As printed in the syllabus book</h2><p class="printed">' + esc(text) + '</p></section>' : '') +
      '<div class="pager">' + (i > 0 ? link(i - 1, 'Module ' + i) : '') + (i < k.modules.length - 1 ? link(i + 1, 'Module ' + (i + 2)) : '') + '</div>';
  }

  function goalList(k, scores) {
    var n = L.marksNeeded(k.evaluation, scores, [50, 60, 70, 80, 90]);
    if (!n.left) return '';
    return '<h2>Still needed</h2><p class="muted">From the ' + n.left + ' marks not entered yet.</p><ul class="plain">' + n.rows.map(function (r) {
      return '<li>To finish on ' + r.target + ': ' + (!r.possible ? 'out of reach' : r.need ? r.need + ' of ' + n.left : 'already there') + '</li>';
    }).join('') + '</ul>';
  }
  function courseMarks(c) {
    var k = course(c), scores = state.scores[c] || {}, got = 0, outOf = 0;
    k.evaluation.forEach(function (e, i) { if (scores[i] !== undefined && scores[i] !== '') { got += Number(scores[i]); outOf += e.max; } });
    return '<form data-form="scores" data-course="' + c + '"><table class="scores"><tbody>' + k.evaluation.map(function (e, i) {
      return '<tr><td><label for="s' + i + '">' + esc(e.name) + '</label></td><td><input id="s' + i + '" name="' + i + '" type="number" step="0.5" min="0" max="' + e.max + '" value="' + esc(scores[i] === undefined ? '' : scores[i]) + '"></td><td>/ ' + e.max + '</td></tr>';
    }).join('') + '</tbody></table><button>Save marks</button>' + (outOf ? '<p>' + got + ' out of ' + outOf + ' so far.</p>' : '') + '</form>' + (outOf ? goalList(k, scores) : '');
  }

  function viewCourse(c, sub) {
    var k = course(c);
    var tabs = [['', 'Overview']];
    if (k.modules.length) tabs.push(['syllabus', 'Syllabus']);
    if (k.evaluation.length && !(L.isElective(c) && L.isOnline(state))) tabs.push(['marks', 'Marks']);
    if (k.textbooks.length || k.references.length) tabs.push(['books', 'Books']);
    tabs.push(['notes', 'Notes']);

    var mod = /^m(\d+)$/.exec(sub || ''), i = mod ? mod[1] - 1 : -1;
    if (!k.modules[i]) i = -1;
    var tab = i >= 0 ? 'syllabus' : tabs.some(function (t) { return t[0] === sub; }) ? sub : '';

    var body = i >= 0 ? courseModule(c, i)
      : tab === 'syllabus' ? courseSyllabus(c)
      : tab === 'marks' ? courseMarks(c)
      : tab === 'books' ? courseList('Textbooks', k.textbooks, 'ul') + courseList('Reference books', k.references, 'ul')
      : tab === 'notes' ? '<textarea data-change="note" data-id="' + c + '" rows="12" aria-label="Notes for ' + esc(k.title) + '" placeholder="Links, important questions, what the professor stressed">' + esc(state.notes[c] || '') + '</textarea>'
      : courseOverview(c);

    return '<p class="back"><a href="#courses">All courses</a></p><header class="page course-head ' + cls(c) + '"><h1>' + esc(title(c)) + '</h1>' +
      '<p>' + codeOf(c) + ', ' + k.type.toLowerCase() + ', ' + k.credits + ' credits, ' + k.category.toLowerCase() + '</p></header>' +
      '<div class="' + cls(c) + '"><div class="tabs" role="navigation" aria-label="Course sections">' + tabs.map(function (t) {
        return '<a href="#course/' + c + (t[0] ? '/' + t[0] : '') + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' + t[1] + '</a>';
      }).join('') + '</div>' + body + '</div>';
  }

  /* One fold per month, in date order. The month with the next entry starts open. */
  function byMonth(prefix, items, row) {
    var months = [], map = {}, now = today(), opened = false;
    items.forEach(function (x) {
      var m = x.from.slice(0, 7);
      if (!map[m]) months.push(map[m] = { id: m, items: [] });
      map[m].items.push(x);
    });
    return months.map(function (m) {
      var next = !opened && m.items.some(function (x) { return (x.to || x.from) >= now; });
      if (next) opened = true;
      var past = m.items.every(function (x) { return (x.to || x.from) < now; });
      return '<details class="month' + (past ? ' past' : '') + '" data-id="' + prefix + m.id + '"' + (next ? ' open' : '') + '><summary><span>' + MONTHS[Number(m.id.slice(5)) - 1] + ' ' + m.id.slice(0, 4) + '</span><small>' + m.items.length + '</small></summary><ul class="events">' + m.items.map(row).join('') + '</ul></details>';
    }).join('');
  }

  /* Back-to-back days of the same holiday become one entry. */
  function holidayRanges() {
    var out = [];
    SEM.HOLIDAY_LIST.forEach(function (h) {
      var last = out[out.length - 1];
      if (last && last.name === h[1] && L.addDays(last.to || last.from, 1) === h[0]) last.to = h[0];
      else out.push({ from: h[0], name: h[1], optional: !!h[2] });
    });
    return out;
  }

  function eventRow(e) {
    var now = today(), on = now >= e.from && now <= (e.to || e.from), past = (e.to || e.from) < now, wait = daysBetween(now, e.from);
    return '<li class="ev-' + e.type + (past ? ' past' : '') + '"><b>' + span(e) + '</b><span>' + esc(e.name) + '</span><small>' +
      (on ? 'On now' : past ? 'Over' : 'In ' + wait + (wait === 1 ? ' day' : ' days')) + (e.noClass ? ', no classes' : '') + '</small></li>';
  }

  function holidayRow(h) {
    var end = h.to || h.from, day = L.parse(h.from).getDay();
    var note = h.optional ? 'Staff option, classes run' : !h.to && (day === 0 || day === 6) ? 'Weekend' : '';
    return '<li class="' + (end < today() ? 'past' : '') + '"><b>' + span(h) + '</b><span>' + esc(h.name) + '</span><small>' + note + '</small></li>';
  }

  function viewCalendar() {
    var holidays = ui.calendar === 'holidays';
    var events = SEM.EVENTS.slice().sort(function (x, y) { return x.from < y.from ? -1 : 1; });
    return '<header class="page"><h1>Calendar</h1><p>' + (holidays ? 'Institute holidays for 2027.' : 'Academic dates for Spring 2027, undergraduate students.') + '</p></header>' +
      '<div class="segmented"><button type="button" data-act="calendar" data-v="dates" aria-pressed="' + !holidays + '">Exams and dates</button><button type="button" data-act="calendar" data-v="holidays" aria-pressed="' + holidays + '">Holidays</button></div>' +
      (holidays ? byMonth('h', holidayRanges(), holidayRow) + '<p class="muted">From the institute notice of 16 December 2026. Dates that depend on the moon can change, and the Patna centre may swap a regional holiday for another. Change any day from the Planner.</p>'
        : byMonth('e', events, eventRow));
  }

  function viewFaculty() {
    var b = branch(), seen = {};
    L.coursesOf(state).forEach(function (c) {
      var codes = L.isElective(c) ? (L.electiveOf(state) && !L.isOnline(state) ? [L.electiveOf(state).faculty] : []) : b.teachers[c] ? b.teachers[c].split(' / ') : [];
      var by = (b.byChoice || {})[c];
      if (by && by[state.choices[by.key]]) codes = [by[state.choices[by.key]].teacher];
      codes.forEach(function (f) { (seen[f] = seen[f] || []).push(c); });
    });
    return '<p class="back"><a href="#courses">All courses</a></p><header class="page"><h1>Faculty</h1><p>' + (Object.keys(seen).length ? 'Who teaches ' + state.branch + ' ' + semName(state.sem) + ', as listed in the timetable.' : 'No published timetable names the faculty for this semester.') + '</p></header><ul class="faculty">' +
      Object.keys(seen).map(function (f) {
        return '<li><h2>' + esc(SEM.FACULTY[f]) + '</h2><p>Initials ' + f + '</p><p>' + seen[f].map(function (c) { return '<a href="#course/' + c + '">' + esc(short(c)) + '</a>'; }).join(', ') + '</p></li>';
      }).join('') + '</ul>';
  }

  function viewSettings() {
    var opt = function (v, label, cur) { return '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + label + '</option>'; };
    var holidays = Object.keys(state.holidays).sort();
    return '<header class="page">' + HELP + '<h1>Settings</h1><p>' + (cloud.user() ? 'Saved on this device and in your account.' : 'Everything is stored on this device only. Nothing is sent anywhere.') + '</p></header>' +
      accountCard() +
      '<details class="panel" data-id="set-main" open><summary>Branch and semester</summary><form data-form="settings" class="settings">' +
      '<label>Your name<input name="name" maxlength="40" value="' + esc(state.name) + '"></label>' +
      '<label>Semester<select name="sem">' + SEMS.map(function (x) { return opt(x[0], x[1], state.sem); }).join('') + '</select></label>' +
      '<label>Branch<select name="branch">' + Object.keys(SEM.BRANCHES).map(function (b) { return opt(b, SEM.BRANCHES[b].label, state.branch); }).join('') + '</select></label><div class="plan-fields">' + planFields(state.sem, state.branch, state) + '</div>' +
      '<label>First day of classes<input type="date" name="start" required value="' + state.start + '"></label>' +
      '<label>Last day of classes<input type="date" name="end" required value="' + state.end + '"></label>' +
      '<label>Attendance target (%)<input type="number" name="target" min="1" max="100" required value="' + state.target + '"></label>' +
      '<label>A lab session counts as<select name="labCount">' + opt('periods', 'One class per period', state.labCount) + opt('sessions', '1 class', state.labCount) + '</select></label>' +
      '<label>Appearance<select name="theme">' + opt('auto', 'Match device', state.theme) + opt('light', 'Light', state.theme) + opt('dark', 'Dark', state.theme) + '</select></label>' +
      '<button class="primary">Save settings</button></form></details>' +
      '<details class="panel" data-id="set-holidays"><summary>Holidays applied to your timetable</summary><p class="muted">Filled in from the institute holiday list. Remove or add days if a notice changes them; add from the Planner.</p>' +
      (holidays.length ? '<ul class="plain">' + holidays.map(function (d) { return '<li>' + nice(d) + ' ' + esc(state.holidays[d]) + ' <button type="button" class="link" data-act="drop-holiday" data-date="' + esc(d) + '">Remove</button></li>'; }).join('') + '</ul>' : '<p class="empty">No holidays added.</p>') + '</details>' +
      '<details class="panel" data-id="set-data"><summary>Your data and backups</summary><p>Saved on this device in a database, with a daily snapshot for the last 14 days. Site updates do not touch it.</p>' +
      '<p class="muted">' + (ui.protected ? 'This browser has agreed not to clear it to free space.' : 'This browser may clear it if space runs low. Installing the app and saving backups protects you.') + ' Clearing browsing data still removes this copy' + (cloud.user() ? ', and signing in again brings it back.' : ', so keep a backup file.') + '</p>' +
      (ui.days.length ? '<form data-form="snapshot" class="inline"><label>Go back to how things were on<select name="day">' + ui.days.map(function (d) { return '<option value="' + d + '">' + nice(d, true) + '</option>'; }).join('') + '</select></label><button>Restore that day</button></form>' : '') +
      '<p class="muted">' + (state.backedUp ? 'Last backup file: ' + nice(L.iso(new Date(state.backedUp)), true) + '.' : 'No backup file saved yet.') + '</p><div class="toolbar"><button type="button" data-act="export">Save backup</button><label class="button">Restore from file<input type="file" accept=".json,application/json" data-change="import" hidden></label></div></details>' +
      (nativeApp() && nativeApp().remind ? '<details class="panel" data-id="set-remind"><summary>Attendance reminders</summary><p class="muted">As each class ends, a notification with Present and Absent on it, and one at 5 PM if anything is still open. ' + (window.IOSApp ? 'Hold a notification to see the buttons. iPhone schedules about two weeks ahead, so open the app now and then.' : 'They can arrive a few minutes late.') + '</p><button type="button" data-act="reminders">' + (flag('semsix.remind') === 'off' ? 'Turn reminders on' : 'Turn reminders off') + '</button></details>' : '') +
      '<details class="panel" data-id="set-app"><summary>Get the app</summary>' + getApp() + '<p><a href="#phone">Install guide and safety</a></p>' +
      '<p class="muted"><button type="button" class="version" data-act="version">Version ' + CONFIG.version + '</button>. <button type="button" class="link" data-act="update-check">Check for a newer one</button></p></details>' +
      '<details class="panel" data-id="set-reset"><summary>Start over</summary>' + (cloud.user() ? '<p class="muted">Signs you out and clears this device. The copy in your account stays.</p>' : '') + '<button type="button" class="danger" data-act="reset">Erase data on this device</button></details>' +
      '<section class="card contact"><h2>Help and contact</h2><p class="muted">Found something wrong, or need a hand? Write to <a href="mailto:' + CONTACT + '?subject=Sem%20Planner%20' + CONFIG.version + '">' + CONTACT + '</a>.</p><button type="button" data-act="guide">How this app works</button></section>' +
      '<p class="credit">Made by Omjee R Giri. <a href="https://github.com/TheOneAbovELL" target="_blank" rel="noopener">GitHub</a></p>';
  }

  function accountCard() {
    if (!cloud.enabled) return '';
    var me = cloud.user();
    return '<section class="card account-card"><div><h2>' + (me ? esc(me.email) : 'Keep your data everywhere') + '</h2><p class="muted" ' + (me ? 'id="sync-line">' + esc(syncLine()) : '>Make an account to see the same attendance on your phone and laptop.') + '</p></div><a class="button' + (me ? '' : ' primary') + '" href="#account">' + (me ? 'Manage' : 'Sign in') + '</a></section>';
  }

  function viewAccount() {
    var me = cloud.user();
    var head = '<p class="back"><a href="#' + (state.branch ? 'settings' : 'today') + '">Back</a></p>';
    if (me) {
      return head + '<header class="page"><h1>Your account</h1><p>Signed in as ' + esc(me.email) + '.</p></header>' +
        '<p id="sync-line" aria-live="polite">' + esc(syncLine()) + '</p><div class="toolbar"><button type="button" class="primary" data-act="sync-now">Sync now</button><button type="button" data-act="sign-out">Sign out</button></div>' +
        '<section><h2>On a shared device</h2><p class="muted">Signs out and removes your data from this device. It stays in your account.</p><button type="button" data-act="sign-out-clear">Sign out and clear this device</button></section>' +
        '<section><h2>Delete account</h2><p class="muted">Removes your account and its online copy. Data on this device stays.</p><form data-form="delete-account" class="inline"><label>Password<input type="password" name="password" required autocomplete="current-password"></label><button class="danger">Delete my account</button></form>' +
        (ui.authError ? '<p class="notice" role="alert">' + esc(ui.authError) + '</p>' : '') + '</section>';
    }
    var fresh = ui.newAccount;
    return head + '<div class="setup account"><h1>' + (fresh ? 'Create your account' : 'Sign in') + '</h1><p>Your attendance, plans and notes, the same on every device.</p>' +
      '<div class="segmented"><button type="button" data-act="auth-mode" data-v="in" aria-pressed="' + !fresh + '">Sign in</button><button type="button" data-act="auth-mode" data-v="new" aria-pressed="' + fresh + '">New account</button></div>' +
      '<form data-form="auth"><label>Email<input type="email" name="email" required autocomplete="email" value="' + esc(ui.email || '') + '"></label>' +
      '<label>Password<input type="password" name="password" required ' + (fresh ? 'minlength="8" autocomplete="new-password"' : 'autocomplete="current-password"') + '></label>' +
      (ui.authError ? '<p class="notice" role="alert">' + esc(ui.authError) + '</p>' : '') +
      '<button class="primary"' + (ui.busy ? ' disabled' : '') + '>' + (ui.busy ? 'Please wait…' : fresh ? 'Create account' : 'Sign in') + '</button></form>' +
      (fresh ? '' : '<p><button type="button" class="link" data-act="forgot">Forgot password?</button></p>') +
      '<p class="muted">Your email and the data in this app are stored in Google Firebase. Other users cannot see them; the person who runs this site can. Use a password you do not use elsewhere.</p></div>';
  }

  /* After sign-in: bring both copies together. */
  function signedIn(me) {
    var owner = cloud.owner();
    if (owner && owner !== me.uid && state.branch) {
      if (!confirm('This device holds data from another account. Replace it with yours?')) { cloud.signOut(); return Promise.resolve(); }
      var theme = state.theme;
      state = L.defaultState();
      state.theme = theme;
      dropNotificationMarks();
      Store.clearDays();
      persist();
    }
    return syncNow().then(function () {
      location.hash = state.branch ? 'today' : '';
      render();
      toast(ui.syncError ? ui.syncError : 'Signed in.');
    });
  }

  /* Notification answers belong to the data being replaced, so they go with it. */
  function dropNotificationMarks() {
    if (!nativeApp() || !nativeApp().marksWaiting) return;
    try { nativeApp().marksSaved(JSON.stringify(JSON.parse(nativeApp().marksWaiting()).map(function (m) { return m.key; }))); } catch (e) { /* nothing was waiting */ }
  }

  function wipeDevice() {
    dropNotificationMarks();
    var last = state.saved;
    state = L.defaultState();
    state.saved = last;
    cloud.forget();
    location.hash = '';
    persist();
    render();
    Store.clearDays().then(function () { ui.days = []; });
  }

  function viewSetup() {
    return '<div class="setup">' + (keeps ? '' : NOT_KEEPING) + '<h1>Your semester, in one place</h1><p>Timetable, attendance, syllabus and deadlines for B.Tech at BIT Mesra, Spring 2027.</p>' +
      '<form data-form="setup"><label>Your name (optional)<input name="name" maxlength="40" autocomplete="given-name"></label>' +
      '<fieldset class="sem-pick"><legend>Semester</legend><div>' + SEMS.map(function (x) {
        return '<label><input type="radio" name="sem" value="' + x[0] + '" required><span>' + x[1] + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Branch</legend>' + Object.keys(SEM.BRANCHES).map(function (b) {
        return '<label class="choice"><input type="radio" name="branch" value="' + b + '" required><span><b>' + b + '</b>' + SEM.BRANCHES[b].name + '</span></label>';
      }).join('') + '</fieldset><div class="plan-fields"></div><button class="primary">Open my timetable</button></form>' +
      (cloud.enabled ? '<p><a href="#account">I already have an account</a></p>' : '') + iosPrompt(false) + (nativeApp() || installed() ? '' : '<p><a href="#phone">Best on your phone: how to install it, and is it safe?</a></p>') +
      '<p class="muted">Your data stays on this device' + (cloud.enabled ? ' unless you make an account' : '') + '.</p></div>';
  }

  /* ---------- guide ---------- */
  function guideHTML() {
    var items = [
      ['attendance', 'Mark every class', 'Tap Present or Absent. Anything you miss stays under To be marked.'],
      ['week', 'Your timetable', 'Today shows what is on and what is next. You can edit any day under Week.'],
      ['planner', 'Plan ahead', 'Add work and exams, mark holidays, and check what skipping a day would cost.'],
      ['courses', 'Syllabus and marks', 'Modules, books, topics to tick off, and the marks you still need.']
    ];
    if (cloud.enabled) items.push(['settings', 'Sign in to sync', 'An account keeps a copy online for your phone and laptop. Other students cannot read it; the person who runs this site can.']);
    if (!nativeApp() && !installed()) items.push(['today', 'Best on your phone', 'Install it from Settings, Get the app. It is free, has no ads and works without internet.']);
    return '<h2 id="guide-title" tabindex="-1" autofocus>How Sem Planner works</h2><ul>' + items.map(function (i) {
      return '<li><svg class="icon" aria-hidden="true"><use href="#i-' + i[0] + '"/></svg><div><h3>' + i[1] + '</h3><p>' + i[2] + '</p></div></li>';
    }).join('') + '</ul><div class="toolbar">' + (cloud.enabled && !cloud.user() ? '<button type="button" class="primary" data-act="guide-signin">Sign in or create account</button><button type="button" data-act="guide-close">Later</button>' : '<button type="button" class="primary" data-act="guide-close">Got it</button>') + '</div>';
  }
  var guide = document.getElementById('guide');
  function openGuide() {
    if (!guide.showModal || guide.open) return;
    guide.innerHTML = guideHTML();
    guide.showModal();
    guide.scrollTop = 0;
  }
  function closeGuide() { flag(GUIDE_KEY, '1'); if (guide.open) guide.close(); }
  guide.addEventListener('cancel', function () { flag(GUIDE_KEY, '1'); });

  /* The count of unmarked classes sits on the tabs that deal with it. */
  function showWaiting() {
    var n = pendingList().length;
    document.querySelectorAll('#nav .badge').forEach(function (b) { b.textContent = n > 99 ? '99+' : n; b.hidden = !n; });
    remind();
  }
  /* The Android app raises the notifications; it only needs the plan for them. */
  var lastPlan = null;
  function remind() {
    if (!nativeApp() || !nativeApp().remind) return;
    var plan = state.branch && flag('semsix.remind') !== 'off' ? JSON.stringify(L.notifications(state, Date.now())) : '{}';
    if (plan === lastPlan) return;
    lastPlan = plan;
    nativeApp().remind(plan);
  }
  /* Marks given on a notification are saved here first, then cleared on the phone. */
  function takeNotificationMarks() {
    if (!nativeApp() || !nativeApp().marksWaiting) return;
    var list = [];
    try { list = JSON.parse(nativeApp().marksWaiting()); } catch (e) { return; }
    if (!list.length || !state.branch) return;
    var before = JSON.stringify(state), added = L.takeMarks(state, list);
    var done = function () { nativeApp().marksSaved(JSON.stringify(list.map(function (m) { return m.key; }))); };
    if (!added) { done(); return; }
    state.saved = Math.max(Date.now(), state.saved + 1);
    Store.write(state, today()).then(function (ok) { if (ok) done(); });
    scheduleSync(500);
    refresh();
    undoState = before;
    toast(plural(added, 'class') + ' marked from notifications.', true);
  }

  /* ---------- rendering ---------- */
  function route() {
    var parts = location.hash.slice(1).split('/');
    return { name: parts[0] || 'today', arg: parts[1], sub: parts[2] };
  }

  var shownRoute = null, shownTab = 0;
  var TAB_ORDER = ['today', 'week', 'attendance', 'planner', 'courses', 'settings'];
  function themeIsDark() {
    return state.theme === 'dark' || (state.theme === 'auto' && !window.matchMedia('(prefers-color-scheme: light)').matches);
  }
  function applyTheme() {
    var dark = themeIsDark();
    document.documentElement.dataset.theme = state.theme;
    document.querySelector('meta[name=theme-color]').content = dark ? '#000000' : '#dcdfe4';
    var b = document.querySelector('.theme-toggle');
    if (b) {
      b.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-' + (dark ? 'sun' : 'moon') + '"/></svg>';
      b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (nativeApp() && nativeApp().theme) nativeApp().theme(dark);
  }

  function render() {
    var r = route();
    applyTheme();
    var nav = document.getElementById('nav');
    var key = state.branch ? r.name + '/' + (r.arg || '') + '/' + (r.sub || '') : 'setup';
    var entering = key !== shownRoute;
    shownRoute = key;
    var open = {}, focus = entering ? null : focusSelector();
    if (!entering) main.querySelectorAll('details[data-id]').forEach(function (d) { open[d.dataset.id] = d.open; });
    main.classList.toggle('enter', entering);
    if (!state.branch) {
      nav.hidden = true;
      main.innerHTML = r.name === 'phone' ? viewPhone() : r.name === 'account' && cloud.enabled ? viewAccount() : viewSetup();
      restoreFocus(focus);
      remind();
      return;
    }
    nav.hidden = false;
    var views = { phone: viewPhone, pending: viewPending, today: viewToday, week: viewWeek, attendance: viewAttendance, planner: viewPlanner, courses: viewCourses, calendar: viewCalendar, faculty: viewFaculty, settings: viewSettings };
    if (cloud.enabled) views.account = viewAccount;
    var name = r.name, html;
    if (name === 'course' && branch().courses.indexOf(r.arg) >= 0) { html = viewCourse(r.arg, r.sub); name = 'courses'; }
    else { if (!views[name]) name = 'today'; html = views[name](); if (name === 'faculty') name = 'courses'; if (name === 'calendar') name = 'planner'; if (name === 'account') name = 'settings'; if (name === 'pending') name = 'today'; if (name === 'phone') name = 'settings'; }
    if (entering) {
      var at = TAB_ORDER.indexOf(name);
      main.dataset.dir = at > shownTab ? 'next' : at < shownTab ? 'back' : '';
      shownTab = at;
    }
    main.innerHTML = html;
    main.querySelectorAll('details[data-id]').forEach(function (d) { if (d.dataset.id in open) d.open = open[d.dataset.id]; });
    nav.querySelectorAll('a[data-tab]').forEach(function (a) {
      if (a.dataset.tab === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    restoreFocus(focus);
    showWaiting();
    var railBox = main.querySelector('.rail-scroll'), line = railBox && railBox.querySelector('.now-line');
    if (line) railBox.scrollLeft = line.offsetLeft - railBox.clientWidth / 2;
  }

  /* Redrawing replaces the elements, so keyboard users need their place back. */
  function focusSelector() {
    var a = document.activeElement;
    if (!a || !main.contains(a)) return null;
    var attrs = ['data-act', 'data-change', 'data-id', 'data-key', 'data-date', 'data-v'].filter(function (n) { return a.hasAttribute(n); })
      .map(function (n) { return '[' + n + '="' + CSS.escape(a.getAttribute(n)) + '"]'; }).join('');
    return attrs ? a.tagName.toLowerCase() + attrs : null;
  }
  function restoreFocus(selector) {
    var el = selector && main.querySelector(selector);
    if (el) el.focus({ preventScroll: true });
  }

  function commit() { save(); render(); }
  /* A change to the timetable, which also drops marks on classes it removed. */
  function reschedule(message, date, change) {
    var before = JSON.stringify(state);
    change();
    var gone = L.orphanMarks(state, date);
    gone.forEach(function (k) { delete state.marks[k]; });
    commit();
    if (!gone.length) { if (message) toast(message); return; }
    undoState = before;
    toast((message ? message + ' ' : '') + gone.length + (gone.length === 1 ? ' mark' : ' marks') + ' for removed classes cleared.', true);
  }

  /* ---------- actions ---------- */
  var actions = {
    mark: function (el) {
      var k = el.dataset.key;
      if (state.marks[k] === el.dataset.v) delete state.marks[k]; else state.marks[k] = el.dataset.v;
      commit();
    },
    /* Marks the oldest class of this course that is waiting, or today's. With
       neither, the class is added to the totals, so nothing is counted twice. */
    log: function (el) {
      var c = el.dataset.id, v = el.dataset.v, word = v === 'P' ? 'present' : 'absent';
      var open = pendingList().concat(L.sessionsOn(state, today())).filter(function (x) { return x.course === c && !state.marks[x.key]; })[0];
      if (open) {
        undoable('Marked ' + word + ' for ' + nice(open.date) + ', ' + L.timesOf(open).start + '.', function () { state.marks[open.key] = v; });
        return;
      }
      undoable('Added one ' + word + ' class.', function () {
        var units = L.units(state, c), o = state.opening[c] || { held: 0, attended: 0 };
        state.opening[c] = { held: o.held + units, attended: o.attended + (v === 'P' ? units : 0) };
      });
    },
    'task-edit': function (el) {
      ui.editing = el.dataset.id;
      if (route().name === 'planner') render(); else location.hash = 'planner';
      setTimeout(function () { var w = document.getElementById('work'); if (w) { w.scrollIntoView({ block: 'center' }); w.querySelector('input').focus(); } }, 60);
    },
    'add-work': function () {
      location.hash = 'planner';
      setTimeout(function () { var w = document.getElementById('work'); if (w) { w.open = true; w.querySelector('input').focus(); } }, 60);
    },
    'task-cancel': function () { ui.editing = null; render(); },
    'auth-mode': function (el) { ui.newAccount = el.dataset.v === 'new'; ui.authError = ''; var f = main.querySelector('[name=email]'); ui.email = f ? f.value : ''; render(); },
    forgot: function () {
      var f = main.querySelector('[name=email]');
      if (!f.value || !f.checkValidity()) { toast('Type your email first.'); f.focus(); return; }
      cloud.resetPassword(f.value).then(function () { toast('If that email has an account, a reset link is on its way.'); }, function (e) { toast(e.message); });
    },
    'sync-now': function () { syncNow(); },
    version: function () {
      taps = Date.now() - tapped < 1200 ? taps + 1 : 1;
      tapped = Date.now();
      if (taps === 7) { taps = 0; toast('Developed by TheOneAbovELL'); }
    },
    guide: openGuide,
    'guide-close': closeGuide,
    'guide-signin': function () { closeGuide(); location.hash = 'account'; },
    'nudge-off': function () { flag(NUDGE_KEY, '1'); render(); },
    'ios-off': function () { flag('semsix.ios', '1'); render(); },
    'phone-off': function () { flag('semsix.phone', '1'); render(); },
    'copy-link': function () {
      var done = function () { toast('Address copied.'); };
      if (navigator.clipboard) navigator.clipboard.writeText(SITE).then(done, function () { toast(SITE); });
      else toast(SITE);
    },
    reminders: function () {
      var off = flag('semsix.remind') === 'off';
      flag('semsix.remind', off ? 'on' : 'off');
      render();
      toast(off ? 'Reminders on.' : 'Reminders off.');
    },
    'week-reset': function () {
      if (!confirm('Replace your edited week? Attendance already marked stays.')) return;
      undoable('Week restored.', function () {
        [1, 2, 3, 4, 5].forEach(function (d) { delete state.custom[L.customKey(state, d)]; });
      });
    },
    'drop-mark': function (el) { undoable('Record removed.', function () { delete state.marks[el.dataset.key]; }); },
    'sign-out': function () { cloud.signOut(); render(); toast('Signed out. Your data is still on this device.'); },
    'sign-out-clear': function () {
      syncNow().then(function () {
        if (ui.syncError && !confirm('The latest changes are not in your account yet. Clear this device anyway?')) return;
        wipeDevice();
        toast('Signed out and cleared.');
      });
    },
    'update-check': function () {
      window.fetch('https://api.github.com/repos/TheOneAbovELL/sem-planner/releases/latest').then(function (r) { return r.json(); }).then(function (r) {
        var latest = String(r.tag_name || '').replace(/^v/, '');
        if (!latest) throw new Error('none');
        var newer = latest.localeCompare(CONFIG.version, undefined, { numeric: true }) > 0;
        toast(newer ? 'Version ' + latest + ' is out. Use the download link above.' : 'You have the latest version.');
      }).catch(function () { toast('Could not check. Are you online?'); });
    },
    'mark-module': function (el) {
      var p = el.dataset.id.split('.'), c = p[0], i = Number(p[1]), m = course(c).modules[i];
      var all = moduleDone(c, i) === m.topics.length;
      undoable(all ? 'Module cleared.' : 'Module marked as covered.', function () {
        m.topics.forEach(function (t, j) { if (all) delete state.topics[c + '.' + i + '.' + j]; else state.topics[c + '.' + i + '.' + j] = 1; });
      });
    },
    'mark-past': function () {
      var list = pendingList();
      if (list.length > 3 && !confirm('Mark ' + list.length + ' classes as present? Do this only if you attended all of them.')) return;
      undoable(plural(list.length, 'class') + ' marked present.', function () { list.forEach(function (x) { state.marks[x.key] = 'P'; }); });
    },
    'mark-day': function (el) {
      undoable('Marked present.', function () {
        L.sessionsOn(state, el.dataset.date).forEach(function (x) { if (!state.marks[x.key]) state.marks[x.key] = 'P'; });
      });
    },
    undo: function () {
      if (!undoState) return;
      var newest = state.saved;
      state = L.normalise(JSON.parse(undoState));
      state.saved = newest;
      undoState = null;
      commit();
      toast('Undone.');
    },
    theme: function () {
      var flip = function () { state.theme = themeIsDark() ? 'light' : 'dark'; commit(); };
      if (document.startViewTransition) document.startViewTransition(flip); else flip();
    },
    calendar: function (el) { ui.calendar = el.dataset.v; render(); },
    weekday: function (el) { ui.weekDay = Number(el.dataset.v); render(); },
    print: function () { window.print(); },
    report: function () {
      download('attendance-sem' + state.sem + '-' + today() + '.csv', 'text/csv', '\ufeff' + L.reportCSV(state, today()));
      toast('Attendance report saved.');
    },
    ics: function () {
      var stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
      download('timetable-sem' + state.sem + '-' + state.branch.toLowerCase() + '.ics', 'text/calendar', L.toICS(state, stamp));
      toast('Calendar file saved. Open it to add the classes, with a reminder to mark them each evening.');
    },
    select: function (el) { ui.selected = el.dataset.date; render(); },
    month: function (el) {
      var d = L.parse(ui.month + '-01');
      d.setMonth(d.getMonth() + Number(el.dataset.v));
      ui.month = L.iso(d).slice(0, 7);
      render();
    },
    filter: function (el) { ui.taskFilter = el.dataset.v; render(); },
    unholiday: function () { reschedule('', ui.selected, function () { delete state.holidays[ui.selected]; }); },
    'drop-holiday': function (el) { reschedule('', el.dataset.date, function () { delete state.holidays[el.dataset.date]; }); },
    'remove-extra': function (el) {
      undoable('Extra class removed.', function () {
        state.extras = state.extras.filter(function (x) { return x.id !== el.dataset.id; });
        Object.keys(state.marks).forEach(function (k) { if (k.split('|')[1] === 'x' + el.dataset.id) delete state.marks[k]; });
      });
    },
    'task-delete': function (el) {
      undoable('Deleted.', function () { state.tasks = state.tasks.filter(function (t) { return t.id !== el.dataset.id; }); });
    },
    export: function () {
      state.backedUp = Date.now();
      download('sem-planner-backup-' + today() + '.json', 'application/json', JSON.stringify(state, null, 2));
      commit();
    },
    install: function () { if (installPrompt) installPrompt.prompt(); },
    reset: function () {
      var online = cloud.user() ? ' The copy in your account stays.' : ' This cannot be undone.';
      if (!confirm('Erase all attendance, plans, marks and notes on this device?' + online)) return;
      wipeDevice();
    }
  };

  var forms = {
    snapshot: function (f) {
      var date = f.get('day');
      Store.day(date).then(function (copy) {
        if (!copy) return toast('That snapshot could not be read.');
        undoable('Restored ' + nice(date) + '.', function () {
          var newest = state.saved;
          state = L.normalise(copy);
          state.saved = newest;
        });
      });
      return false;
    },
    setup: function (f) {
      setTimeout(refreshStorageInfo, 500);
      state.sem = Number(f.get('sem'));
      state.branch = f.get('branch');
      state.name = f.get('name').trim();
      state.elective = f.get('elective') || '';
      state.choices = choicesFrom(f);
      location.hash = 'today';
      if (!flag(GUIDE_KEY)) setTimeout(openGuide, 350);
    },
    opening: function (f, el) {
      var held = Math.max(0, parseInt(f.get('held'), 10) || 0), att = Math.max(0, parseInt(f.get('attended'), 10) || 0);
      if (att > held) { toast('Attended cannot be more than held.'); return false; }
      state.opening[el.dataset.course] = { held: held, attended: att };
      toast('Saved.');
    },
    skip: function (f) { ui.skipFrom = f.get('from'); ui.skipTo = f.get('to'); },
    holiday: function (f) {
      reschedule('', ui.selected, function () { state.holidays[ui.selected] = f.get('name').trim(); });
      return false;
    },
    follows: function (f) {
      reschedule('', ui.selected, function () {
        if (f.get('day')) { state.follows[ui.selected] = Number(f.get('day')); delete state.holidays[ui.selected]; } else delete state.follows[ui.selected];
      });
      return false;
    },
    auth: function (f) {
      if (ui.busy) return false;
      var email = f.get('email').trim(), password = f.get('password');
      ui.email = email; ui.authError = ''; ui.busy = true;
      render();
      (ui.newAccount ? cloud.signUp : cloud.signIn)(email, password)
        .then(function (me) { return signedIn(me); })
        .catch(function (e) { ui.authError = e.message; })
        .then(function () { ui.busy = false; if (route().name === 'account') render(); });
      return false;
    },
    'delete-account': function (f) {
      if (!confirm('Delete your account and its online copy? This cannot be undone.')) return false;
      ui.authError = '';
      cloud.deleteAccount(f.get('password')).then(function () { render(); toast('Account deleted.'); }, function (e) { ui.authError = e.message; render(); });
      return false;
    },
    extra: function (f) {
      state.extras.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: ui.selected, course: f.get('course'), period: Number(f.get('period')) });
      toast('Extra class added.');
    },
    task: function (f) {
      var t = f.get('title').trim();
      if (!t) return false;
      var fields = { title: t, type: f.get('type'), course: f.get('course'), date: f.get('date') };
      var old = state.tasks.filter(function (x) { return x.id === ui.editing; })[0];
      if (old) Object.assign(old, fields);
      else state.tasks.push(Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), done: false }, fields));
      ui.editing = null;
      toast(old ? 'Changes saved.' : 'Added.');
    },
    scores: function (f, el) {
      var out = {};
      f.forEach(function (v, k) { if (v !== '') out[k] = Number(v); });
      state.scores[el.dataset.course] = out;
      toast('Marks saved.');
    },
    settings: function (f) {
      if (f.get('end') < f.get('start')) { toast('The last day must be after the first day.'); return false; }
      /* Choices made for another branch or semester are kept, and so is every mark. */
      var choices = Object.assign({}, state.choices);
      var plan = SEM.PLANS[f.get('sem')][f.get('branch')];
      (plan.choices || []).forEach(function (c) { delete choices[c.key]; });
      Object.assign(choices, choicesFrom(f));
      ['name', 'branch', 'start', 'end', 'labCount', 'theme'].forEach(function (k) { state[k] = String(f.get(k)).trim(); });
      state.sem = Number(f.get('sem'));
      state.elective = f.get('elective') || '';
      if (state.elective && !L.electiveOf(state)) state.elective = '';
      state.target = Number(f.get('target'));
      state.choices = choices;
      ui.selected = ui.month = ui.weekDay = null;
      shownRoute = null;
      toast('Settings saved.');
    }
  };

  /* Rewrites one day of the week, dropping whatever the new class now covers. */
  function editDay(period, make) {
    var d = ui.weekDay || 1;
    var slots = L.daySlots(state, d).map(function (x) { return [x[0], x[1], x[2] || 1]; });
    var old = slots.filter(function (x) { return x[0] === period; })[0];
    var next = make(old);
    var end = next ? period + next[2] - 1 : period;
    slots = slots.filter(function (x) { return x[0] !== period && !(next && x[0] > period && x[0] <= end); });
    if (next) slots.push(next);
    state.custom[L.customKey(state, d)] = slots.sort(function (a, b) { return a[0] - b[0]; });
    commit();
  }

  var changes = {
    'task-done': function (el) { state.tasks.forEach(function (t) { if (t.id === el.dataset.id) t.done = el.checked; }); commit(); },
    topic: function (el) { if (el.checked) state.topics[el.dataset.id] = 1; else delete state.topics[el.dataset.id]; commit(); },
    note: function (el) { state.notes[el.dataset.id] = el.value; save(); },
    slot: function (el) {
      var period = Number(el.dataset.period), c = el.value;
      editDay(period, function (old) {
        if (!c) return null;
        var len = old ? old[2] || 1 : course(c).type === 'Lab' ? (course(c).periods || 3) : 1;
        return [period, c, Math.min(len, SEM.PERIODS.length - period + 1)];
      });
    },
    'slot-length': function (el) {
      var period = Number(el.dataset.period);
      editDay(period, function (old) { return [period, old[1], Number(el.value)]; });
    },
    import: function (el) {
      var file = el.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          if (!data || data.version !== 1) throw new Error('not a backup');
          if (!confirm('Replace the data on this device with this backup?')) return;
          var newest = state.saved;
          state = L.normalise(data);
          state.saved = newest;
          commit();
          toast('Backup restored.');
        } catch (e) { toast('That file is not a Sem Planner backup.'); }
      };
      reader.readAsText(file);
    }
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (el && actions[el.dataset.act]) actions[el.dataset.act](el);
  });
  document.addEventListener('submit', function (e) {
    var el = e.target.closest('[data-form]');
    if (!el) return;
    e.preventDefault();
    if (forms[el.dataset.form](new FormData(el), el) !== false) commit();
  });
  document.addEventListener('change', function (e) {
    if (e.target.name === 'branch' || e.target.name === 'sem') {
      var f = new FormData(e.target.form), box = e.target.form.querySelector('.plan-fields');
      if (box && f.get('sem') && f.get('branch')) box.innerHTML = planFields(f.get('sem'), f.get('branch'), state);
    }
    var el = e.target.closest('[data-change]');
    if (el) changes[el.dataset.change](el);
  });
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'syl-search') return;
    searchText = e.target.value;
    document.getElementById('syl-results').innerHTML = searchResults(searchText);
    document.getElementById('course-cards').hidden = searchText.trim().length > 1;
  });
  var noteTimer;
  document.addEventListener('input', function (e) {
    var el = e.target.closest('textarea[data-change="note"]');
    if (!el) return;
    state.notes[el.dataset.id] = el.value;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { noteTimer = null; save(); }, 400);
  });
  /* Only flush unsaved typing: writing on every exit would let a stale tab overwrite newer data. */
  window.addEventListener('pagehide', function () { if (noteTimer) { clearTimeout(noteTimer); save(); } });
  window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); if (route().name === 'settings') refreshStorageInfo(); });
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme);
  window.addEventListener('storage', function (e) { if (e.key === Store.KEY) { state = L.normalise(Store.read()); render(); } });

  var installPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installPrompt = e; });

  /* Keep the Today screen current. */
  setInterval(function () {
    if (!state.branch || document.hidden) return;
    if (route().name === 'today') render(); else showWaiting();
  }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && route().name === 'today') render(); });

  window.addEventListener('online', function () { scheduleSync(500); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) scheduleSync(300); });
  setInterval(function () { if (!document.hidden) scheduleSync(0); }, 60000);

  render();
  var splash = document.getElementById('splash');
  if (splash) setTimeout(function () {
    splash.classList.add('done');
    setTimeout(function () { splash.remove(); }, 500);
  }, Math.max(0, 1300 - performance.now()));
  recover().then(function () { takeNotificationMarks(); refreshStorageInfo(); scheduleSync(0); });
  window.addEventListener('appresume', takeNotificationMarks);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) takeNotificationMarks(); });

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && document.querySelector('link[rel=manifest]')) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
