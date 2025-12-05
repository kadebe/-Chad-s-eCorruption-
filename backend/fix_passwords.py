
from database import SessionLocal
from models import User
from auth import get_password_hash

def fix_user_passwords():
    db = SessionLocal()
    try:
        users = db.query(User).all()
        for user in users:
            if user.hashed_password.endswith("notreallyhashed"):
                # Extract the original password
                plain_password = user.hashed_password.replace("notreallyhashed", "")
                # Hash it properly
                user.hashed_password = get_password_hash(plain_password)
                print(f"Fixed password for user: {user.email}")
        
        db.commit()
        print(f"Updated {len(users)} users")
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    fix_user_passwords()