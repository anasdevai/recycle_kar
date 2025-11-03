
from flask import Blueprint, request, jsonify
from firebase_admin import auth
from app.models import User
from app.utils import token_required, role_required

main = Blueprint('main', __name__)

@main.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'user')  # Default role is 'user'

    if not email or not password:
        return jsonify({'message': 'Email and password are required!'}), 400

    try:
        user = User.create_user(email, password, role)
        return jsonify({'message': 'User created successfully!', 'user': {'uid': user.uid, 'email': user.email, 'role': user.role}}), 201
    except Exception as e:
        return jsonify({'message': str(e)}), 400

@main.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'message': 'Email and password are required!'}), 400

    try:
        user = auth.get_user_by_email(email)
        # This is a simplified login. For a real app, you'd verify the password.
        # Firebase Admin SDK doesn't directly verify passwords.
        # You would typically do this on the client-side with Firebase Authentication.
        id_token = auth.create_custom_token(user.uid)
        return jsonify({'token': id_token.decode('utf-8')})
    except auth.UserNotFoundError:
        return jsonify({'message': 'Invalid credentials!'}), 401
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@main.route('/admin')
@token_required
@role_required('admin')
def admin_route(current_user):
    return jsonify({'message': f'Welcome admin {current_user.email}!'})

@main.route('/user')
@token_required
@role_required('user')
def user_route(current_user):
    return jsonify({'message': f'Welcome user {current_user.email}!'})
