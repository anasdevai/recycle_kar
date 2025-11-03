
from functools import wraps
from flask import request, jsonify
from firebase_admin import auth

def token_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = None
        if 'x-access-token' in request.headers:
            token = request.headers['x-access-token']
        
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            decoded_token = auth.verify_id_token(token)
            uid = decoded_token['uid']
            current_user = auth.get_user(uid)
        except Exception as e:
            return jsonify({'message': 'Token is invalid!'}), 401
        
        return f(current_user, *args, **kwargs)
    return decorated_function

def role_required(role):
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            current_user = kwargs.get('current_user')
            if not current_user or not hasattr(current_user, 'custom_claims') or current_user.custom_claims.get('role') != role:
                return jsonify({'message': 'Cannot perform that action!'}), 403
            return f(*args, **kwargs)
        return decorated_function
    return decorator
