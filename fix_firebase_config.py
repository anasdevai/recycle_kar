#!/usr/bin/env python3
"""
Script to help you get the Firebase Web API Key for your RecycleKar project.
This will guide you through the process step by step.
"""

import webbrowser
import sys

def main():
    print("🔥 Firebase Web API Key Setup for RecycleKar")
    print("=" * 50)
    
    print("\n📋 Your Firebase Project Details:")
    print("   Project ID: recyclekar")
    print("   Auth Domain: recyclekar.firebaseapp.com")
    print("   Storage Bucket: recyclekar.appspot.com")
    
    print("\n🚀 Step-by-Step Guide:")
    print("1. I'll open the Firebase Console for you")
    print("2. You'll need to add a web app (if you don't have one)")
    print("3. Copy the configuration values")
    print("4. Update your .env.local file")
    
    input("\nPress Enter to open Firebase Console...")
    
    # Open Firebase Console
    firebase_url = "https://console.firebase.google.com/project/recyclekar/settings/general"
    try:
        webbrowser.open(firebase_url)
        print(f"✅ Opened: {firebase_url}")
    except Exception as e:
        print(f"❌ Could not open browser. Please visit: {firebase_url}")
    
    print("\n📝 In the Firebase Console:")
    print("   1. Scroll down to 'Your apps' section")
    print("   2. If you see a web app (</> icon), click on it")
    print("   3. If no web app exists:")
    print("      - Click 'Add app' button")
    print("      - Select the web icon </> ")
    print("      - Enter app name: 'RecycleKar Web'")
    print("      - Click 'Register app'")
    print("   4. You'll see a config object like this:")
    
    print("""
    const firebaseConfig = {
      apiKey: "AIzaSyC-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
      authDomain: "recyclekar.firebaseapp.com",
      projectId: "recyclekar",
      storageBucket: "recyclekar.appspot.com",
      messagingSenderId: "123456789012",
      appId: "1:123456789012:web:abcdef123456"
    };
    """)
    
    print("\n🔑 Copy these values:")
    api_key = input("   Enter your apiKey (starts with AIzaSyC): ").strip()
    sender_id = input("   Enter your messagingSenderId (numbers): ").strip()
    app_id = input("   Enter your appId (starts with 1:): ").strip()
    
    if not api_key or not sender_id or not app_id:
        print("❌ Missing values. Please run the script again with all values.")
        return
    
    # Generate the .env.local content
    env_content = f"""# Backend Configuration
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000

# Firebase Configuration for RecycleKar project
NEXT_PUBLIC_FIREBASE_PROJECT_ID=recyclekar
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=recyclekar.firebaseapp.com
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=recyclekar.appspot.com

# Your actual Firebase Web API configuration:
NEXT_PUBLIC_FIREBASE_API_KEY={api_key}
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID={sender_id}
NEXT_PUBLIC_FIREBASE_APP_ID={app_id}
"""
    
    # Write to .env.local
    try:
        with open('frontend/.env.local', 'w') as f:
            f.write(env_content)
        print("✅ Updated frontend/.env.local")
    except Exception as e:
        print(f"❌ Could not write to frontend/.env.local: {e}")
        print("\n📝 Please manually update frontend/.env.local with:")
        print(env_content)
    
    # Update backend .env
    backend_env_content = f"""# Environment variables for the Flask app
FLASK_ENV=development
PORT=5000

# Firebase Configuration
FIREBASE_PROJECT_ID=recyclekar

# Your Firebase Web API Key (same as frontend)
BACKEND_FIREBASE_API_KEY={api_key}

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
"""
    
    try:
        with open('backend/.env', 'w') as f:
            f.write(backend_env_content)
        print("✅ Updated backend/.env")
    except Exception as e:
        print(f"❌ Could not write to backend/.env: {e}")
        print("\n📝 Please manually update backend/.env with:")
        print(backend_env_content)
    
    print("\n🔐 Don't forget to enable Email/Password authentication:")
    print("   1. In Firebase Console → Authentication")
    print("   2. Click 'Get started' (if needed)")
    print("   3. Go to 'Sign-in method' tab")
    print("   4. Enable 'Email/Password' provider")
    print("   5. Click 'Save'")
    
    print("\n🧪 Test your setup:")
    print("   1. Restart your servers (backend and frontend)")
    print("   2. Visit: http://localhost:3000/config-check")
    print("   3. Click 'Test Firebase API' button")
    print("   4. Should see: ✅ Firebase API key is valid!")
    
    print("\n🎉 Your RecycleKar platform will be fully functional!")

if __name__ == "__main__":
    main()