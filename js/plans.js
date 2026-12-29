/* Who takes what, when. 4th semester from the Spring 2027 Patna timetable
   (effective 05-01-2027). No 2nd semester timetable is published for Patna, so
   those plans list the courses and leave the week for the student to fill in. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var SEM = node ? require('./data.js') : root.SEM;

  Object.assign(SEM.FACULTY, {
    DKM: 'Dr. D. K. Mallick', AKD: 'Dr. Ayan Kumar Das', AKP: 'Dr. Atul Kr Pandey', AMK: 'Dr. Amit Kumar',
    KJ: 'Khushboo Jha', MKS: 'Dr. Mayank Kr. Singh', NI: 'Dr. Naiyar Iqbal', GT: 'Dr. Gyanendra Tiwari',
    PCS: 'Dr. P. C. Srivastava', PMS: 'Dr. Premlata Singh', PS: 'Dr. Priyadarshi Suraj', RKM: 'Shri R. K. Mishra',
    SDK: 'Shri Shridhar Kumar', SKS: 'Dr. Sanjay Kumar Sinha', SMP: 'Dr. Soumitra Pal', SPL: 'Prof. (Dr.) Shree Prakash Lal',
    SS: 'Dr. Sheel Shalini', SSY: 'Dr. Suresh Singh Yadav', SH: 'Dr. Md. Shadab Hasan', PU: 'Dr. Prakash Upadhyay',
    YT: 'Dr. Yogesh Trivedi', VKM: 'Mr. V. K. Mandal', DKJ: 'Dr. Dhirendra Kumar Jha', RSP: 'Dr. R. S. Pandey',
    UPK: 'Dr. Upendra Kumar', RS: 'Dr. Richa Singh', RTM: 'Dr. Ratnesh Mishra', AN: 'Ms. Anvita', NM: 'Dr. Nidhi Mishra'
  });

  /* Open Elective I, as printed. Only the short names are printed. */
  var OE1 = [
    ['BC', 'MVNK', 'LH-10'], ['DSA', 'GT', 'SH-1'], ['COA', 'RTM', 'DS-1'], ['DCE', 'SKC', 'LH-11'],
    ['EEGC', 'NM', 'LH-3'], ['SNM', 'AMK', 'LH-5'], ['EME', 'VKM', 'SH-2'], ['FL', 'ARV', 'LG-1']
  ].map(function (x) { return { code: x[0], faculty: x[1], room: x[2] }; });
  OE1.push({ code: 'MOOC', online: true, courseCode: {} });
  ['CSE', 'AIML', 'ECE', 'EEE', 'ME', 'CE'].forEach(function (b) { OE1[OE1.length - 1].courseCode[b] = 'MO24201'; });

  var MC_CHOICE = { key: 'mc', label: 'Mandatory course', options: [['PT', 'PT'], ['NSS', 'NSS'], ['ENT', 'Entrepreneurship']] };
  var MC_CS = { MCA: { key: 'mc', PT: { teacher: 'SSY', room: 'Main Ground' }, NSS: { teacher: 'PMS', room: 'DS-1' }, ENT: { teacher: 'SKS', room: 'SH-1' } } };
  var MC_ENG = { MCA: { key: 'mc', PT: { teacher: 'SSY', room: 'Main Ground' }, NSS: { teacher: 'SDK', room: 'LH-3' }, ENT: { teacher: 'UPK', room: 'SH-1' } } };
  var IKS_TIME = 'Wednesday, 4:00 to 6:00 PM, online';

  function base(b) { var x = SEM.BRANCHES[b]; return { label: x.label, name: x.name }; }
  function plan(b, o) { return Object.assign(base(b), { rooms: {}, only: {}, choices: [], teachers: {} }, o); }

  var FOURTH = {
    CSE: plan('CSE', {
      room: 'SH-1', labRoom: 'CC-1', choices: [MC_CHOICE], byChoice: MC_CS,
      courses: ['DBMS', 'DAA', 'OS', 'FLAT', 'NM', 'OE1', 'IKS', 'MCA', 'DBL', 'SKP', 'APL', 'NML'],
      teachers: { DBMS: 'RSP', DBL: 'RSP', DAA: 'GT', OS: 'SS', FLAT: 'UPK', NM: 'SMP', NML: 'SMP / YT', SKP: 'SDK / RTM', APL: 'RS', IKS: 'KAS' },
      week: {
        1: [[2, 'FLAT'], [3, 'DAA'], [4, 'DBMS'], [5, 'SKP', 3]],
        2: [[1, 'FLAT'], [2, 'DBMS'], [3, 'DAA'], [4, 'NM'], [5, 'APL', 3]],
        3: [[1, 'OE1'], [2, 'FLAT'], [3, 'OS'], [4, 'DAA'], [5, 'MCA', 2], [7, 'IKS']],
        4: [[1, 'OE1'], [2, 'OS'], [3, 'DBMS'], [4, 'NM'], [5, 'DBL', 3]],
        5: [[2, 'FLAT'], [3, 'OS'], [4, 'APL'], [5, 'OE1'], [6, 'NML', 2]]
      }
    }),
    AIML: plan('AIML', {
      room: 'DS-1', labRoom: 'CC-1', choices: [MC_CHOICE], byChoice: MC_CS,
      courses: ['IAI', 'DBMS', 'DAA', 'OS', 'NM', 'OE1', 'IKS', 'MCA', 'DBL', 'SKP', 'APL', 'NML'],
      teachers: { IAI: 'NI', DBMS: 'KJ', DBL: 'KJ', OS: 'AN', DAA: 'AKD / DKM', NM: 'PCS', NML: 'PU / YT', SKP: 'SDK / RTM', APL: 'AKD', IKS: 'KAS' },
      week: {
        1: [[2, 'IAI'], [3, 'DBMS'], [4, 'OS'], [5, 'DBL', 3]],
        2: [[1, 'APL', 3], [4, 'IAI'], [6, 'NML', 2]],
        3: [[1, 'OE1'], [2, 'NM'], [3, 'OS'], [4, 'DAA'], [5, 'MCA', 2], [7, 'IKS']],
        4: [[1, 'OE1'], [2, 'IAI'], [3, 'DBMS'], [4, 'DAA'], [5, 'SKP', 3]],
        5: [[1, 'IAI'], [2, 'OS'], [3, 'DAA'], [4, 'NM'], [5, 'OE1'], [6, 'APL'], [7, 'DBMS']]
      }
    }),
    ECE: plan('ECE', {
      room: 'LH-11', labRoom: 'Department lab',
      choices: [{ key: 'group', label: 'Lab group', options: [['G1', 'G-1'], ['G2', 'G-2']] }, MC_CHOICE], byChoice: MC_ENG,
      courses: ['ANC', 'ACOM', 'CARC', 'VLSI', 'OE1', 'IKS', 'MCA', 'ANCL', 'VLSIL'],
      teachers: { CARC: 'AKP', VLSI: 'ND', VLSIL: 'ND', ANC: 'DKJ', ANCL: 'DKJ', ACOM: 'PS', IKS: 'KAS' },
      week: {
        1: [[2, 'CARC'], [3, 'VLSIL', 2, { group: 'G1' }], [3, 'ANCL', 2, { group: 'G2' }], [5, 'VLSI'], [6, 'ANC']],
        2: [[1, 'VLSI'], [2, 'CARC'], [3, 'ACOM'], [4, 'ANC'], [6, 'MCA', 2]],
        3: [[1, 'OE1'], [2, 'ACOM'], [3, 'CARC'], [7, 'IKS']],
        4: [[1, 'OE1'], [2, 'VLSI'], [3, 'ANC'], [4, 'ACOM'], [6, 'VLSIL', 2, { group: 'G2' }], [6, 'ANCL', 2, { group: 'G1' }]],
        5: [[2, 'VLSI'], [3, 'ANC'], [4, 'ACOM'], [5, 'OE1']]
      }
    }),
    EEE: plan('EEE', {
      room: 'LH-3', labRoom: 'Department lab', rooms: { NML: 'CC-2' }, choices: [MC_CHOICE], byChoice: MC_ENG,
      courses: ['DCMT', 'DSP4', 'MES', 'EEGC', 'NM', 'OE1', 'IKS', 'MCA', 'EMCL', 'DSP4L', 'MESL', 'NML'],
      teachers: { EEGC: 'NM', DCMT: 'RKM', EMCL: 'RKM', MES: 'SK', MESL: 'SK', DSP4: 'MKS', DSP4L: 'MKS', NM: 'PMS', NML: 'PMS / PU', IKS: 'KAS' },
      week: {
        1: [[2, 'EEGC'], [3, 'DCMT'], [4, 'MES'], [6, 'NML', 2]],
        2: [[2, 'DCMT'], [3, 'DSP4'], [4, 'NM'], [6, 'MCA', 2]],
        3: [[1, 'OE1'], [2, 'MES'], [3, 'EEGC'], [4, 'DSP4'], [5, 'MESL', 2], [7, 'IKS']],
        4: [[1, 'OE1'], [2, 'DSP4'], [3, 'DCMT'], [4, 'EEGC'], [5, 'MES'], [6, 'DSP4L', 2]],
        5: [[1, 'EMCL', 3], [4, 'NM'], [5, 'OE1'], [6, 'DSP4'], [7, 'DCMT']]
      }
    }),
    ME: plan('ME', {
      room: 'LH-5', labRoom: 'Lab (room not printed)', choices: [MC_CHOICE], byChoice: MC_ENG,
      courses: ['KDM', 'TECS', 'MD', 'NDT', 'OE1', 'IKS', 'MCA', 'BMEL', 'DOML', 'MPL'],
      teachers: { MD: 'AMK', KDM: 'RSA', TECS: 'CK', NDT: 'SKP', DOML: 'RSA / SH', BMEL: 'SKP / AMK', MPL: 'VKM / SPL', IKS: 'KAS' },
      week: {
        1: [[1, 'MD'], [2, 'KDM'], [3, 'TECS'], [4, 'NDT'], [5, 'DOML', 3]],
        2: [[1, 'TECS'], [2, 'KDM'], [3, 'MD'], [4, 'NDT'], [6, 'MCA', 2]],
        3: [[1, 'OE1'], [2, 'TECS'], [3, 'MD'], [4, 'NDT'], [5, 'BMEL', 2], [7, 'IKS']],
        4: [[1, 'OE1'], [2, 'TECS'], [3, 'KDM'], [4, 'MD']],
        5: [[1, 'NDT'], [2, 'MPL', 3], [5, 'OE1'], [6, 'KDM']]
      }
    }),
    CE: plan('CE', {
      room: 'LH-10', labRoom: 'Lab (room not printed)',
      choices: [{ key: 'pe1', label: 'Programme Elective I', options: [['CTEC', 'Concrete Technology'], ['OCH', 'Open Channel Hydraulics']] }, MC_CHOICE], byChoice: MC_ENG,
      courses: ['SA2', 'SURV', 'CEMG', 'EEDM', 'CTEC', 'OCH', 'OE1', 'IKS', 'MCA', 'SEL1', 'SURL', 'SECL', 'SMLB'],
      only: { CTEC: { pe1: 'CTEC' }, OCH: { pe1: 'OCH' } },
      teachers: { EEDM: 'ASM', SURV: 'A', CTEC: 'MVNK', OCH: 'BM', SA2: 'ASM', CEMG: 'KSW', SEL1: 'ASM', SMLB: 'ASM', SECL: 'BM', SURL: 'A', IKS: 'KAS' },
      week: {
        1: [[2, 'EEDM'], [3, 'SURV'], [4, 'CTEC'], [4, 'OCH'], [6, 'SEL1', 2]],
        2: [[1, 'SURV'], [2, 'EEDM'], [3, 'CTEC'], [3, 'OCH'], [4, 'SA2'], [6, 'MCA', 2]],
        3: [[1, 'OE1'], [2, 'CTEC'], [2, 'OCH'], [3, 'SA2'], [4, 'CEMG'], [5, 'SMLB', 2], [7, 'IKS']],
        4: [[1, 'OE1'], [2, 'SA2'], [3, 'SURV'], [4, 'CEMG'], [5, 'SECL', 3]],
        5: [[1, 'SURL', 4], [5, 'OE1'], [6, 'CEMG']]
      }
    })
  };

  /* First year groups swap between the two halves, so the group is the student's choice. */
  var PHYSICS = ['PHY', 'BIO', 'PPS', 'BEE', 'PHYL', 'PPSL', 'BEEL', 'COM1'];
  var CHEMISTRY = ['CHM', 'BEC', 'BME', 'EVS', 'CHML', 'BECL', 'EG', 'WSP'];
  var SECOND = {};
  Object.keys(SEM.BRANCHES).forEach(function (b) {
    var only = {};
    PHYSICS.forEach(function (c) { only[c] = { group1: 'P' }; });
    CHEMISTRY.forEach(function (c) { only[c] = { group1: 'C' }; });
    SECOND[b] = plan(b, {
      room: '', labRoom: '', only: only,
      choices: [{ key: 'group1', label: 'First year group', options: [['P', 'Physics group'], ['C', 'Chemistry group']] }],
      courses: ['MA2'].concat(PHYSICS, CHEMISTRY, ['MCA']),
      week: { 1: [], 2: [], 3: [], 4: [], 5: [] }
    });
  });

  SEM.PLANS = { 2: SECOND, 4: FOURTH, 6: SEM.BRANCHES };
  SEM.ELECTIVES_BY = { 2: [], 4: OE1, 6: SEM.ELECTIVES };
  SEM.ELECTIVE_ID = { 4: 'OE1', 6: 'OE3' };
  SEM.ELECTIVE_NAME = { 4: 'Open Elective I', 6: 'Open Elective III' };
  SEM.TIME_NOTES = { IKS: IKS_TIME };
})(this);
