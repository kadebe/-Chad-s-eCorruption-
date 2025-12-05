# check_users.py
from sqlalchemy.orm import Session
from database import engine, get_db
from models import User

# Create a session
db = next(get_db())

try:
    # Query all users
    users = db.query(User).all()
    if users:
        print("Users in the database:")
        for user in users:
            print(f"ID: {user.id}, Email: {user.email}, password: {user.password}, Role: {user.role}")
    else:
        print("No users found in the database.")
finally:
    db.close()