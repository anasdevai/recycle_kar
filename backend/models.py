
from firebase_admin import auth

class User:
    def __init__(self, uid, email, role):
        self.uid = uid
        self.email = email
        self.role = role

    @staticmethod
    def create_user(email, password, role):
        user = auth.create_user(email=email, password=password)
        auth.set_custom_user_claims(user.uid, {'role': role})
        return User(user.uid, user.email, role)

    @staticmethod
    def get_user_by_email(email):
        try:
            user = auth.get_user_by_email(email)
            claims = user.custom_claims or {}
            return User(user.uid, user.email, claims.get('role'))
        except auth.UserNotFoundError:
            return None
