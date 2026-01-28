from flask import Blueprint, request, jsonify
from database import db
from models import User, Session
from flask_bcrypt import Bcrypt
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from werkzeug.utils import secure_filename
import os

auth = Blueprint('auth', __name__)
bcrypt = Bcrypt()

# Upload folder for profile images
UPLOAD_FOLDER = "uploads/"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif"}

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

# ----------------- SIGNUP -----------------
@auth.route('/signup', methods=['POST'])
def signup():
    data = request.json
    hashed_pw = bcrypt.generate_password_hash(data['password']).decode('utf-8')

    user = User(    
        username=data['username'],
        email=data['email'],
        password_hash=hashed_pw
    )
    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User registered successfully"}), 201

# ----------------- LOGIN -----------------
@auth.route('/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()

    if not user or not bcrypt.check_password_hash(user.password_hash, data['password']):
        return jsonify({"error": "Invalid credentials"}), 401

    expires = timedelta(hours=1)
    token = create_access_token(identity=str(user.id), expires_delta=expires)

    session = Session(
        user_id=user.id,
        jwt_token=token,
        expires_at=datetime.utcnow() + expires
    )

    db.session.add(session)
    db.session.commit()

    return jsonify({"token": token}), 200

# ----------------- GET PROFILE -----------------
@auth.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "username": user.username,
        "email": user.email,
        "phone": user.phone,
        "dob": str(user.dob) if user.dob else None,
        "profile_image": user.profile_image
    }), 200

# ----------------- UPDATE PROFILE -----------------
@auth.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.get_json()
    user.username = data.get("username", user.username)
    user.email = data.get("email", user.email)
    user.phone = data.get("phone", user.phone)
    user.dob = data.get("dob", user.dob)

    db.session.commit()
    return jsonify({"message": "Profile updated successfully"}), 200

# ----------------- UPDATE PASSWORD -----------------
@auth.route('/profile/password', methods=['PUT'])
@jwt_required()
def update_password():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.get_json()
    old_pw = data.get("old_password")
    new_pw = data.get("new_password")

    if not bcrypt.check_password_hash(user.password_hash, old_pw):
        return jsonify({"error": "Old password is incorrect"}), 400

    user.password_hash = bcrypt.generate_password_hash(new_pw).decode("utf-8")
    db.session.commit()
    return jsonify({"message": "Password updated successfully"}), 200

# ----------------- UPLOAD PROFILE IMAGE -----------------
@auth.route('/profile/image', methods=['POST'])
@jwt_required()
def upload_image():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]
    if file.filename == "" or not allowed_file(file.filename):
        return jsonify({"error": "Invalid file"}), 400

    filename = secure_filename(file.filename)
    file_path = os.path.join(UPLOAD_FOLDER, filename)
    file.save(file_path)

    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    user.profile_image = filename
    db.session.commit()

    return jsonify({"message": "Image uploaded", "profile_image": filename}), 200
