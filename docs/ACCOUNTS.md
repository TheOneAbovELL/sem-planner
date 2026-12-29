# Switching on accounts and sync

Accounts use a free Firebase project that belongs to whoever runs the site. Until it is set up, the app works on each device on its own.

1. Open [console.firebase.google.com](https://console.firebase.google.com) and create a project. Analytics is not needed.
2. **Build → Authentication → Get started → Email/Password**: enable it.
3. **Build → Firestore Database → Create database**: production mode, a location near India (`asia-south1`).
4. In the **Rules** tab, replace everything with the contents of [`firestore.rules`](../firestore.rules) and publish.
5. **Project settings → General**: copy the **Project ID** and the **Web API key**.
6. Put both in [`js/config.js`](../js/config.js), commit, push, and tag a new release so the Android app gets them too.

The API key is meant to be public. Do not restrict it to the website's address, or the Android app and the single-file version will stop signing in.

## What is stored

For each account: the email address (in Firebase Authentication) and one document with that person's name, branch, attendance, plans, marks and notes (in Firestore). Other users cannot read it. The project owner can see it in the Firebase console, so treat that access with care.

The free plan allows 50,000 reads and 20,000 writes a day.
