# برنامج أحمد التدريبي — Coach: Adham

The training site for Ahmed: the weekly table, the 30-day training months and the coach's notes, with a real 3D hex dumbbell in the background.

- Progress is saved instantly on the device and synced to Firestore (`trainees/{uid}`).
- Optional **Google sign-in** keeps the progress when Ahmed changes phone.
- Coach notes (written from the admin panel) appear live.

## Run locally

```
npm install
npm run dev        # http://localhost:3000
```

## Deploy

Every push to `main` builds the site and publishes `dist/` to the `gh-pages` branch
(`.github/workflows/deploy.yml`). In the repo: **Settings → Pages → Branch: `gh-pages` / root**.

## Firebase setup (once)

1. **Authentication → Sign-in method**: enable **Google** and **Anonymous**.
2. **Authentication → Settings → Authorized domains**: add `ahmeddeveloper2226-del.github.io`.
3. **Firestore → Rules**: paste `firestore.rules` and **Publish**.
4. **Firestore → Data**: create collection `admins`, document ID = the coach's Google email (lowercase), any field (e.g. `role: "coach"`).
