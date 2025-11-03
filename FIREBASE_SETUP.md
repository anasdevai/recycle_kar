# Firebase Setup Guide for RecycleKar

## Getting Your Firebase Web API Key

To fix the "API key invalid" error, you need to get the correct Web API Key from your Firebase Console:

### Steps:

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select your project**: `recyclekar`
3. **Go to Project Settings**: Click the gear icon ⚙️ in the left sidebar
4. **Scroll down to "Your apps" section**
5. **If you don't have a web app yet**:
   - Click "Add app" and select the web icon `</>`
   - Register your app with name "RecycleKar Web"
   - You don't need to set up hosting for now
6. **Copy the config values** from the Firebase SDK snippet

You'll see something like this:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...", // This is your Web API Key
  authDomain: "recyclekar.firebaseapp.com",
  projectId: "recyclekar",
  storageBucket: "recyclekar.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

### Update Environment Files:

1. **Frontend (.env.local)**:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyC... (your actual API key)
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=recyclekar.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=recyclekar
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=recyclekar.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
   NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
   ```

2. **Backend (.env)**:
   ```
   BACKEND_FIREBASE_API_KEY=AIzaSyC... (same API key as frontend)
   ```

### Enable Authentication:

1. In Firebase Console, go to **Authentication**
2. Click **Get started**
3. Go to **Sign-in method** tab
4. Enable **Email/Password** provider
5. Click **Save**

After updating these values, restart both your frontend and backend servers.