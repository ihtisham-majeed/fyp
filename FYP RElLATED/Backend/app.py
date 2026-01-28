from flask import Flask
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from database import db
from auth import auth

app = Flask(__name__)
CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = \
"postgresql://postgres:0342@localhost:5432/authdb"

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["JWT_SECRET_KEY"] = "super-secret-key"

db.init_app(app)
jwt = JWTManager(app)

app.register_blueprint(auth, url_prefix="/api/auth")

# ✅ ADD THIS ROUTE
@app.route("/test-db")
def test_db():
    return {"status": "Database connected successfully"}

if __name__ == "__main__":
    app.run(debug=True)
