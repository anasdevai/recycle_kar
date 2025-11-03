import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import firebase_admin
from firebase_admin import credentials, auth
import requests
import json

# Load environment variables
load_dotenv()

# Initialize Firebase Admin SDK using the service account JSON if present, otherwise fall back to Application Default
SERVICE_ACCOUNT_PATH = os.path.join(os.path.dirname(__file__), 'firebase.json')
try:
    if os.path.exists(SERVICE_ACCOUNT_PATH):
        cred = credentials.Certificate(SERVICE_ACCOUNT_PATH)
        firebase_admin.initialize_app(cred)
    else:
        cred = credentials.ApplicationDefault()
        firebase_admin.initialize_app(cred, {
            'projectId': os.getenv('FIREBASE_PROJECT_ID'),
        })
except Exception as e:
    # If initialization fails, print helpful message and re-raise so server operator can fix env
    print(f"Error initializing Firebase Admin SDK: {e}")
    print("Make sure you have a valid service account JSON at backend/firebase.json or set Application Default credentials.")
    raise
# ----------------------------------------

app = Flask(__name__)

# --- CORS Configuration ---
# Allow requests from your Next.js frontend (both ports)
frontend_urls = [
    os.getenv("FRONTEND_URL", "http://localhost:3000"),
    "http://localhost:3001",  # Next.js dev server often uses 3001
    "http://127.0.0.1:3001",
    "http://192.168.43.93:3001"  # Network URL
]
CORS(app, resources={r"/api/*": {"origins": frontend_urls}}, supports_credentials=True)
# ------------------------


# --- Auth Middleware (Decorator) ---
# This is a decorator to protect routes. It checks for a valid
# Firebase ID Token in the Authorization header.
def check_auth(f):
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"error": "Unauthorized", "message": "Missing or invalid Authorization header"}), 401
        
        id_token = auth_header.split('Bearer ')[1]
        
        try:
            # Verify the token against the Firebase Admin SDK
            decoded_token = auth.verify_id_token(id_token)
            # Add the user's info to the request context
            request.user = decoded_token
        except Exception as e:
            # auth.verify_id_token may raise multiple exception types; return 401 for verification failures
            return jsonify({"error": "Unauthorized", "message": str(e)}), 401

        return f(*args, **kwargs)
    
    # Renaming the function name to avoid conflicts
    decorated_function.__name__ = f.__name__
    return decorated_function
# ---------------------------------

@app.route("/")
def index():
    return "Flask Backend is running!"

@app.route("/api/firebase-config")
def get_firebase_config():
    """
    Endpoint to help with Firebase configuration.
    Returns the project configuration details.
    """
    try:
        # Get project ID from environment or Firebase Admin
        project_id = os.getenv('FIREBASE_PROJECT_ID', 'recyclekar')
        api_key = os.getenv('BACKEND_FIREBASE_API_KEY', '')
        
        # Check if API key is configured
        api_key_status = "configured" if api_key and not api_key.startswith('AIzaSyDummy') else "needs_configuration"
        
        config_info = {
            "project_id": project_id,
            "auth_domain": f"{project_id}.firebaseapp.com",
            "storage_bucket": f"{project_id}.appspot.com",
            "api_key_status": api_key_status,
            "instructions": {
                "step1": "Go to https://console.firebase.google.com/",
                "step2": f"Select your project: {project_id}",
                "step3": "Click the gear icon ⚙️ (Project Settings)",
                "step4": "Scroll down to 'Your apps' section",
                "step5": "Add a web app if you don't have one",
                "step6": "Copy the apiKey, messagingSenderId, and appId from the config"
            },
            "note": "You need to get the Web API Key from Firebase Console - it's different from the service account key",
            "direct_link": f"https://console.firebase.google.com/project/{project_id}/settings/general"
        }
        
        return jsonify(config_info)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/test-firebase")
def test_firebase_config():
    """
    Test endpoint to verify Firebase configuration is working
    """
    try:
        api_key = os.getenv('BACKEND_FIREBASE_API_KEY', '')
        
        if not api_key or api_key.startswith('AIzaSyDummy'):
            return jsonify({
                "status": "error",
                "message": "Firebase API key not configured",
                "action": "Please update BACKEND_FIREBASE_API_KEY in backend/.env"
            }), 400
        
        # Try to make a simple request to Firebase Auth REST API
        test_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={api_key}"
        test_payload = {
            "email": "test@example.com",
            "password": "testpassword",
            "returnSecureToken": True
        }
        
        # We expect this to fail with "EMAIL_EXISTS" or similar, which means the API key works
        response = requests.post(test_url, json=test_payload, timeout=5)
        
        if response.status_code == 400:
            error_data = response.json()
            if 'error' in error_data and 'message' in error_data['error']:
                error_message = error_data['error']['message']
                if 'INVALID_API_KEY' in error_message:
                    return jsonify({
                        "status": "error",
                        "message": "Invalid Firebase API key",
                        "action": "Please check your API key in Firebase Console"
                    }), 400
                else:
                    # Any other error means the API key is valid
                    return jsonify({
                        "status": "success",
                        "message": "Firebase API key is valid and working!",
                        "details": "Authentication endpoint is responding correctly"
                    }), 200
        
        return jsonify({
            "status": "success",
            "message": "Firebase configuration appears to be working",
            "details": f"API responded with status {response.status_code}"
        }), 200
        
    except requests.exceptions.Timeout:
        return jsonify({
            "status": "error",
            "message": "Firebase API request timed out",
            "action": "Check your internet connection"
        }), 500
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Error testing Firebase config: {str(e)}",
            "action": "Check your Firebase configuration"
        }), 500


def firebase_auth_rest(endpoint: str, payload: dict):
    """
    Helper to call Firebase Auth REST endpoints. Requires BACKEND_FIREBASE_API_KEY in env.
    Returns JSON on success or raises an exception on error.
    """
    api_key = os.getenv('BACKEND_FIREBASE_API_KEY') or os.getenv('NEXT_PUBLIC_FIREBASE_API_KEY')
    if not api_key:
        raise RuntimeError('BACKEND_FIREBASE_API_KEY environment variable must be set')

    url = f"https://identitytoolkit.googleapis.com/v1/{endpoint}?key={api_key}"
    headers = {'Content-Type': 'application/json'}
    resp = requests.post(url, headers=headers, json=payload, timeout=10)
    data = resp.json()
    if resp.status_code != 200:
        # propagate error message
        raise RuntimeError(data.get('error', {}).get('message', 'Unknown error from Firebase Auth'))
    return data

# --- Protected API Route ---
@app.route("/api/protected-data", methods=['GET'])
@check_auth  # Apply the auth decorator
def get_protected_data():
    # Because of @check_auth, this code only runs if the user is authenticated
    user_uid = request.user['uid']
    user_email = request.user.get('email', 'No email provided')

    return jsonify({
        "message": f"Hello, {user_email}! This is protected data from your Flask server.",
        "user_id": user_uid
    })


@app.route('/api/signup', methods=['POST'])
def api_signup():
    body = request.get_json() or {}
    email = body.get('email')
    password = body.get('password')
    full_name = body.get('fullName', '')
    
    if not email or not password:
        return jsonify({'error': 'email and password are required'}), 400
    
    if not full_name:
        return jsonify({'error': 'full name is required'}), 400

    try:
        # Use Firebase Auth REST API to create user and return ID token
        payload = {
            'email': email,
            'password': password,
            'returnSecureToken': True
        }
        data = firebase_auth_rest('accounts:signUp', payload)
        
        # Update user profile with display name using Firebase Admin SDK
        try:
            user_uid = data['localId']
            auth.update_user(user_uid, display_name=full_name)
            
            # Add full name to response data
            data['displayName'] = full_name
            data['fullName'] = full_name
            
        except Exception as profile_error:
            print(f"Warning: Could not update user profile: {profile_error}")
            # Continue anyway, user is created
        
        return jsonify({'ok': True, 'data': data}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@app.route('/api/login', methods=['POST'])
def api_login():
    body = request.get_json() or {}
    email = body.get('email')
    password = body.get('password')
    if not email or not password:
        return jsonify({'error': 'email and password are required'}), 400

    try:
        payload = {
            'email': email,
            'password': password,
            'returnSecureToken': True
        }
        data = firebase_auth_rest('accounts:signInWithPassword', payload)
        return jsonify({'ok': True, 'data': data}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@app.route('/api/me', methods=['GET'])
@check_auth
def api_me():
    # Requires Authorization: Bearer <idToken>
    user_info = request.user
    
    # Get additional user info from Firebase Admin SDK
    try:
        user_record = auth.get_user(user_info.get('uid'))
        full_name = user_record.display_name or ''
    except Exception as e:
        print(f"Warning: Could not fetch user profile: {e}")
        full_name = ''
    
    return jsonify({
        'ok': True, 
        'user': {
            'uid': user_info.get('uid'), 
            'email': user_info.get('email'),
            'fullName': full_name,
            'displayName': full_name
        }
    }), 200

# --- Recycling Management Endpoints ---

# In-memory storage for demo (in production, use a database)
recycling_entries = {}

@app.route('/api/recycling/entries', methods=['GET'])
@check_auth
def get_recycling_entries():
    """Get all recycling entries for the authenticated user"""
    user_uid = request.user['uid']
    user_entries = recycling_entries.get(user_uid, [])
    
    return jsonify({
        'ok': True,
        'entries': user_entries
    }), 200

@app.route('/api/recycling/entries', methods=['POST'])
@check_auth
def add_recycling_entry():
    """Add a new recycling entry for the authenticated user"""
    user_uid = request.user['uid']
    body = request.get_json() or {}
    
    # Validate required fields
    required_fields = ['type', 'weight', 'location']
    for field in required_fields:
        if not body.get(field):
            return jsonify({'error': f'{field} is required'}), 400
    
    # Recycling rates (per kg)
    recycling_rates = {
        'plastic': 2.5,
        'paper': 1.8,
        'metal': 3.2,
        'glass': 2.0,
        'electronics': 5.0
    }
    
    recycling_type = body.get('type')
    if recycling_type not in recycling_rates:
        return jsonify({'error': 'Invalid recycling type'}), 400
    
    try:
        weight = float(body.get('weight'))
        if weight <= 0:
            return jsonify({'error': 'Weight must be positive'}), 400
    except (ValueError, TypeError):
        return jsonify({'error': 'Invalid weight value'}), 400
    
    # Calculate earnings
    rate = recycling_rates[recycling_type]
    earnings = weight * rate
    
    # Create entry
    entry = {
        'id': f"{user_uid}_{len(recycling_entries.get(user_uid, []))}_{''.join(str(ord(c)) for c in str(hash(body))[-6:])}",
        'type': recycling_type,
        'weight': weight,
        'location': body.get('location'),
        'date': body.get('date', '2024-11-03'),  # Use current date in production
        'earnings': round(earnings, 2),
        'status': 'pending',
        'created_at': '2024-11-03T10:00:00Z'  # Use current timestamp in production
    }
    
    # Store entry
    if user_uid not in recycling_entries:
        recycling_entries[user_uid] = []
    
    recycling_entries[user_uid].insert(0, entry)  # Add to beginning
    
    return jsonify({
        'ok': True,
        'entry': entry
    }), 201

@app.route('/api/recycling/entries/<entry_id>', methods=['PUT'])
@check_auth
def update_recycling_entry(entry_id):
    """Update a recycling entry"""
    user_uid = request.user['uid']
    user_entries = recycling_entries.get(user_uid, [])
    
    # Find entry
    entry_index = None
    for i, entry in enumerate(user_entries):
        if entry['id'] == entry_id:
            entry_index = i
            break
    
    if entry_index is None:
        return jsonify({'error': 'Entry not found'}), 404
    
    body = request.get_json() or {}
    entry = user_entries[entry_index]
    
    # Update allowed fields
    if 'status' in body and body['status'] in ['pending', 'processed', 'paid']:
        entry['status'] = body['status']
    
    if 'location' in body:
        entry['location'] = body['location']
    
    return jsonify({
        'ok': True,
        'entry': entry
    }), 200

@app.route('/api/recycling/entries/<entry_id>', methods=['DELETE'])
@check_auth
def delete_recycling_entry(entry_id):
    """Delete a recycling entry"""
    user_uid = request.user['uid']
    user_entries = recycling_entries.get(user_uid, [])
    
    # Find and remove entry
    for i, entry in enumerate(user_entries):
        if entry['id'] == entry_id:
            deleted_entry = user_entries.pop(i)
            return jsonify({
                'ok': True,
                'message': 'Entry deleted successfully'
            }), 200
    
    return jsonify({'error': 'Entry not found'}), 404

@app.route('/api/recycling/stats', methods=['GET'])
@check_auth
def get_recycling_stats():
    """Get recycling statistics for the authenticated user"""
    user_uid = request.user['uid']
    user_entries = recycling_entries.get(user_uid, [])
    
    # Calculate stats
    total_weight = sum(entry['weight'] for entry in user_entries)
    total_earnings = sum(entry['earnings'] for entry in user_entries)
    
    # Monthly stats (simplified - assumes current month)
    monthly_entries = user_entries  # In production, filter by current month
    monthly_weight = sum(entry['weight'] for entry in monthly_entries)
    monthly_earnings = sum(entry['earnings'] for entry in monthly_entries)
    
    # Stats by type
    type_stats = {}
    for entry in user_entries:
        entry_type = entry['type']
        if entry_type not in type_stats:
            type_stats[entry_type] = {'weight': 0, 'earnings': 0, 'count': 0}
        
        type_stats[entry_type]['weight'] += entry['weight']
        type_stats[entry_type]['earnings'] += entry['earnings']
        type_stats[entry_type]['count'] += 1
    
    return jsonify({
        'ok': True,
        'stats': {
            'total_weight': round(total_weight, 2),
            'total_earnings': round(total_earnings, 2),
            'monthly_weight': round(monthly_weight, 2),
            'monthly_earnings': round(monthly_earnings, 2),
            'total_entries': len(user_entries),
            'by_type': type_stats
        }
    }), 200

@app.route('/api/recycling/types', methods=['GET'])
def get_recycling_types():
    """Get available recycling types and their rates"""
    recycling_types = [
        {'id': 'plastic', 'name': 'Plastic Bottles', 'rate': 2.5, 'icon': '🍶', 'color': 'blue'},
        {'id': 'paper', 'name': 'Paper/Cardboard', 'rate': 1.8, 'icon': '📄', 'color': 'yellow'},
        {'id': 'metal', 'name': 'Metal Cans', 'rate': 3.2, 'icon': '🥫', 'color': 'gray'},
        {'id': 'glass', 'name': 'Glass Bottles', 'rate': 2.0, 'icon': '🍾', 'color': 'green'},
        {'id': 'electronics', 'name': 'Electronics', 'rate': 5.0, 'icon': '📱', 'color': 'purple'},
    ]
    
    return jsonify({
        'ok': True,
        'types': recycling_types
    }), 200

# ---------------------------

if __name__ == "__main__":
    # Make sure to set FLASK_DEBUG=1 in your environment for development
    app.run(port=5000, debug=True)
