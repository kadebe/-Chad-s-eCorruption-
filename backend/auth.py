from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from database import get_db
from models import User

# Configuration
SECRET_KEY = "q_JhSgucxRYh1K8h5RjxiWq2xWUqEWUi0hd_eLz0M7w"  # Change this in production!
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password properly"""
    try:
        # First try standard bcrypt verification
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        # If it looks like the old demo format, handle it
        if hashed_password.endswith("notreallyhashed"):
            expected_plain = hashed_password.replace("notreallyhashed", "")
            return plain_password == expected_plain
        return False

def get_password_hash(password: str) -> str:
    """Hash password properly"""
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "sub": str(to_encode.get("sub", ""))})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# In auth.py - make sure get_current_user is working correctly
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        
        # Add debug logging
        print(f"JWT decoded - username: {username}")
        
        # Try to find user by username or email
        user = db.query(User).filter(
            (User.username == username) | (User.email == username)
        ).first()
        
        if user is None:
            print(f"User not found for username: {username}")
            raise credentials_exception
        
        print(f"User found: {user.email}, role: {user.role}")
        return user
    except JWTError as e:
        print(f"JWT Error: {str(e)}")
        raise credentials_exception

def get_current_active_user(current_user: User = Depends(get_current_user)):
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

# Role-based access control functions
def require_role(required_role: str):
    """Dependency to require specific role"""
    def role_checker(current_user: User = Depends(get_current_active_user)):
        if current_user.role != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: {required_role}"
            )
        return current_user
    return role_checker

def require_any_role(allowed_roles: list):
    """Dependency to require any of the specified roles"""
    def role_checker(current_user: User = Depends(get_current_active_user)):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Allowed roles: {', '.join(allowed_roles)}"
            )
        return current_user
    return role_checker

# Common role checkers
require_admin = require_role("admin")
require_ministry = require_role("ministry")
require_controller = require_role("controller")

# Check if user has permission to access user-specific data
def check_user_permission(user_id: int, current_user: User = Depends(get_current_active_user)):
    """Check if user can access data (own data or admin/ministry)"""
    if current_user.id == user_id:
        return current_user
    if current_user.role in ["admin", "ministry"]:
        return current_user
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Cannot access other users' data"
    )

def authenticate_user(db: Session, username: str, password: str):
    """Authenticate user with username/email and password"""
    # Try to find user by username or email
    user = db.query(User).filter(
        (User.username == username) | (User.email == username)
    ).first()
    
    if not user:
        return False
    
    if not verify_password(password, user.hashed_password):
        return False
    
    return user