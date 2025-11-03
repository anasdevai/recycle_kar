# 🔧 Fix "Failed to fetch" Error - Quick Solution

## 🚨 **Root Cause Found:**
The "Failed to fetch" error occurs because the **Firebase Web API Key** is not configured in your backend.

## ⚡ **Quick Fix (5 minutes):**

### **Step 1: Get Firebase Web API Key**
1. **Click this link**: [Firebase Console - RecycleKar](https://console.firebase.google.com/project/recyclekar/settings/general)
2. **Scroll down** to "Your apps" section
3. **If no web app exists**:
   - Click "Add app" button
   - Select web icon `</>`
   - Name it "RecycleKar Web"
   - Click "Register app"
4. **Copy the API key** from the config (starts with "AIzaSyC...")

### **Step 2: Update Backend Environment**
Edit `backend/.env` file:
```env
# Replace this line:
BACKEND_FIREBASE_API_KEY=AIzaSyDummy-GetWebAPIKeyFromFirebaseConsole

# With your actual API key:
BACKEND_FIREBASE_API_KEY=AIzaSyC-YOUR-ACTUAL-API-KEY-HERE
```

### **Step 3: Update Frontend Environment**
Edit `frontend/.env.local` file:
```env
# Replace this line:
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDummy-GetFromFirebaseConsole

# With your actual API key:
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyC-YOUR-ACTUAL-API-KEY-HERE
```

### **Step 4: Restart Backend**
The backend needs to be restarted to load the new API key:
```bash
# Stop current backend (Ctrl+C in terminal)
# Then restart:
cd backend
python app.py
```

### **Step 5: Enable Firebase Authentication**
1. In Firebase Console → **Authentication**
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Enable **"Email/Password"**
5. Click **"Save"**

## 🧪 **Test Your Fix:**

### **Option 1: Test Connection Page**
Visit: http://localhost:3000/test-connection
- Click "Test Backend Connection"
- Click "Test Signup Endpoint"

### **Option 2: Try Signup Again**
1. Go to: http://localhost:3000/signup
2. Fill out the form
3. Click "Create your account"
4. Should work without "Failed to fetch" error

## 🔍 **Verify Everything is Working:**

### **Backend Test:**
Visit: http://localhost:5000
Should see: `{"message": "RecycleKar Backend API is running!", "status": "healthy"}`

### **Frontend Test:**
Visit: http://localhost:3000
Should see the homepage with working Login/Signup buttons

### **Authentication Test:**
1. Create an account at: http://localhost:3000/signup
2. Should redirect to dashboard
3. Try logging out and back in

## 🆘 **Still Having Issues?**

### **Check Backend Logs:**
Look at the terminal where you started the backend. You should see:
```
✅ Firebase initialized with service account
* Running on http://127.0.0.1:5000
```

### **Check Environment Files:**
Make sure both files have the SAME API key:
- `backend/.env` → `BACKEND_FIREBASE_API_KEY=AIzaSyC...`
- `frontend/.env.local` → `NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyC...`

### **Common Mistakes:**
- ❌ Using the service account private key instead of Web API key
- ❌ Not restarting the backend after updating .env
- ❌ Different API keys in backend and frontend
- ❌ Not enabling Email/Password authentication in Firebase

---

**🎯 Once you update the API key, the "Failed to fetch" error will be completely resolved!**