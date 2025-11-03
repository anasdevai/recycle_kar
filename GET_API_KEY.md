# 🔑 Get Your Firebase Web API Key

## 📋 **Your Project Info:**
- **Project ID**: `recyclekar`
- **Auth Domain**: `recyclekar.firebaseapp.com`
- **Storage Bucket**: `recyclekar.appspot.com`

## 🚀 **Quick Steps to Get API Key:**

### **Step 1: Open Firebase Console**
Click this direct link: [Firebase Console - RecycleKar Project](https://console.firebase.google.com/project/recyclekar/settings/general)

### **Step 2: Add Web App (if needed)**
1. Scroll down to **"Your apps"** section
2. If you see a web app already, skip to Step 3
3. If not, click **"Add app"** button
4. Select the **web icon** `</>`
5. Enter app name: **"RecycleKar Web"**
6. Click **"Register app"**

### **Step 3: Get the Config**
You'll see a code snippet like this:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "recyclekar.firebaseapp.com",
  projectId: "recyclekar",
  storageBucket: "recyclekar.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456"
};
```

### **Step 4: Copy These Values**
From the config above, copy:
- `apiKey` (starts with "AIzaSyC")
- `messagingSenderId` (numbers)
- `appId` (starts with "1:")

### **Step 5: Update Your .env.local File**
Replace the placeholder values in your `frontend/.env.local`:

```env
# Backend Configuration
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000

# Firebase Configuration for RecycleKar project
NEXT_PUBLIC_FIREBASE_PROJECT_ID=recyclekar
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=recyclekar.firebaseapp.com
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=recyclekar.appspot.com

# Replace these with your actual values from Firebase Console:
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyC-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```

### **Step 6: Enable Authentication**
1. In Firebase Console, go to **Authentication**
2. Click **"Get started"** if not already set up
3. Go to **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. Toggle **"Enable"** to ON
6. Click **"Save"**

### **Step 7: Test Your Setup**
1. Save your `.env.local` file
2. Go to http://localhost:3000/auth
3. Try creating a new account
4. If successful, you're all set! 🎉

## 🔧 **Need Help?**
- Visit http://localhost:3000/config-check to verify your configuration
- Visit http://localhost:3000/firebase-setup for detailed visual guide

## ⚡ **Quick Test:**
Once you update the API key, try:
1. Go to http://localhost:3000/auth
2. Sign up with a new account
3. Check if you get redirected to the dashboard
4. Try adding a recycling entry

If everything works, your RecycleKar platform is 100% complete! 🌟