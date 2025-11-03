#!/usr/bin/env python3
"""
Start script for RecycleKar backend
"""

import os
import sys
import subprocess

def main():
    print("🚀 Starting RecycleKar Backend...")
    print("=" * 50)
    
    # Change to backend directory
    backend_dir = os.path.join(os.path.dirname(__file__), 'backend')
    if not os.path.exists(backend_dir):
        print("❌ Backend directory not found!")
        return 1
    
    os.chdir(backend_dir)
    
    # Check if service account file exists
    service_account_path = os.path.join(backend_dir, 'serviceAccountKey.json')
    if not os.path.exists(service_account_path):
        print("❌ Error: serviceAccountKey.json not found!")
        print(f"   Expected location: {service_account_path}")
        print("   Please add your Firebase service account key file.")
        return 1
    
    # Check environment variables
    env_path = os.path.join(backend_dir, '.env')
    if not os.path.exists(env_path):
        print("⚠️  Warning: .env file not found")
        print("   Creating a basic .env file...")
        with open(env_path, 'w') as f:
            f.write("""# Environment variables for the Flask app
FLASK_ENV=development
PORT=5000

# Firebase Configuration
FIREBASE_PROJECT_ID=recyclekar

# Get this from Firebase Console (Web API Key)
BACKEND_FIREBASE_API_KEY=AIzaSyDummy-GetWebAPIKeyFromFirebaseConsole

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
""")
    
    print("✅ Firebase service account found")
    print("✅ Starting Flask server...")
    print("📡 Backend will be available at: http://localhost:5000")
    print("🔗 API endpoints:")
    print("   - POST /signup")
    print("   - POST /login") 
    print("   - GET  /me")
    print("   - GET  /protected-data")
    print("   - GET  /recycling/entries")
    print("   - POST /recycling/entries")
    print("   - GET  /recycling/types")
    print("   - GET  /test-firebase")
    print()
    
    try:
        # Start the Flask app
        subprocess.run([sys.executable, 'app.py'], check=True)
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
        return 0
    except FileNotFoundError:
        print("❌ Error: app.py not found in backend directory")
        return 1
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())