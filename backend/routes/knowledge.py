from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt, jwt_required
from sqlalchemy import or_

from models import KBArticle, db


knowledge_bp = Blueprint("knowledge", __name__)


def article_summary(article):
    return {
        "id": article.id,
        "title": article.title,
        "tags": article.tags,
        "created_at": article.created_at.isoformat() if article.created_at else None,
    }


def article_detail(article):
    return {
        "id": article.id,
        "title": article.title,
        "content": article.content,
        "tags": article.tags,
        "created_at": article.created_at.isoformat() if article.created_at else None,
    }


@knowledge_bp.get("/knowledge")
def list_articles():
    query_text = request.args.get("q")
    query = KBArticle.query

    if query_text:
        like = f"%{query_text}%"
        query = query.filter(
            or_(
                KBArticle.title.like(like),
                KBArticle.tags.like(like),
                KBArticle.content.like(like),
            )
        )

    articles = query.order_by(KBArticle.created_at.desc()).all()
    return jsonify([article_summary(article) for article in articles])


@knowledge_bp.get("/knowledge/<int:article_id>")
def get_article(article_id):
    article = db.session.get(KBArticle, article_id)
    if not article:
        return jsonify({"message": "Article not found"}), 404

    return jsonify(article_detail(article))


@knowledge_bp.post("/knowledge")
@jwt_required()
def create_article():
    if get_jwt().get("role") != "admin":
        return jsonify({"message": "Admin access required"}), 403

    data = request.get_json() or {}
    title = data.get("title")
    content = data.get("content")
    tags = data.get("tags")

    if not title or not content:
        return jsonify({"message": "title and content are required"}), 400

    article = KBArticle(title=title, content=content, tags=tags)
    db.session.add(article)
    db.session.commit()

    return jsonify(article_detail(article)), 201
