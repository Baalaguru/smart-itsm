from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt, get_jwt_identity, jwt_required

from models import Category, Comment, Ticket, User, db


tickets_bp = Blueprint("tickets", __name__)

VALID_STATUSES = {"Open", "Assigned", "In Progress", "Resolved", "Closed"}


def auto_assign(description, title):
    combined = f"{title} {description}".lower()
    categories = Category.query.all()

    for category in categories:
        keywords = category.keywords or ""
        for keyword in keywords.split(","):
            clean_keyword = keyword.strip().lower()
            if clean_keyword and clean_keyword in combined:
                return category.id

    general = Category.query.filter_by(name="General").first()
    return general.id if general else None


def calculate_priority(urgency, impact):
    urgency_map = {"Low": 1, "Medium": 2, "High": 3}
    impact_map = {"Individual": 1, "Department": 2, "Organization": 3}

    urgency_score = urgency_map.get(urgency, 1)
    impact_score = impact_map.get(impact, 1)
    score = urgency_score * impact_score

    if score >= 9:
        return "Critical"
    if score >= 6:
        return "High"
    if score >= 3:
        return "Medium"
    return "Low"


def serialize_ticket(ticket):
    return {
        "id": ticket.id,
        "title": ticket.title,
        "description": ticket.description,
        "priority": ticket.priority,
        "status": ticket.status,
        "urgency": ticket.urgency,
        "impact": ticket.impact,
        "created_at": ticket.created_at.isoformat() if ticket.created_at else None,
        "category_name": ticket.category.name if ticket.category else None,
        "creator_name": ticket.creator.full_name if ticket.creator else None,
        "assignee_name": ticket.assignee.full_name if ticket.assignee else None,
    }


def serialize_comment(comment):
    return {
        "id": comment.id,
        "body": comment.body,
        "created_at": comment.created_at.isoformat() if comment.created_at else None,
        "author_name": comment.author.full_name if comment.author else None,
    }


def can_view_ticket(user, ticket):
    return (
        user.role == "admin"
        or (user.role == "technician" and ticket.assigned_to == user.id)
        or (user.role == "user" and ticket.user_id == user.id)
    )


def current_user():
    user_id = get_jwt_identity()
    return db.session.get(User, int(user_id)) if user_id else None


@tickets_bp.post("/tickets")
@jwt_required()
def create_ticket():
    user = current_user()
    data = request.get_json() or {}
    title = data.get("title")
    description = data.get("description")
    urgency = data.get("urgency")
    impact = data.get("impact")

    if not title or not description or not urgency or not impact:
        return jsonify({"message": "title, description, urgency, and impact are required"}), 400

    category_id = auto_assign(description, title)
    priority = calculate_priority(urgency, impact)
    technician = User.query.filter_by(role="technician").first()

    if not technician:
        return jsonify({"message": "No technician available"}), 400

    ticket = Ticket(
        title=title,
        description=description,
        urgency=urgency,
        impact=impact,
        priority=priority,
        status="Assigned",
        user_id=user.id,
        assigned_to=technician.id,
        category_id=category_id,
    )
    db.session.add(ticket)
    db.session.commit()

    return jsonify(serialize_ticket(ticket)), 201


@tickets_bp.get("/tickets")
@jwt_required()
def list_tickets():
    user = current_user()
    get_jwt()
    query = Ticket.query

    if user.role == "user":
        query = query.filter(Ticket.user_id == user.id)
    elif user.role == "technician":
        query = query.filter(Ticket.assigned_to == user.id)
    elif user.role != "admin":
        return jsonify({"message": "Forbidden"}), 403

    status = request.args.get("status")
    if status:
        query = query.filter(Ticket.status == status)

    tickets = query.order_by(Ticket.created_at.desc()).all()
    return jsonify([serialize_ticket(ticket) for ticket in tickets])


@tickets_bp.get("/tickets/<int:ticket_id>")
@jwt_required()
def get_ticket(ticket_id):
    user = current_user()
    ticket = db.session.get(Ticket, ticket_id)

    if not ticket:
        return jsonify({"message": "Ticket not found"}), 404
    if not can_view_ticket(user, ticket):
        return jsonify({"message": "Forbidden"}), 403

    data = serialize_ticket(ticket)
    comments = Comment.query.filter_by(ticket_id=ticket.id).order_by(Comment.created_at.asc()).all()
    data["comments"] = [serialize_comment(comment) for comment in comments]
    return jsonify(data)


@tickets_bp.patch("/tickets/<int:ticket_id>/status")
@jwt_required()
def update_ticket_status(ticket_id):
    user = current_user()
    ticket = db.session.get(Ticket, ticket_id)
    data = request.get_json() or {}
    status = data.get("status")

    if not ticket:
        return jsonify({"message": "Ticket not found"}), 404
    if status not in VALID_STATUSES:
        return jsonify({"message": "Invalid status"}), 400
    if user.role != "admin" and not (user.role == "technician" and ticket.assigned_to == user.id):
        return jsonify({"message": "Forbidden"}), 403

    ticket.status = status
    db.session.commit()
    return jsonify(serialize_ticket(ticket))


@tickets_bp.post("/tickets/<int:ticket_id>/comments")
@jwt_required()
def add_comment(ticket_id):
    user = current_user()
    ticket = db.session.get(Ticket, ticket_id)
    data = request.get_json() or {}
    body = data.get("body")

    if not ticket:
        return jsonify({"message": "Ticket not found"}), 404
    if not can_view_ticket(user, ticket):
        return jsonify({"message": "Forbidden"}), 403
    if not body:
        return jsonify({"message": "body is required"}), 400

    comment = Comment(body=body, ticket_id=ticket.id, user_id=user.id)
    db.session.add(comment)
    db.session.commit()

    return jsonify(serialize_comment(comment)), 201
