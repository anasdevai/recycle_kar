Frontend README

Setup

1. Copy your Firebase config values into `.env.local` (already present with placeholders).
2. Install dependencies:

```powershell
cd c:\Users\ce\recycle_kar\frontend
npm install
```

3. Run the dev server:

```powershell
npm run dev
```

Notes

- The project uses the Firebase Web SDK; ensure `NEXT_PUBLIC_FIREBASE_*` variables are set in `.env.local`.
- Do not commit service account JSON keys or `.env.local` to version control.
- If you see TypeScript errors about Firebase types, ensure `firebase` is installed (it is included in `package.json`).
