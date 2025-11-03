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
# Allow requests only from your Next.js frontend
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
CORS(app, resources={r"/api/*": {"origins": frontend_url}})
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
    if not email or not password:
        return jsonify({'error': 'email and password are required'}), 400

    try:
        # Use Firebase Auth REST API to create user and return ID token
        payload = {
            'email': email,
            'password': password,
            'returnSecureToken': True
        }
        data = firebase_auth_rest('accounts:signUp', payload)
        # data contains idToken, refreshToken, localId, email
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
    # return minimal user info
    return jsonify({'ok': True, 'user': {'uid': user_info.get('uid'), 'email': user_info.get('email')}}), 200
# ---------------------------

if __name__ == "__main__":
    # Make sure to set FLASK_DEBUG=1 in your environment for development
    app.run(port=5000, debug=True)
