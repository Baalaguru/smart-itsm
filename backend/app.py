from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_sqlalchemy import SQLAlchemy

from config import Config
from models import db, seed_db
from routes.analytics import analytics_bp
from routes.auth import auth_bp
from routes.knowledge import knowledge_bp
from routes.tickets import tickets_bp


app = Flask(__name__)
app.config.from_object(Config)

db.init_app(app)
jwt = JWTManager(app)
CORS(app, origins="*")

app.register_blueprint(auth_bp, url_prefix="/api")
app.register_blueprint(tickets_bp, url_prefix="/api")
app.register_blueprint(knowledge_bp, url_prefix="/api")
app.register_blueprint(analytics_bp, url_prefix="/api")


@app.cli.command("init-db")
def init_db():
    db.create_all()
    seed_db(app, db)
    print("Database initialized")


if __name__ == "__main__":
    app.run(debug=True, port=5000)
