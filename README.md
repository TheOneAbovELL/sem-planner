# Sem Six

Timetable, attendance, syllabus and planner for the 6th semester of B.Tech **CSE** and **AI & ML** at BIT Mesra, Patna Campus (Spring 2027).

**Open it: https://theoneabovell.github.io/sem6-planner/**

![Weekly timetable](docs/week.jpg)

## What it does

- **Today**: the class that is on or coming next, the day at a glance, and one-tap attendance.
- **Week**: the full timetable with rooms and faculty, printable, with a calendar export that has 10 minute reminders.
- **Attendance**: quick + buttons to log a class, percentage per course, how many classes you can miss or must attend, what you need to finish the semester on target, and a "what if I skip these days" check.
- **Planner**: calendar, assignments and exams, holidays, extra classes and compensatory days.
- **Academic calendar**: quizzes, mid and end semester exams, preparatory leave, results and the institute holiday list. Holidays and exam breaks are left out of attendance.
- **Courses**: full syllabus with module hours and topic checklists on a page per module, search, outcomes, textbooks, marks and notes. Open Elective III can be a classroom subject or a MOOC.

Your data stays in your browser or app. No account is needed. If the person running the site switches accounts on ([how](docs/ACCOUNTS.md)), you can also sign in to keep the website and the app in step.

- It is kept in two places on the device (localStorage and an IndexedDB database), so if one is lost the other restores it.
- A snapshot is kept for each of the last 14 days you made changes; restore one from **Settings**.
- Updates to the site do not touch it.
- Without an account it stays on one device, and clearing the browser's site data erases it. Use **Settings → Save backup** for a copy you control, or to move to another device.

## Use it as an app

| Device | How |
| --- | --- |
| Android (APK) | Download `sem-six.apk` from the [latest release](https://github.com/TheOneAbovELL/sem6-planner/releases/latest) and open it. Android will ask you to allow installs from your browser. |
| Android, iPhone, iPad | Open the site, then choose **Install app** or **Add to Home Screen**. |
| Windows, macOS, Linux | Open the site in Chrome or Edge and click the install icon in the address bar. |
| Fully offline file | Download `sem-six.html` from the release and double-click it. |

From 1.1.0 the APK is signed with a permanent key, so new versions install over the old one and keep your data. If you have 1.0.0, save a backup, uninstall it once, then install the new version and restore.

## Check before you rely on it

- This is a student project, not an official BIT Mesra product. If the notice board or ERP differs, they are right.
- The timetable is the one effective from 5 January 2027. Classes end on 22 April 2027, from the UG academic calendar.
- Holidays follow the institute list of 16 December 2026. Moon-dependent dates can move, and the Patna centre may swap regional holidays. Change any day in the app.
- Open Elective III lists its subjects, faculty and rooms in three parallel rows. The app pairs them in that order.
- A 3-hour lab counts as 3 classes, and the target is 75%. Both can be changed in Settings.
- The syllabus books have no information sheet for the Deep Learning Lab or Constitution of India.

## Develop

No dependencies and no build step for the website.

```sh
python -m http.server 4173        # then open http://localhost:4173
node --test tests/*.test.js       # calculations and timetable checks
node scripts/build-single.js      # writes dist/sem-six.html
```

Timetable and course data are in [`js/data.js`](js/data.js). Pushing a tag such as `v1.0.1` builds the APK and publishes a release.

## Licence

MIT, © Omjee R Giri. Timetable and syllabus content belongs to BIT Mesra.
