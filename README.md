# Sem Planner

Timetable, attendance, syllabus and planner for the **2nd, 4th and 6th semesters** of B.Tech at BIT Mesra (Spring 2027): **CSE, AI & ML, ECE, EEE, Mechanical and Civil**.

**Open it: https://theoneabovell.github.io/sem-planner/**

![Weekly timetable](docs/week.jpg)

## What it does

- **Today**: the class that is on or coming next, the day at a glance, and one-tap attendance.
- **To be marked**: every finished class without a mark stays in one list, with a count on the Today tab, until you deal with it. On Android, a notification as each class ends has Present and Absent on it, with a 5 PM reminder for anything left; the calendar export adds an evening reminder.
- **Week**: the full timetable with rooms and faculty, printable, with a calendar export that has 10 minute reminders. You can edit any day if your class changes.
- **Attendance**: one tap to mark Present or Absent, percentage per course, how many classes you can miss or must attend, what you need to finish the semester on target, a "what if I skip these days" check, and a report you can open in a spreadsheet.
- **Planner**: calendar, assignments and exams, holidays, extra classes and compensatory days.
- **Academic calendar**: quizzes, mid and end semester exams, preparatory leave, results and the institute holiday list. Holidays and exam breaks are left out of attendance.
- **Courses**: full syllabus with module hours and topic checklists on a page per module, search, outcomes, textbooks, marks (with what you still need for a total) and notes. The open elective can be a classroom subject or a MOOC.

Your data stays in your browser or app. No account is needed. Make one if you want the website and the app to stay in step ([how the accounts work](docs/ACCOUNTS.md)).

- It is kept in two places on the device (localStorage and an IndexedDB database), so if one is lost the other restores it.
- A snapshot is kept for each of the last 14 days you made changes; restore one from **Settings**.
- Updates to the site do not touch it.
- Without an account it stays on one device, and clearing the browser's site data erases it. Use **Settings → Save backup** for a copy you control, or to move to another device.

## Branches and syllabus sources

Rooms and credits below are for the 6th semester. Each book covers every semester of its branch.

| Branch | Lectures | Credits | Official syllabus book |
| --- | --- | --- | --- |
| Computer Science | SH-2 | 21.5 | [CSE](https://bitmesra.ac.in/UploadedDocuments/admincse/files/BTECH-CSE-NEP%20CourseStructure2024-25.pdf) |
| AI and ML | DS-3 | 21.5 | [AI and ML](https://bitmesra.ac.in/Courses/deanugpg/DeptFiles/NEPb66ed6a2f17b47299b44d0a63dbd4f11_AI-ML.pdf) |
| Electronics and Communication | LH-12 | 23.5 | [ECE](https://bitmesra.ac.in/UploadedDocuments/adminece/files/Revised%20BTech%20ECE%202024%20batch%20onwards%20Course%20structure%20and%20Syllabus%20_NEP-2020%20modified%2022%20Sep%202025.pdf) |
| Electrical and Electronics | LH-13 | 22.5 | [EEE](https://bitmesra.ac.in/UploadedDocuments/admineee/files/EEE_full_course_structure_and_syllabus_Aug_Sept_15_09_2025.pdf) |
| Mechanical | LH-14 | 25 | [Mechanical](https://bitmesra.ac.in/Courses/deanugpg/DeptFiles/NEP626c7d9bb77742bc955eb1abdeb6d452_mechanical.pdf) |
| Civil | LH-18 | 23 | [Civil](https://bitmesra.ac.in/Courses/deanugpg/DeptFiles/NEP8b92c27bf7e6418eadf4d8ee1a1140f1_Civil.pdf) |

Module wording is copied from these books, with obvious misprints corrected. Where the app asks (lab group, programme elective, mandatory course, first year group), pick yours in Settings.

## Use it as an app

**Sem Planner works best on your phone**: mark a class as you leave it, open it without internet, and on Android answer straight from the notification. It is free, with no viruses, ads or trackers. The [install guide](https://theoneabovell.github.io/sem-planner/#phone) has the steps.

### iPhone and iPad

1. Open the [site](https://theoneabovell.github.io/sem-planner/) in Safari.
2. Tap **Share**, choose **Add to Home Screen**, then **Add**.
3. Open it from the new icon, pick your semester and branch, and sign in.

After each class tap **Present** or **Absent**. For a daily reminder, open **Week** and tap **Add classes to my calendar**.

The Android app asks only to use the internet, show notifications and restart its reminders. It is built and signed by GitHub from the code in this repository. It is not on the Play Store, so Android may warn that it does not know it: download it only from the releases here.

| Device | How |
| --- | --- |
| Android (APK) | Download `sem-planner.apk` from the [latest release](https://github.com/TheOneAbovELL/sem-planner/releases/latest) and open it. Android will ask you to allow installs from your browser. |
| iPhone, iPad (native app) | Download `sem-planner.ipa` from the [latest release](https://github.com/TheOneAbovELL/sem-planner/releases/latest) and sign it with your own Apple ID using [SideStore](https://sidestore.io) or [Sideloadly](https://sideloadly.io). A free Apple ID needs it refreshed every 7 days. |
| iPhone, iPad (quickest) | Open the site, tap **Share**, then **Add to Home Screen**. Do this before you start marking: the Home Screen app keeps its own data. |
| Android (without the APK) | Open the site and choose **Install app**. |
| Windows, macOS, Linux | Open the site in Chrome or Edge and click the install icon in the address bar. |
| Fully offline file | Download `sem-planner.html` from the release and double-click it. |

From 1.1.0 the APK is signed with a permanent key, so new versions install over the old one and keep your data. If you have 1.0.0, save a backup, uninstall it once, then install the new version and restore.

## Check before you rely on it

- This is a student project, not an official BIT Mesra product. If the notice board or ERP differs, they are right.
- The timetable is the one effective from 5 January 2027. Classes end on 22 April 2027, from the UG academic calendar.
- Holidays follow the institute list of 16 December 2026. Moon-dependent dates can move, and the Patna centre may swap regional holidays. Change any day in the app.
- The open electives list subjects, faculty and rooms in parallel rows. The app pairs them in that order, and shows 4th semester subjects by the short names printed.
- **2nd semester:** no Patna timetable is published for it, so the app gives you the courses and syllabus and you enter your own week.
- No course sheet exists in the books for Indian Knowledge System or three EEE 4th semester labs.
- A lab session counts one class per period (a 3-hour lab is 3), and the target is 75%. Both can be changed in Settings.
- The books have no course sheet for Project II, the Deep Learning Lab, Constitution of India, the Applied Control Theory Lab, Electrical Workshop or Power Electronics Laboratory.
- The timetable prints no rooms for ECE, EEE, Mechanical or Civil labs, and no slot for the EEE Power Electronics Laboratory.
- Where a course sheet and the course structure disagree on credits (two Civil labs), the structure is used.

## Develop

No dependencies and no build step for the website.

```sh
python -m http.server 4173        # then open http://localhost:4173
node --test tests/*.test.js       # calculations and timetable checks
node scripts/build-single.js      # writes dist/sem-planner.html
```

The 6th semester is in [`js/data.js`](js/data.js), the 2nd and 4th semester courses in [`js/courses.js`](js/courses.js) and their timetables in [`js/plans.js`](js/plans.js). Pushing a tag such as `v1.0.1` builds the APK and publishes a release.

## Licence

MIT, © Omjee R Giri. Timetable and syllabus content belongs to BIT Mesra.
