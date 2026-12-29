const test = require('node:test');
const assert = require('node:assert');
const SEM = require('../js/data.js');
const L = require('../js/logic.js');

const state = (over) => Object.assign(L.defaultState(), { branch: 'CSE' }, over);

/* Every combination of the electives and lab groups a branch asks for. */
const picks = (name) => (SEM.BRANCHES[name].choices || []).reduce((all, c) => all.flatMap((p) => c.options.map(([v]) => Object.assign({ [c.key]: v }, p))), [{}]);

test('weekly class counts match the printed timetable', () => {
  const count = (branch) => {
    const n = {};
    Object.values(SEM.BRANCHES[branch].week).flat().forEach(([, c]) => { n[c] = (n[c] || 0) + 1; });
    return n;
  };
  assert.deepStrictEqual(count('CSE'), { MLL: 1, COI: 2, ML: 3, WSN: 3, CG: 3, ICS: 3, OE3: 3, CGL: 1, EMB: 1 });
  assert.deepStrictEqual(count('AIML'), { DL: 3, SML: 3, COI: 2, EMB: 1, ICS: 3, OE3: 3, EC: 3, DLL: 1, ECL: 1 });
  assert.deepStrictEqual(count('EEE'), { MLE: 3, ED: 3, COI: 2, PSA: 3, EW: 1, ACT: 3, OE3: 3, COMM: 1, ACL: 1 });
  assert.deepStrictEqual(count('ME'), { RE: 4, AE: 4, CAD: 2, PPE: 3, HPC: 3, OE3: 3, CADL: 1, AEL: 1, RAL: 1 });
  assert.deepStrictEqual(count('CE'), { SD2: 4, SWM: 3, SD: 3, HAE: 3, GEL: 1, OE3: 3, TEL: 1, SEL: 1, CAAD: 2 });
});

test('each ECE elective and lab group gives the printed week', () => {
  for (const pe of ['FOC', 'WC', 'EM']) {
    for (const group of ['G1', 'G2']) {
      const s = state({ branch: 'ECE', choices: { pe, group } });
      const n = {};
      [1, 2, 3, 4, 5].forEach((d) => L.weekSlots(s, d).forEach(([, c]) => { n[c] = (n[c] || 0) + 1; }));
      assert.deepStrictEqual(n, { CSY: 4, DSP: 4, COI: 2, DSPL: 1, ESL: 1, ESY: 3, [pe]: 3, OE3: 3, COMM: 1, [pe + 'L']: 1 }, pe + group);
    }
  }
  const lab = (group, day) => L.weekSlots(state({ branch: 'ECE', choices: { pe: 'EM', group } }), day).find((x) => x[0] === 6)[1];
  assert.deepStrictEqual([lab('G1', 1), lab('G2', 1), lab('G1', 5), lab('G2', 5)], ['ESL', 'DSPL', 'DSPL', 'ESL']);
  assert.strictEqual(L.missingChoices(state({ branch: 'ECE' })).length, 2);
});

test('no two classes overlap and every course has a teacher', () => {
  for (const [name, b] of Object.entries(SEM.BRANCHES)) {
    for (const choices of picks(name)) {
      const s = state({ branch: name, choices });
      for (const day of [1, 2, 3, 4, 5]) {
        const used = new Set();
        for (const [p, c, len = 1] of L.weekSlots(s, day)) {
          assert.ok(b.courses.includes(c), name + ' ' + c);
          for (let i = p; i < p + len; i++) { assert.ok(!used.has(i), name + ' overlap at ' + i); used.add(i); }
        }
      }
      L.timetabled(name, s).filter((c) => c !== 'OE3').forEach((c) => b.teachers[c].split(' / ').forEach((t) => assert.ok(SEM.FACULTY[t], name + ' ' + c)));
    }
  }
});

test('the semester starts on a Tuesday, holidays and weekends are empty', () => {
  const s = state();
  assert.strictEqual(L.weekdayFor(s, '2027-01-05'), 2);
  assert.strictEqual(L.sessionsOn(s, '2027-01-04').length, 0);
  assert.strictEqual(L.sessionsOn(s, '2027-01-09').length, 0);
  assert.strictEqual(L.sessionsOn(s, '2027-01-26').length, 0);
  s.follows['2027-01-09'] = 1;
  assert.strictEqual(L.sessionsOn(s, '2027-01-09')[0].course, 'MLL');
});

test('attendance counts labs as three classes and ignores cancelled ones', () => {
  const s = state({ marks: { '2027-01-11|1|MLL': 'P', '2027-01-18|1|MLL': 'A', '2027-01-25|1|MLL': 'C' } });
  assert.deepStrictEqual(L.stats(s, 'MLL'), { attended: 3, held: 6, pct: 50 });
  s.labCount = 'sessions';
  assert.deepStrictEqual(L.stats(s, 'MLL'), { attended: 1, held: 2, pct: 50 });
});

test('skip and recovery advice', () => {
  assert.deepStrictEqual(L.advice(9, 10, 75), { status: 'safe', skip: 2, need: 0 });
  assert.deepStrictEqual(L.advice(3, 4, 75), { status: 'safe', skip: 0, need: 0 });
  assert.deepStrictEqual(L.advice(1, 4, 75), { status: 'short', skip: 0, need: 8 });
  assert.strictEqual(L.advice(0, 0, 75).status, 'none');
  assert.strictEqual(L.advice(1, 2, 100).need, Infinity);
});

test('projection and simulation use the remaining timetable', () => {
  const s = state({ end: '2027-01-15', holidays: {} });
  const p = L.projection(s, 'ML', '2027-01-05');
  assert.strictEqual(p.left, 6);
  assert.strictEqual(p.must, 5);
  const sim = L.simulate(s, '2027-01-05', '2027-01-05').find((r) => r.course === 'ML');
  assert.strictEqual(sim.missed, 1);
  assert.strictEqual(sim.after, 0);
});

test('bad saved data is replaced with safe defaults', () => {
  const s = L.normalise({ branch: 'XYZ', target: 500, extras: 'no', start: 'soon', tasks: [null, { id: 'a' }] });
  assert.strictEqual(s.branch, null);
  assert.strictEqual(s.target, 100);
  assert.deepStrictEqual(s.extras, []);
  assert.strictEqual(s.start, '2027-01-05');
  assert.strictEqual(s.tasks.length, 1);
});

test('calendar export has one event per class', () => {
  const s = state({ end: '2027-01-08', branch: 'AIML' });
  const ics = L.toICS(s, '20261230T000000Z');
  const exams = SEM.EVENTS.filter((e) => e.type === 'exam').length;
  const classes = L.sessionsBetween(s, s.start, s.end);
  const classDays = new Set(classes.map((x) => x.date)).size;
  assert.strictEqual(ics.split('BEGIN:VEVENT').length - 1, classes.length + classDays + exams);
  assert.strictEqual(ics.split('SUMMARY:Mark today').length - 1, classDays);
  assert.ok(ics.includes('DTSTART:20270105T100000'));
});

test('official holidays and exam breaks have no classes, optional holidays do', () => {
  const s = state();
  assert.strictEqual(s.end, '2027-04-22');
  for (const d of ['2027-01-14', '2027-02-11', '2027-02-23', '2027-03-02', '2027-03-10', '2027-03-23', '2027-04-19']) {
    assert.strictEqual(L.sessionsOn(s, d).length, 0, d);
  }
  assert.ok(L.sessionsOn(s, '2027-01-12').length > 0, 'Sohrai is optional for staff only');
  assert.ok(L.sessionsOn(s, '2027-03-03').length > 0, 'classes resume after mid semester exams');
  assert.ok(L.sessionsOn(s, '2027-04-22').length > 0);
  assert.strictEqual(L.sessionsOn(s, '2027-04-23').length, 0);
});

test('a chosen timetable day overrides an exam break', () => {
  const s = state();
  s.follows['2027-02-23'] = 2;
  assert.ok(L.sessionsOn(s, '2027-02-23').length > 0);
});

test('credits match the official course structure and the project has no attendance', () => {
  const credits = { CSE: 21.5, AIML: 21.5, ECE: 23.5, EEE: 22.5, ME: 25, CE: 23 };
  assert.deepStrictEqual(Object.keys(SEM.BRANCHES), Object.keys(credits));
  for (const name of Object.keys(SEM.BRANCHES)) {
    for (const choices of picks(name)) {
      const s = state({ branch: name, choices });
      assert.strictEqual(L.coursesOf(s).reduce((n, c) => n + SEM.COURSES[c].credits, 0), credits[name], name);
      assert.ok(!L.timetabled(name, s).some((c) => SEM.COURSES[c].type === 'Project'));
    }
  }
});

test('a lab counts the periods it runs for', () => {
  const me = state({ branch: 'ME', marks: { '2027-01-06|6|CADL': 'P', '2027-01-07|5|AEL': 'P' } });
  assert.strictEqual(L.stats(me, 'CADL').held, 2);
  assert.strictEqual(L.stats(me, 'AEL').held, 3);
  const ce = state({ branch: 'CE', marks: { '2027-01-08|2|CAAD': 'P', '2027-01-08|5|CAAD': 'A' } });
  assert.deepStrictEqual(L.stats(ce, 'CAAD'), { attended: 1, held: 4, pct: 25 });
  assert.strictEqual(L.roomOf(ce, 'CAAD', 2), 'LH-18');
  assert.strictEqual(L.roomOf(ce, 'CAAD', 5), 'Lab (room not printed)');
  assert.strictEqual(L.roomOf(state({ branch: 'ECE' }), 'WC'), 'LH-5');
});

test('an unscheduled lab takes attendance once a class is added', () => {
  const s = state({ branch: 'EEE' });
  assert.ok(!L.timetabled('EEE', s).includes('PEL'));
  s.extras.push({ id: 'x', date: '2027-01-09', course: 'PEL', period: 1 });
  assert.ok(L.timetabled('EEE', s).includes('PEL'));
  assert.strictEqual(L.sessionsOn(s, '2027-01-09')[0].len, 2);
});

test('marks still needed come from the parts not entered', () => {
  const n = L.marksNeeded(SEM.COURSES.ML.evaluation, { 0: 20, 1: '8' }, [50, 90]);
  assert.strictEqual(n.got, 28);
  assert.strictEqual(n.left, 65);
  assert.deepStrictEqual(n.rows, [{ target: 50, need: 22, possible: true }, { target: 90, need: 62, possible: true }]);
  assert.strictEqual(L.marksNeeded(SEM.COURSES.ML.evaluation, { 4: 0 }, [60]).rows[0].possible, false);
});

test('the attendance report lists every course and cannot run spreadsheet formulas', () => {
  const s = state({ branch: 'ECE', name: '=HYPERLINK("x")', marks: { '2027-01-05|3|CSY': 'P' } });
  const rows = L.reportCSV(s, '2027-01-05').split('\r\n');
  assert.strictEqual(rows[0], 'Name,"\'=HYPERLINK(""x"")"');
  assert.ok(rows.includes('EC24353,Control Systems,1,1,100.0'));
  assert.ok(rows.some((r) => r.startsWith('MT24204,Constitution of India,0,0,')));
});

test('saved elective and lab group choices are checked', () => {
  assert.deepStrictEqual(L.normalise({ branch: 'ECE', choices: { pe: 'WC', group: 'G9', junk: 'x' } }).choices, { pe: 'WC' });
  assert.deepStrictEqual(L.normalise({ branch: 'CSE' }).choices, {});
});

test('dark is the default, and a theme chosen in this version is kept', () => {
  assert.strictEqual(L.defaultState().theme, 'dark');
  assert.strictEqual(L.normalise({ theme: 'auto' }).theme, 'dark');
  assert.strictEqual(L.normalise({ theme: 'light', look: 2 }).theme, 'light');
});

test('every module has its printed syllabus text', () => {
  const data = require('../js/data.js'), text = require('../js/syllabus.js');
  Object.keys(data.COURSES).forEach((c) => {
    const mods = data.COURSES[c].modules;
    /* A lab given as a list of experiments has no separate printed paragraph. */
    if (mods.length === 1 && mods[0].title === 'List of experiments' && !(text[c] || []).length) return;
    assert.strictEqual((text[c] || []).length, mods.length, c);
  });
});

test('the holiday list covers the year in date order', () => {
  const dates = SEM.HOLIDAY_LIST.map((h) => h[0]);
  assert.deepStrictEqual(dates, [...dates].sort());
  assert.ok(dates.includes('2027-12-25'));
  assert.ok(Object.keys(L.defaultState().holidays).every((d) => d <= '2027-06-30'));
});

test('a MOOC elective has no classes or attendance', () => {
  const s = state({ elective: 'MOOC' });
  assert.ok(!L.timetabled('CSE', s).includes('OE3'));
  assert.strictEqual(L.sessionsBetween(s, s.start, s.end).filter((x) => x.course === 'OE3').length, 0);
  assert.strictEqual(L.teacherOf(s, 'OE3'), 'Online course');
  assert.ok(L.timetabled('CSE', state()).includes('OE3'));
});

test('unsafe saved values are dropped', () => {
  const s = L.normalise(JSON.parse('{"marks":{"2027-01-11|1|MLL":"P","junk":"P","2027-01-11|1|__proto__":"A","2027-01-12|2|ML":"X"},"follows":{"2027-01-09":9},"notes":{"ML":{"a":1}},"elective":"nope","tasks":[{"title":5,"date":"<b>"}]}'));
  assert.deepStrictEqual(s.marks, { '2027-01-11|1|MLL': 'P' });
  assert.deepStrictEqual(s.follows, {});
  assert.deepStrictEqual(s.notes, {});
  assert.strictEqual(s.elective, '');
  assert.deepStrictEqual(s.tasks[0], { id: 't0', title: '', type: 'Other', course: '', date: '', done: false });
});

test('marks on a day that became a holiday are found', () => {
  const s = state({ marks: { '2027-01-11|1|MLL': 'P', '2027-01-18|1|MLL': 'P' } });
  s.holidays['2027-01-11'] = 'Strike';
  assert.deepStrictEqual(L.orphanMarks(s), ['2027-01-11|1|MLL']);
  assert.deepStrictEqual(L.orphanMarks(s, '2027-01-18'), []);
});

test('merging keeps changes from both devices, including deletions', () => {
  const task = (id, title) => ({ id, title, type: 'Other', course: '', date: '', done: false });
  const base = L.normalise(state({ marks: { '2027-01-11|1|MLL': 'P' }, tasks: [task('a', 'old'), task('b', 'gone')] }));
  const phone = L.normalise(state({ marks: { '2027-01-11|1|MLL': 'A', '2027-01-12|2|ML': 'P' }, tasks: [task('a', 'old')], saved: 5 }));
  const laptop = L.normalise(state({ marks: { '2027-01-11|1|MLL': 'P', '2027-01-12|3|WSN': 'P' }, tasks: [task('a', 'new'), task('b', 'gone')], notes: { ML: 'hi' }, saved: 9 }));
  const m = L.merge(base, phone, laptop);
  assert.deepStrictEqual(m.marks, { '2027-01-11|1|MLL': 'A', '2027-01-12|2|ML': 'P', '2027-01-12|3|WSN': 'P' });
  assert.deepStrictEqual(m.tasks, [task('a', 'new')]);
  assert.strictEqual(m.notes.ML, 'hi');
  assert.strictEqual(m.saved, 9);
});

test('a first sign-in on an empty device takes the account data', () => {
  const cloud = L.normalise(state({ branch: 'AIML', name: 'A', marks: { '2027-01-11|2|DL': 'P' } }));
  const m = L.merge(null, L.defaultState(), cloud);
  assert.ok(L.same(m, cloud));
});

const picksOf = (plan) => plan.choices.reduce((all, c) => all.flatMap((p) => c.options.map(([v]) => Object.assign({ [c.key]: v }, p))), [{}]);

test('every semester: no clashes, known courses, and a teacher for each timetabled class', () => {
  for (const sem of [2, 4, 6]) {
    for (const [name, plan] of Object.entries(SEM.PLANS[sem])) {
      for (const choices of picksOf(Object.assign({ choices: [] }, plan))) {
        const s = state({ branch: name, sem, choices });
        L.coursesOf(s).forEach((c) => assert.ok(SEM.COURSES[c], sem + name + c));
        for (const day of [1, 2, 3, 4, 5]) {
          const used = new Set();
          for (const [p, c, len = 1] of L.weekSlots(s, day)) {
            assert.ok(plan.courses.includes(c), sem + ' ' + name + ' ' + c);
            for (let i = p; i < p + len; i++) { assert.ok(i <= 7 && !used.has(i), sem + ' ' + name + ' day ' + day + ' period ' + i); used.add(i); }
          }
        }
        if (sem === 4) {
          L.timetabled(name, s).filter((c) => c !== 'OE1').forEach((c) => assert.notStrictEqual(L.teacherOf(s, c), 'Not printed', name + ' ' + c));
        }
      }
    }
  }
});

test('4th semester credits match the course structures', () => {
  const credits = { CSE: 25.5, AIML: 25.5, ECE: 21, EEE: 24.5, ME: 24, CE: 24 };
  for (const [name, plan] of Object.entries(SEM.PLANS[4])) {
    for (const choices of picksOf(plan)) {
      const s = state({ branch: name, sem: 4, choices });
      assert.strictEqual(L.coursesOf(s).reduce((n, c) => n + SEM.COURSES[c].credits, 0), credits[name], name);
    }
  }
});

test('2nd semester follows the first year group and starts with an empty week', () => {
  const s = state({ sem: 2, choices: { group1: 'P' } });
  assert.strictEqual(L.coursesOf(s).reduce((n, c) => n + SEM.COURSES[c].credits, 0), 22.5);
  assert.strictEqual(L.coursesOf(state({ sem: 2, choices: { group1: 'C' } })).reduce((n, c) => n + SEM.COURSES[c].credits, 0), 22);
  assert.strictEqual(L.sessionsOn(s, '2027-01-05').length, 0);
});

test('a day the student rearranged replaces the printed one, and bad entries are dropped', () => {
  const raw = state({ sem: 2, choices: { group1: 'P' }, custom: { 'CSE|2|2': [[1, 'MA2', 1], [1, 'PHY', 1], [2, 'PHYL', 3], [7, 'BEE', 3], [5, 'nope', 1]], 'junk': [] } });
  const s = L.normalise(raw);
  assert.deepStrictEqual(s.custom, { 'CSE|2|2': [[1, 'MA2', 1], [2, 'PHYL', 3]] });
  assert.deepStrictEqual(L.sessionsOn(s, '2027-01-05').map((x) => [x.period, x.course, x.len]), [[1, 'MA2', 1], [2, 'PHYL', 3]]);
  s.marks['2027-01-05|2|PHYL'] = 'P';
  assert.strictEqual(L.stats(s, 'PHYL').held, 3);
});

test('ended classes without a mark are waiting, including today', () => {
  const s = state();
  assert.strictEqual(L.pending(s, '2027-01-05', 0).length, 0);
  const at1030 = L.pending(s, '2027-01-05', 10 * 60 + 55).map((x) => x.course);
  assert.deepStrictEqual(at1030, ['ML']);
  assert.ok(L.pending(s, '2027-01-07', 0).length > 1);
});

test('notifications cover unmarked classes that have not ended, and the days that still need one', () => {
  const s = state({ marks: { '2027-01-05|3|WSN': 'P' } });
  const now = new Date(2027, 0, 5, 10, 55).getTime();
  const n = L.notifications(s, now);
  const today = n.classes.filter((c) => c.key.startsWith('2027-01-05'));
  assert.deepStrictEqual(today.map((c) => c.key), ['2027-01-05|2|ML', '2027-01-05|4|CG', '2027-01-05|6|ICS', '2027-01-05|7|OE3']);
  assert.strictEqual(today[1].at, new Date(2027, 0, 5, 12, 50).getTime());
  assert.strictEqual(today[1].title, 'Computer Graphics');
  assert.ok(n.classes.every((c) => c.at > now - 3600000 && c.at < now + 15 * 86400000));
  assert.ok(n.classes.length <= 60);
  assert.strictEqual(n.days[0].at, new Date(2027, 0, 5, 17, 0).getTime());
  assert.ok(n.days[0].keys.includes('2027-01-05|2|ML'), 'an ended, unmarked class still counts for the day');
  assert.ok(!n.days[0].keys.includes('2027-01-05|3|WSN'));
});

test('marks from a notification never overwrite one made in the app', () => {
  const s = state({ marks: { '2027-01-05|2|ML': 'A' } });
  const added = L.takeMarks(s, [
    { key: '2027-01-05|2|ML', v: 'P' }, { key: '2027-01-05|3|WSN', v: 'P' },
    { key: '2027-01-05|4|nope', v: 'P' }, { key: 'junk', v: 'A' }, { key: '2027-01-05|4|CG', v: 'Z' }, null
  ]);
  assert.strictEqual(added, 1);
  assert.deepStrictEqual(s.marks, { '2027-01-05|2|ML': 'A', '2027-01-05|3|WSN': 'P' });
});

test('a save from an older version cannot erase newer records', () => {
  const base = state({ sem: 4, marks: { '2027-01-05|1|FLAT': 'P', '2027-01-06|1|MLL': 'P' }, notes: { FLAT: 'x' } });
  const older = L.normalise({ branch: 'CSE', marks: {} });
  L.keepNewer(base, older);
  const m = L.merge(base, L.normalise(base), older);
  assert.strictEqual(m.sem, 4);
  assert.deepStrictEqual(m.marks, { '2027-01-05|1|FLAT': 'P' });
  assert.strictEqual(m.notes.FLAT, 'x');
});
