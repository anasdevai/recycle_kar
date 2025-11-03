import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import firebase_admin
from firebase_admin import credentials, auth
import requests
import json
from functools import wraps

# Load environment variables
load_dotenv()

app = Flask(__name__)

# --- CORS Configuration ---
frontend_urls = [
    os.getenv("FRONTEND_URL", "http://localhost:3000"),
    "http://localhost:3000",
    "http://localhost:3001", 
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://192.168.0.104:3000",
    "http://192.168.0.104:3001"
]
CORS(app, resources={r"/*": {"origins": frontend_urls}}, supports_credentials=True)

# Initialize Firebase Admin SDK
SERVICE_ACCOUNT_PATH = os.path.join(os.path.dirname(__file__), 'serviceAccountKey.json')
try:
    if os.path.exists(SERVICE_ACCOUNT_PATH):
        cred = credentials.Certificate(SERVICE_ACCOUNT_PATH)
        firebase_admin.initialize_app(cred)
        print("✅ Firebase initialized with service account")
    else:
        print("❌ Service account file not found at:", SERVICE_ACCOUNT_PATH)
        raise FileNotFoundError("Service account file not found")
except Exception as e:
    print(f"Error initializing Firebase Admin SDK: {e}")
    raise

# --- Auth Middleware ---
def token_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"success": False, "error": "Missing or invalid Authorization header"}), 401
        
        id_token = auth_header.split('Bearer ')[1]
        
        try:
            decoded_token = auth.verify_id_token(id_token)
            request.user = decoded_token
        except Exception as e:
            return jsonify({"success": False, "error": str(e)}), 401

        return f(*args, **kwargs)
    
    decorated_function.__name__ = f.__name__
    return decorated_function

def role_required(required_role):
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            user_uid = request.user.get('uid')
            try:
                user_record = auth.get_user(user_uid)
                user_role = user_record.custom_claims.get('role', 'user') if user_record.custom_claims else 'user'
                
                if user_role != required_role and required_role != 'user':
                    return jsonify({"success": False, "error": "Insufficient permissions"}), 403
                    
                request.user_role = user_role
            except Exception as e:
                return jsonify({"success": False, "error": "Could not verify user role"}), 403

            return f(*args, **kwargs)
        
        decorated_function.__name__ = f.__name__
        return decorated_function
    return decorator

# --- Helper Functions ---
def firebase_auth_rest(endpoint: str, payload: dict):
    """Helper to call Firebase Auth REST endpoints"""
    api_key = os.getenv('BACKEND_FIREBASE_API_KEY')
    if not api_key or api_key.startswith('AIzaSyDummy'):
        raise RuntimeError('BACKEND_FIREBASE_API_KEY environment variable must be set with a valid API key')

    url = f"https://identitytoolkit.googleapis.com/v1/{endpoint}?key={api_key}"
    headers = {'Content-Type': 'application/json'}
    resp = requests.post(url, headers=headers, json=payload, timeout=10)
    data = resp.json()
    if resp.status_code != 200:
        error_message = data.get('error', {}).get('message', 'Unknown error from Firebase Auth')
        raise RuntimeError(error_message)
    return data

# --- Routes ---
@app.route("/")
def index():
    return jsonify({"message": "RecycleKar Backend API is running!", "status": "healthy"})

@app.route("/signup", methods=['POST'])
def signup():
    try:
        body = request.get_json() or {}
        email = body.get('email')
        password = body.get('password')
        full_name = body.get('fullName', '')
        role = body.get('role', 'user')  # Default role is 'user'
        
        if not email or not password:
            return jsonify({'success': False, 'error': 'Email and password are required'}), 400
        
        if not full_name:
            return jsonify({'success': False, 'error': 'Full name is required'}), 400

        # Create user with Firebase Auth REST API
        payload = {
            'email': email,
            'password': password,
            'returnSecureToken': True
        }
        data = firebase_auth_rest('accounts:signUp', payload)
        
        # Update user profile with display name and role using Firebase Admin SDK
        try:
            user_uid = data['localId']
            auth.update_user(user_uid, display_name=full_name)
            auth.set_custom_user_claims(user_uid, {'role': role})
            
            data['displayName'] = full_name
            data['fullName'] = full_name
            data['role'] = role
        except Exception as profile_error:
            print(f"Warning: Could not update user profile: {profile_error}")
        
        return jsonify({
            'success': True,
            'message': 'User created successfully',
            'data': {
                'idToken': data['idToken'],
                'refreshToken': data['refreshToken'],
                'localId': data['localId'],
                'email': data['email'],
                'displayName': full_name,
                'fullName': full_name,
                'role': role
            }
        }), 201
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route("/login", methods=['POST'])
def login():
    try:
        body = request.get_json() or {}
        email = body.get('email')
        password = body.get('password')
        
        if not email or not password:
            return jsonify({'success': False, 'error': 'Email and password are required'}), 400

        payload = {
            'email': email,
            'password': password,
            'returnSecureToken': True
        }
        data = firebase_auth_rest('accounts:signInWithPassword', payload)
        
        # Get user profile info and role
        try:
            user_record = auth.get_user(data['localId'])
            full_name = user_record.display_name or ''
            user_role = user_record.custom_claims.get('role', 'user') if user_record.custom_claims else 'user'
            
            data['displayName'] = full_name
            data['fullName'] = full_name
            data['role'] = user_role
        except Exception as e:
            print(f"Warning: Could not fetch user profile: {e}")
            data['displayName'] = ''
            data['fullName'] = ''
            data['role'] = 'user'
        
        return jsonify({
            'success': True,
            'message': 'Login successful',
            'data': {
                'idToken': data['idToken'],
                'refreshToken': data['refreshToken'],
                'localId': data['localId'],
                'email': data['email'],
                'displayName': data.get('displayName', ''),
                'fullName': data.get('fullName', ''),
                'role': data.get('role', 'user')
            }
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route("/me", methods=['GET'])
@token_required
def me():
    try:
        user_info = request.user
        
        # Get additional user info from Firebase Admin SDK
        try:
            user_record = auth.get_user(user_info.get('uid'))
            full_name = user_record.display_name or ''
            user_role = user_record.custom_claims.get('role', 'user') if user_record.custom_claims else 'user'
        except Exception as e:
            print(f"Warning: Could not fetch user profile: {e}")
            full_name = ''
            user_role = 'user'
        
        return jsonify({
            'success': True,
            'user': {
                'uid': user_info.get('uid'),
                'email': user_info.get('email'),
                'fullName': full_name,
                'displayName': full_name,
                'role': user_role
            }
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route("/protected-data", methods=['GET'])
@token_required
def get_protected_data():
    try:
        user_uid = request.user['uid']
        user_email = request.user.get('email', 'No email provided')

        return jsonify({
            "success": True,
            "message": f"Hello, {user_email}! This is protected data from your Flask server.",
            "user_id": user_uid
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# Admin route
@app.route("/admin", methods=['GET'])
@token_required
@role_required('admin')
def admin_route():
    try:
        user_email = request.user.get('email', 'Admin')
        return jsonify({
            'success': True,
            'message': f'Welcome admin {user_email}!',
            'role': request.user_role
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# User route
@app.route("/user", methods=['GET'])
@token_required
@role_required('user')
def user_route():
    try:
        user_email = request.user.get('email', 'User')
        return jsonify({
            'success': True,
            'message': f'Welcome user {user_email}!',
            'role': request.user_role
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# --- Recycling Management Endpoints ---
recycling_entries = {}

@app.route('/recycling/entries', methods=['GET'])
@token_required
def get_recycling_entries():
    try:
        user_uid = request.user['uid']
        user_entries = recycling_entries.get(user_uid, [])
        
        return jsonify({
            'success': True,
            'entries': user_entries
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/recycling/entries', methods=['POST'])
@token_required
def add_recycling_entry():
    try:
        user_uid = request.user['uid']
        body = request.get_json() or {}
        
        # Validate required fields
        required_fields = ['type', 'weight', 'location']
        for field in required_fields:
            if not body.get(field):
                return jsonify({'success': False, 'error': f'{field} is required'}), 400
        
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
            return jsonify({'success': False, 'error': 'Invalid recycling type'}), 400
        
        try:
            weight = float(body.get('weight'))
            if weight <= 0:
                return jsonify({'success': False, 'error': 'Weight must be positive'}), 400
        except (ValueError, TypeError):
            return jsonify({'success': False, 'error': 'Invalid weight value'}), 400
        
        # Calculate earnings
        rate = recycling_rates[recycling_type]
        earnings = weight * rate
        
        # Create entry
        import time
        entry = {
            'id': f"{user_uid}_{int(time.time())}_{len(recycling_entries.get(user_uid, []))}",
            'type': recycling_type,
            'weight': weight,
            'location': body.get('location'),
            'date': body.get('date', time.strftime('%Y-%m-%d')),
            'earnings': round(earnings, 2),
            'status': 'pending',
            'created_at': time.strftime('%Y-%m-%dT%H:%M:%SZ')
        }
        
        # Store entry
        if user_uid not in recycling_entries:
            recycling_entries[user_uid] = []
        
        recycling_entries[user_uid].insert(0, entry)
        
        return jsonify({
            'success': True,
            'entry': entry
        }), 201
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/recycling/types', methods=['GET'])
def get_recycling_types():
    recycling_types = [
        {'id': 'plastic', 'name': 'Plastic Bottles', 'rate': 2.5, 'icon': '🍶', 'color': 'blue'},
        {'id': 'paper', 'name': 'Paper/Cardboard', 'rate': 1.8, 'icon': '📄', 'color': 'yellow'},
        {'id': 'metal', 'name': 'Metal Cans', 'rate': 3.2, 'icon': '🥫', 'color': 'gray'},
        {'id': 'glass', 'name': 'Glass Bottles', 'rate': 2.0, 'icon': '🍾', 'color': 'green'},
        {'id': 'electronics', 'name': 'Electronics', 'rate': 5.0, 'icon': '📱', 'color': 'purple'},
    ]
    
    return jsonify({
        'success': True,
        'types': recycling_types
    }), 200

@app.route("/test-firebase", methods=['GET'])
def test_firebase_config():
    try:
        api_key = os.getenv('BACKEND_FIREBASE_API_KEY', '')
        
        if not api_key or api_key.startswith('AIzaSyDummy'):
            return jsonify({
                "status": "error",
                "message": "Firebase API key not configured",
                "action": "Please update BACKEND_FIREBASE_API_KEY in backend/.env"
            }), 400
        
        # Test Firebase Auth REST API
        test_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={api_key}"
        test_payload = {
            "email": "test@example.com",
            "password": "testpassword",
            "returnSecureToken": True
        }
        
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
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Error testing Firebase config: {str(e)}",
            "action": "Check your Firebase configuration"
        }), 500

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=True, host="0.0.0.0", port=port)