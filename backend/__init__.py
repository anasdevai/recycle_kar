
import firebase_admin
from firebase_admin import credentials, auth, db
from flask import Flask
from config import Config

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred, {
        'databaseURL': app.config['FIREBASE_DATABASE_URL']
    })

    from app.routes import main
    app.register_blueprint(main)

    return app
