from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt, jwt_required

from models import Ticket, User, db


analytics_bp = Blueprint("analytics", __name__)


def require_admin():
    return get_jwt().get("role") == "admin"


@analytics_bp.get("/analytics/summary")
@jwt_required()
def summary():
    if not require_admin():
        return jsonify({"message": "Admin access required"}), 403

    statuses = ["Open", "Assigned", "In Progress", "Resolved", "Closed"]
    priorities = ["Low", "Medium", "High", "Critical"]
    recent_tickets = Ticket.query.order_by(Ticket.created_at.desc()).limit(5).all()

    return jsonify(
        {
            "total_tickets": Ticket.query.count(),
            "open_tickets": Ticket.query.filter_by(status="Open").count(),
            "resolved_tickets": Ticket.query.filter_by(status="Resolved").count(),
            "critical_tickets": Ticket.query.filter_by(priority="Critical").count(),
            "tickets_by_status": {
                status: Ticket.query.filter_by(status=status).count()
                for status in statuses
            },
            "tickets_by_priority": {
                priority: Ticket.query.filter_by(priority=priority).count()
                for priority in priorities
            },
            "recent_tickets": [
                {
                    "id": ticket.id,
                    "title": ticket.title,
                    "status": ticket.status,
                    "priority": ticket.priority,
                }
                for ticket in recent_tickets
            ],
        }
    )


@analytics_bp.get("/analytics/technicians")
@jwt_required()
def technicians():
    if not require_admin():
        return jsonify({"message": "Admin access required"}), 403

    technician_users = User.query.filter_by(role="technician").order_by(User.full_name.asc()).all()
    data = []

    for technician in technician_users:
        assigned_query = Ticket.query.filter_by(assigned_to=technician.id)
        resolved = assigned_query.filter_by(status="Resolved").count()
        total_assigned = assigned_query.count()
        data.append(
            {
                "id": technician.id,
                "full_name": technician.full_name,
                "total_assigned": total_assigned,
                "resolved": resolved,
                "pending": total_assigned - resolved,
            }
        )

    return jsonify(data)
