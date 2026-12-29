const test = require('node:test');
const assert = require('node:assert');
const SEM = require('../js/data.js');
const L = require('../js/logic.js');

const state = (over) => Object.assign(L.defaultState(), { branch: 'CSE' }, over);

test('weekly class counts match the printed timetable', () => {
  const count = (branch) => {
    const n = {};
    Object.values(SEM.BRANCHES[branch].week).flat().forEach(([, c]) => { n[c] = (n[c] || 0) + 1; });
    return n;
  };
  assert.deepStrictEqual(count('CSE'), { MLL: 1, COI: 2, ML: 3, WSN: 3, CG: 3, ICS: 3, OE3: 3, CGL: 1, EMB: 1 });
  assert.deepStrictEqual(count('AIML'), { DL: 3, SML: 3, COI: 2, EMB: 1, ICS: 3, OE3: 3, EC: 3, DLL: 1, ECL: 1 });
});

test('no two classes overlap and every course has a teacher', () => {
  for (const [name, b] of Object.entries(SEM.BRANCHES)) {
    for (const day of Object.values(b.week)) {
      const used = new Set();
      for (const [p, c, len = 1] of day) {
        assert.ok(b.courses.includes(c), name + ' ' + c);
        for (let i = p; i < p + len; i++) { assert.ok(!used.has(i), name + ' overlap at ' + i); used.add(i); }
      }
    }
    L.timetabled(name).filter((c) => c !== 'OE3').forEach((c) => b.teachers[c].split(' / ').forEach((t) => assert.ok(SEM.FACULTY[t], t)));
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
  assert.strictEqual(ics.split('BEGIN:VEVENT').length - 1, L.sessionsBetween(s, s.start, s.end).length + exams);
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
  for (const [name, b] of Object.entries(SEM.BRANCHES)) {
    assert.strictEqual(b.courses.reduce((n, c) => n + SEM.COURSES[c].credits, 0), 21.5, name);
    assert.ok(!L.timetabled(name).some((c) => SEM.COURSES[c].type === 'Project'));
  }
});

test('dark is the default, and a theme chosen in this version is kept', () => {
  assert.strictEqual(L.defaultState().theme, 'dark');
  assert.strictEqual(L.normalise({ theme: 'auto' }).theme, 'dark');
  assert.strictEqual(L.normalise({ theme: 'light', look: 2 }).theme, 'light');
});

test('every module has its printed syllabus text', () => {
  const data = require('../js/data.js'), text = require('../js/syllabus.js');
  Object.keys(data.COURSES).forEach((c) => {
    assert.strictEqual((text[c] || []).length, data.COURSES[c].modules.length, c);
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
