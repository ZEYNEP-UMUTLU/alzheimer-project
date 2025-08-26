from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)

    # Profil bilgileri
    age = db.Column(db.Integer, nullable=True)
    maiden_name = db.Column(db.String(120), nullable=True)
    spouse_name = db.Column(db.String(120), nullable=True)
    spouse_age = db.Column(db.Integer, nullable=True)
    city = db.Column(db.String(120), nullable=True)
    children_count = db.Column(db.Integer, nullable=True, default=0)
    children_names = db.Column(db.String(500), nullable=True)
    grandchildren_count = db.Column(db.Integer, nullable=True, default=0)
    grandchildren_names = db.Column(db.String(500), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Son test sonucu
    last_score = db.Column(db.Float, nullable=True)
    last_score_date = db.Column(db.DateTime, nullable=True)

    def children_list(self):
        if not self.children_names:
            return []
        return [n.strip() for n in self.children_names.split(",") if n.strip()]

    def grandchildren_list(self):
        if not self.grandchildren_names:
            return []
        return [n.strip() for n in self.grandchildren_names.split(",") if n.strip()]
