#!/usr/bin/env python3
"""
Test Firebase API directly to see what's happening
"""

import requests
import json

def test_firebase_signup():
    api_key = "AIzaSyA-pdaNVu9z3AQXTbLHxcF-mYZXJIDolJM"
    
    url = f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={api_key}"
    
    payload = {
        'email': 'test@example.com',
        'password': 'testpass123',
        'returnSecureToken': True
    }
    
    headers = {'Content-Type': 'application/json'}
    
    try:
        response = requests.post(url, headers=headers, json=payload, timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            print("✅ Firebase API is working!")
        else:
            print("❌ Firebase API error")
            data = response.json()
            if 'error' in data:
                error_message = data['error'].get('message', 'Unknown error')
                print(f"Error: {error_message}")
                
                if 'CONFIGURATION_NOT_FOUND' in error_message:
                    print("\n🔧 Solution: You need to enable Email/Password authentication in Firebase Console")
                    print("1. Go to: https://console.firebase.google.com/project/recyclekar-ebde9/authentication/providers")
                    print("2. Click on 'Email/Password'")
                    print("3. Enable it and save")
                
    except Exception as e:
        print(f"❌ Network error: {e}")

if __name__ == "__main__":
    test_firebase_signup()