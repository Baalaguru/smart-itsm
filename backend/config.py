from datetime import timedelta


class Config:
    SECRET_KEY = "dev-secret-change-in-prod"
    SQLALCHEMY_DATABASE_URI = "sqlite:///itsm.db"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = "jwt-secret-change-in-prod"
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=8)
