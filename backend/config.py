import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'your-secret-key'
    FIREBASE_DATABASE_URL = os.environ.get('FIREBASE_DATABASE_URL') or 'https://recycle-kar-default-rtdb.firebaseio.com/'
