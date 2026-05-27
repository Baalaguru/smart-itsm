from datetime import datetime

from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash


db = SQLAlchemy()


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    full_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), default="user")
    department = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Category(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)
    keywords = db.Column(db.String(300))


class Ticket(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=False)
    priority = db.Column(db.String(20), default="Medium")
    status = db.Column(db.String(30), default="Open")
    urgency = db.Column(db.String(20))
    impact = db.Column(db.String(20))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"))
    assigned_to = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=True)
    category_id = db.Column(db.Integer, db.ForeignKey("category.id"), nullable=True)

    creator = db.relationship("User", foreign_keys=[user_id])
    assignee = db.relationship("User", foreign_keys=[assigned_to])
    category = db.relationship("Category")


class Comment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    body = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    ticket_id = db.Column(db.Integer, db.ForeignKey("ticket.id"))
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"))

    author = db.relationship("User")


class KBArticle(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    content = db.Column(db.Text, nullable=False)
    tags = db.Column(db.String(300))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


def seed_db(app, db):
    with app.app_context():
        db.create_all()

        category_data = [
            ("Hardware", "printer,monitor,keyboard,laptop,mouse,screen"),
            ("Software", "crash,error,install,update,virus,slow"),
            ("Network", "wifi,internet,vpn,router,connection,slow network"),
            ("General", "other"),
        ]

        categories = {}
        for name, keywords in category_data:
            category = Category.query.filter_by(name=name).first()
            if not category:
                category = Category(name=name, keywords=keywords)
                db.session.add(category)
            else:
                category.keywords = keywords
            categories[name] = category

        admin = User.query.filter_by(email="admin@itsm.com").first()
        if not admin:
            admin = User(
                full_name="ITSM Admin",
                email="admin@itsm.com",
                password_hash=generate_password_hash("admin123"),
                role="admin",
                department="IT Administration",
            )
            db.session.add(admin)

        for index, (category_name, _) in enumerate(category_data, start=1):
            email = f"tech{index}@itsm.com"
            technician = User.query.filter_by(email=email).first()
            if not technician:
                technician = User(
                    full_name=f"{category_name} Technician",
                    email=email,
                    password_hash=generate_password_hash("tech123"),
                    role="technician",
                    department=category_name,
                )
                db.session.add(technician)

        articles = [
            {
                "title": "Troubleshooting a Slow Laptop",
                "content": (
                    "Restart the laptop, close unused startup applications, check available "
                    "disk space, install pending operating system updates, and run an approved "
                    "malware scan before escalating to hardware diagnostics."
                ),
                "tags": "hardware,laptop,performance,slow",
            },
            {
                "title": "VPN Connection Checklist",
                "content": (
                    "Confirm internet connectivity, verify MFA enrollment, restart the VPN "
                    "client, check whether the user password has expired, and capture the exact "
                    "error message before assigning the ticket to Network support."
                ),
                "tags": "network,vpn,internet,connection",
            },
            {
                "title": "Safe Software Installation",
                "content": (
                    "Install software only from approved company sources, confirm license "
                    "availability, restart after installation, and report repeated installer "
                    "errors with screenshots and application version details."
                ),
                "tags": "software,install,update,error",
            },
        ]

        for article_data in articles:
            article = KBArticle.query.filter_by(title=article_data["title"]).first()
            if not article:
                db.session.add(KBArticle(**article_data))

        db.session.commit()
