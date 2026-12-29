# Switching on accounts and sync

Accounts use a free Firebase project that belongs to whoever runs the site. Until it is set up, the app works on each device on its own.

1. Open [console.firebase.google.com](https://console.firebase.google.com) and create a project. Analytics is not needed.
2. **Build → Authentication → Get started → Email/Password**: enable it.
3. **Build → Firestore Database → Create database**: production mode, a location near India (`asia-south1`).
4. In the **Rules** tab, replace everything with the contents of [`firestore.rules`](../firestore.rules) and publish.
5. **Project settings → General**: copy the **Project ID** and the **Web API key**.
6. Put both in [`js/config.js`](../js/config.js), commit, push, and tag a new release so the Android app gets them too.

The Web API key is meant to be public: every browser and phone that opens the app has to receive it, so it only names the project. What protects the data is the sign-in and the rules in `firestore.rules`, which let each person reach their own document and nobody else's. A secret scanner will still flag the key because of its shape.

In Google Cloud Console, under **APIs & Services → Credentials**, limit the key to the Identity Toolkit, Token Service and Cloud Firestore APIs. Do not restrict it to the website's address, or the Android app and the single-file version will stop signing in. Never add another API to this key, and never commit a service account file or the Android signing key.

## What is stored

For each account: the email address (in Firebase Authentication) and one document with that person's name, branch, attendance, plans, marks and notes (in Firestore). Other users cannot read it. The project owner can see it in the Firebase console, so treat that access with care.

The free plan allows 50,000 reads and 20,000 writes a day.
