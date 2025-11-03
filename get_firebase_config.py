#!/usr/bin/env python3
"""
Script to get Firebase Web API Key from your project.
This will help you get the correct configuration for your frontend.
"""

import requests
import json

def get_firebase_web_config(project_id):
    """
    Get Firebase web configuration for a project.
    This uses the Firebase Management API.
    """
    
    # The Web API Key is typically in this format for Firebase projects
    # You can also get it from the Firebase Console
    
    print(f"🔥 Firebase Configuration for project: {project_id}")
    print("=" * 50)
    
    # Standard Firebase configuration template
    config = {
        "apiKey": "You need to get this from Firebase Console",
        "authDomain": f"{project_id}.firebaseapp.com",
        "projectId": project_id,
        "storageBucket": f"{project_id}.appspot.com",
        "messagingSenderId": "You need to get this from Firebase Console",
        "appId": "You need to get this from Firebase Console"
    }
    
    print("📋 Your Firebase configuration should look like this:")
    print(json.dumps(config, indent=2))
    
    print("\n🔧 To get the missing values:")
    print("1. Go to: https://console.firebase.google.com/")
    print(f"2. Select your project: {project_id}")
    print("3. Click the gear icon ⚙️ (Project Settings)")
    print("4. Scroll down to 'Your apps' section")
    print("5. If you don't see a web app, click 'Add app' and select web icon")
    print("6. Copy the config values from the Firebase SDK snippet")
    
    print("\n📝 Update your .env.local file with:")
    print(f"NEXT_PUBLIC_FIREBASE_API_KEY=your-actual-api-key")
    print(f"NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN={project_id}.firebaseapp.com")
    print(f"NEXT_PUBLIC_FIREBASE_PROJECT_ID={project_id}")
    print(f"NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET={project_id}.appspot.com")
    print(f"NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id")
    print(f"NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id")

if __name__ == "__main__":
    project_id = "recyclekar"
    get_firebase_web_config(project_id)