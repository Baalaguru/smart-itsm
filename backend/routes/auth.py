from flask import Blueprint, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    get_jwt,
    get_jwt_identity,
    jwt_required,
)
from werkzeug.security import check_password_hash, generate_password_hash

from models import User, db


auth_bp = Blueprint("auth", __name__)


def user_response(user):
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "department": user.department,
    }


def user_to_dict(user):
    return user_response(user)


def admin_required():
    return get_jwt().get("role") == "admin"


def user_admin_response(user):
    data = user_response(user)
    data["created_at"] = user.created_at.isoformat() if user.created_at else None
    return data


@auth_bp.post("/auth/register")
def register():
    data = request.get_json() or {}
    full_name = data.get("full_name")
    email = data.get("email")
    password = data.get("password")

    if not full_name or not email or not password:
        return jsonify({"message": "full_name, email, and password are required"}), 400

    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({"message": "Email already taken"}), 409

    user = User(
        full_name=full_name,
        email=email,
        password_hash=generate_password_hash(password),
        role=data.get("role", "user"),
        department=data.get("department"),
    )
    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User created", "user_id": user.id}), 201


@auth_bp.post("/auth/login")
def login():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"message": "Invalid email or password"}), 401

    token = create_access_token(
        identity=str(user.id),
        additional_claims={"role": user.role, "name": user.full_name},
    )

    return jsonify({"token": token, "user": user_response(user)})


@auth_bp.get("/auth/me")
@jwt_required()
def me():
    user_id = get_jwt_identity()
    get_jwt()
    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"message": "User not found"}), 404

    return jsonify(user_response(user))


@auth_bp.get("/auth/users")
@jwt_required()
def list_users():
    if not admin_required():
        return jsonify({"message": "Admin access required"}), 403

    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify([user_admin_response(user) for user in users])


@auth_bp.patch("/auth/users/<int:user_id>")
@jwt_required()
def update_user(user_id):
    if not admin_required():
        return jsonify({"message": "Admin access required"}), 403

    user = db.session.get(User, user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404

    data = request.get_json() or {}
    if "full_name" in data:
        user.full_name = data["full_name"]
    if "department" in data:
        user.department = data["department"]
    if "role" in data:
        user.role = data["role"]

    db.session.commit()
    return jsonify(user_admin_response(user))


@auth_bp.delete("/auth/users/<int:user_id>")
@jwt_required()
def delete_user(user_id):
    if not admin_required():
        return jsonify({"message": "Admin access required"}), 403

    current_user_id = int(get_jwt_identity())
    if user_id == current_user_id:
        return jsonify({"message": "You cannot delete yourself"}), 400

    user = db.session.get(User, user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404

    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "User deleted"})
