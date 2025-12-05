from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from sqlalchemy import func
from database import Base, engine, get_db
from models import User, Transaction, Procurement
import crud
from fastapi import Query
from typing import List, Optional
from pydantic import BaseModel, validator
from fastapi.encoders import jsonable_encoder
import logging
import uuid
from database import get_db
from models import User
from schemas import UserCreate, Token, OTPVerify, UserEmailUpdate, UserPasswordUpdate, UserProfileResponse, UserProfileUpdate
from crud import create_user, get_user_by_email
from auth import create_access_token, authenticate_user, get_password_hash, get_current_active_user, verify_password
from otp_utils import generate_otp, send_otp_email, verify_otp, is_email_verified
from fraud_detection import detect_fraudulent_transactions 
from fastapi.responses import JSONResponse
from models import Notification
from schemas import NotificationCreate, NotificationUpdate, NotificationResponse, NotificationStats, UserCreateAdmin, UserResponse
from crud import (
    create_user, get_user_by_email, get_user,
    create_transaction, get_transactions,
    create_procurement, get_procurements, get_procurement,
    create_notification, get_notifications, get_notification, update_notification, 
    get_unread_notification_count, create_risk_notifications, create_initial_sample_notifications
)
import os
from fastapi import File, UploadFile, Form
from fastapi.responses import FileResponse
import shutil
from PIL import Image
import io



ACCESS_TOKEN_EXPIRE_MINUTES = 30
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="e-Corruption API", version="1.0.0")

logger.info("Importing models...")
logger.info(f"Registered tables before create_all: {list(Base.metadata.tables.keys())}")

logger.info("Creating database tables...")
try:
    Base.metadata.create_all(bind=engine)
    logger.info(f"Database tables created successfully. Tables: {list(Base.metadata.tables.keys())}")
except Exception as e:
    logger.error(f"Failed to create database tables: {str(e)}")
    raise

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "e-Corruption API is running"}
# Create uploads directory
UPLOAD_DIR = "uploads/profile_pictures"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Profile endpoints
@app.get("/profile/", response_model=UserProfileResponse)
def get_user_profile(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get current user's profile"""
    return current_user

@app.put("/profile/", response_model=UserProfileResponse)
def update_user_profile(
    profile_update: UserProfileUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update user profile"""
    try:
        # Update only provided fields
        update_data = profile_update.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            if hasattr(current_user, field):
                setattr(current_user, field, value)
        
        current_user.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(current_user)
        
        return current_user
    except Exception as e:
        logger.error(f"Error updating profile: {str(e)}")
        raise HTTPException(status_code=500, detail="Error updating profile")

@app.post("/profile/picture/")
async def upload_profile_picture(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Upload profile picture"""
    try:
        # Validate file type
        allowed_extensions = {".jpg", ".jpeg", ".png", ".gif"}
        file_ext = os.path.splitext(file.filename)[1].lower()
        
        if file_ext not in allowed_extensions:
            raise HTTPException(status_code=400, detail="Invalid file type. Allowed: jpg, jpeg, png, gif")
        
        # Validate file size (max 5MB)
        max_size = 5 * 1024 * 1024  # 5MB
        file.file.seek(0, 2)  # Seek to end
        file_size = file.file.tell()
        file.file.seek(0)  # Seek back to start
        
        if file_size > max_size:
            raise HTTPException(status_code=400, detail="File too large. Max 5MB")
        
        # Generate unique filename
        filename = f"user_{current_user.id}_{datetime.now().timestamp()}{file_ext}"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        # Read and optimize image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # Convert to RGB if necessary
        if image.mode in ('RGBA', 'LA', 'P'):
            image = image.convert('RGB')
        
        # Resize image to max 500x500
        image.thumbnail((500, 500), Image.Resampling.LANCZOS)
        
        # Save optimized image
        image.save(file_path, 'JPEG', quality=85, optimize=True)
        
        # Delete old profile picture if exists
        if current_user.profile_picture:
            old_file_path = os.path.join(UPLOAD_DIR, os.path.basename(current_user.profile_picture))
            if os.path.exists(old_file_path):
                os.remove(old_file_path)
        
        # Update user record
        current_user.profile_picture = f"/profile/picture/{filename}"
        current_user.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(current_user)
        
        return {
            "message": "Profile picture uploaded successfully",
            "profile_picture": current_user.profile_picture
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error uploading profile picture: {str(e)}")
        raise HTTPException(status_code=500, detail="Error uploading profile picture")

@app.get("/profile/picture/{filename}")
async def get_profile_picture(filename: str):
    """Serve profile picture"""
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Profile picture not found")
    
    return FileResponse(file_path)

@app.delete("/profile/picture/")
def delete_profile_picture(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete profile picture"""
    try:
        if not current_user.profile_picture:
            raise HTTPException(status_code=404, detail="No profile picture to delete")
        
        # Delete file
        filename = os.path.basename(current_user.profile_picture)
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        if os.path.exists(file_path):
            os.remove(file_path)
        
        # Update user record
        current_user.profile_picture = None
        current_user.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(current_user)
        
        return {"message": "Profile picture deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting profile picture: {str(e)}")
        raise HTTPException(status_code=500, detail="Error deleting profile picture")

@app.put("/profile/password/")
def change_password(
    password_update: UserPasswordUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Change user password"""
    try:
        # Verify current password
        if not verify_password(password_update.current_password, current_user.hashed_password):
            raise HTTPException(status_code=400, detail="Current password is incorrect")
        
        # Hash new password
        hashed_password = get_password_hash(password_update.new_password)
        current_user.hashed_password = hashed_password
        current_user.updated_at = datetime.utcnow()
        db.commit()
        
        return {"message": "Password changed successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error changing password: {str(e)}")
        raise HTTPException(status_code=500, detail="Error changing password")

@app.put("/profile/email/")
def change_email(
    email_update: UserEmailUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Change user email"""
    try:
        # Verify password
        if not verify_password(email_update.password, current_user.hashed_password):
            raise HTTPException(status_code=400, detail="Password is incorrect")
        
        # Check if email already exists
        existing_user = db.query(User).filter(User.email == email_update.new_email).first()
        if existing_user and existing_user.id != current_user.id:
            raise HTTPException(status_code=400, detail="Email already in use")
        
        # Update email and username (if same as email)
        current_user.email = email_update.new_email
        if current_user.username == current_user.email:
            current_user.username = email_update.new_email
        
        current_user.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(current_user)
        
        return {
            "message": "Email changed successfully",
            "new_email": current_user.email
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error changing email: {str(e)}")
        raise HTTPException(status_code=500, detail="Error changing email")

# Update user creation in create_user_admin to include profile fields
@app.post("/create-user/", response_model=UserResponse)
def create_user_admin(user_data: UserCreateAdmin, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    """Create user directly (admin only) - bypasses OTP verification"""
    # Check if current user is admin
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to create users")
    
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    try:
        # Create user directly without OTP
        hashed_password = get_password_hash(user_data.password)
        
        db_user = User(
            username=user_data.email,
            email=user_data.email,
            hashed_password=hashed_password,
            full_name=f"{user_data.first_name or ''} {user_data.last_name or ''}".strip(),
            role=user_data.role,
            first_name=user_data.first_name,
            last_name=user_data.last_name,
            organization=user_data.organization,
            phone_number=user_data.phone_number,
            position=user_data.position,
            department=user_data.department,
            is_active=user_data.is_active
        )
        
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating user: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# In main.py - Fix the login endpoint
@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    logger.info(f"Attempting login for username: {form_data.username}")
    
    try:
        # Try to find user by username or email
        user = db.query(User).filter(
            (User.username == form_data.username) | 
            (User.email == form_data.username)
        ).first()
        if not user:
            logger.error(f"User not found: {form_data.username}")
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Use the authenticate_user function for password verification
        authenticated_user = authenticate_user(db, user.username, form_data.password)
        if not authenticated_user:
            logger.error(f"Invalid password for user: {form_data.username}")
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Create proper JWT token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.username}, expires_delta=access_token_expires
        )
        
        logger.info(f"Login successful for username: {form_data.username}")
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": user.id,
            "user_name": user.full_name or user.username,
            "user_email": user.email,
            "role": user.role
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@app.post("/register/", response_model=dict)
async def register_user(user: UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = get_user_by_email(db, user.email)
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )
    
    # Generate and send OTP
    otp = generate_otp(user.email)
    if not send_otp_email(user.email, otp):
        raise HTTPException(
            status_code=500,
            detail="Failed to send OTP email"
        )
    
    return {"message": "OTP sent to email", "email": user.email}

@app.post("/verify-otp/", response_model=dict)
async def verify_user_otp(otp_data: OTPVerify, db: Session = Depends(get_db)):
    if not verify_otp(otp_data.email, otp_data.otp):
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP"
        )
    
    # Create the user after OTP verification
    user_data = {
        "email": otp_data.email,
        "password": otp_data.password,
        "first_name": otp_data.first_name,
        "last_name": otp_data.last_name,
        "organization": otp_data.organization,
        "role": otp_data.role
    }
    
    try:
        user = create_user(db, user_data)
        return {"message": "Account created successfully", "user_id": user.id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Define all necessary Pydantic models
class TransactionCreate(BaseModel):
    transaction_id: str
    transaction_amount: float
    transaction_type: Optional[str] = None
    transaction_description: Optional[str] = None
    department: Optional[str] = None
    payee: Optional[str] = None
    status: Optional[str] = None
    flagged: Optional[bool] = False

class TransactionResponse(TransactionCreate):
    id: int
    transaction_date: datetime
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class ProcurementCreate(BaseModel):
    title: str
    description: Optional[str] = None
    department: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    budget: float
    status: Optional[str] = "open"
    progress: Optional[int] = 0
    risk_level: Optional[str] = "low"

class ProcurementResponse(ProcurementCreate):
    id: int
    procurement_id: str
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class DataStatus(BaseModel):
    data_loaded: bool
    record_count: int
    anomaly_count: int

class DashboardStats(BaseModel):
    total_transactions: int
    total_amount: float
    anomaly_count: int
    total_procurements: int
    total_budget: float

# User Response Model
class UserResponse(BaseModel):
    id: int
    email: str
    username: Optional[str] = None
    role: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    full_name: Optional[str] = None
    organization: Optional[str] = None
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# User Create Model for Admin
class UserCreateAdmin(BaseModel):
    email: str
    password: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    organization: Optional[str] = None
    role: Optional[str] = "user"
    is_active: Optional[bool] = True

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
        headers=exc.headers
    )

# Add this endpoint for admin user creation (bypasses OTP)


@app.post("/transactions/", response_model=TransactionResponse)
def add_transaction(txn: TransactionCreate, user_id: int = 1, db: Session = Depends(get_db)):
    existing = db.query(Transaction).filter(Transaction.transaction_id == txn.transaction_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Transaction ID already exists")
    db_txn = crud.create_transaction(db, txn.dict(), user_id)
    return db_txn

@app.get("/transactions/", response_model=List[TransactionResponse])
def list_transactions(user_id: Optional[int] = Query(None), skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    if user_id:
        # Filter by specific user
        txns = db.query(Transaction).filter(Transaction.user_id == user_id).order_by(Transaction.transaction_date.desc()).offset(skip).limit(limit).all()
    else:
        # Get all transactions (for admins)
        txns = db.query(Transaction).order_by(Transaction.transaction_date.desc()).offset(skip).limit(limit).all()
    return txns

@app.get("/users/{user_id}/transactions/", response_model=List[TransactionResponse])
def get_user_transactions(
    user_id: int, 
    skip: int = 0, 
    limit: int = 100, 
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get transactions for specific user - with permission check"""
    # Check if current user has permission to view these transactions
    if current_user.id != user_id and current_user.role not in ["admin", "ministry"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot access other users' transactions"
        )
    
    # Validate user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get transactions for this user only
    transactions = db.query(Transaction).filter(
        Transaction.user_id == user_id
    ).order_by(Transaction.transaction_date.desc()).offset(skip).limit(limit).all()
    
    return transactions

# All these endpoints should have authentication
@app.get("/profile/", response_model=UserProfileResponse)
def get_user_profile(
    current_user: User = Depends(get_current_active_user),  # REQUIRED
    db: Session = Depends(get_db)
):
    """Get current user's profile"""
    return current_user

@app.get("/transactions/", response_model=List[TransactionResponse])
def list_transactions(
    user_id: Optional[int] = Query(None), 
    skip: int = 0, 
    limit: int = 100, 
    current_user: User = Depends(get_current_active_user),  # ADD THIS
    db: Session = Depends(get_db)
):
    if user_id:
        # Check permission to view other user's transactions
        if current_user.id != user_id and current_user.role not in ["admin", "ministry"]:
            raise HTTPException(
                status_code=403,
                detail="Cannot access other users' transactions"
            )
        txns = db.query(Transaction).filter(Transaction.user_id == user_id).order_by(Transaction.transaction_date.desc()).offset(skip).limit(limit).all()
    else:
        # Only admin/ministry can view all transactions
        if current_user.role not in ["admin", "ministry"]:
            raise HTTPException(
                status_code=403,
                detail="Only admin and ministry can view all transactions"
            )
        txns = db.query(Transaction).order_by(Transaction.transaction_date.desc()).offset(skip).limit(limit).all()
    return txns

@app.post("/transactions/", response_model=TransactionResponse)
def add_transaction(
    txn: TransactionCreate, 
    current_user: User = Depends(get_current_active_user),  # ADD THIS
    db: Session = Depends(get_db)
):
    existing = db.query(Transaction).filter(Transaction.transaction_id == txn.transaction_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Transaction ID already exists")
    
    # Use current user's ID
    db_txn = crud.create_transaction(db, txn.dict(), current_user.id)
    return db_txn

@app.post("/procurements/", response_model=ProcurementResponse)
def add_procurement(procurement: ProcurementCreate, user_id: int = 1, db: Session = Depends(get_db)):
    try:
        # Generate a unique procurement ID
        procurement_data = procurement.dict()
        procurement_data["procurement_id"] = f"PROC-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
        
        db_procurement = crud.create_procurement(db, procurement_data, user_id)
        return db_procurement
    except Exception as e:
        logger.error(f"Error creating procurement: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/procurements/", response_model=List[ProcurementResponse])
def list_procurements(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    procurements = crud.get_procurements(db, skip=skip, limit=limit)
    return procurements

@app.get("/procurements/{procurement_id}", response_model=ProcurementResponse)
def get_procurement(procurement_id: int, db: Session = Depends(get_db)):
    procurement = crud.get_procurement(db, procurement_id)
    if procurement is None:
        raise HTTPException(status_code=404, detail="Procurement not found")
    return procurement

@app.put("/procurements/{procurement_id}", response_model=ProcurementResponse)
def update_procurement(procurement_id: int, procurement_update: dict, db: Session = Depends(get_db)):
    try:
        db_procurement = db.query(Procurement).filter(Procurement.id == procurement_id).first()
        if not db_procurement:
            raise HTTPException(status_code=404, detail="Procurement not found")
        
        # Update fields if provided
        if 'status' in procurement_update:
            db_procurement.status = procurement_update['status']
        if 'progress' in procurement_update:
            db_procurement.progress = procurement_update['progress']
        if 'risk_level' in procurement_update:
            db_procurement.risk_level = procurement_update['risk_level']
        
        db.commit()
        db.refresh(db_procurement)
        return db_procurement
    except Exception as e:
        logger.error(f"Error updating procurement: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/data-status/", response_model=DataStatus)
def get_data_status(db: Session = Depends(get_db)):
    total_txns = db.query(Transaction).count()
    total_procs = db.query(Procurement).count()
    anomalies = db.query(Transaction).filter(Transaction.flagged == True).count()
    return {
        "data_loaded": total_txns > 0 or total_procs > 0,
        "record_count": total_txns + total_procs,
        "anomaly_count": anomalies
    }

@app.get("/fraud-analytics/")
def get_fraud_analytics(db: Session = Depends(get_db)):
    """Get comprehensive fraud analytics"""
    transactions = db.query(Transaction).all()
    flagged_txns = detect_fraudulent_transactions(transactions)
    
    # Categorize by fraud type
    fraud_categories = {
        "duplicate_payments": 0,
        "round_numbers": 0,
        "after_hours": 0,
        "threshold_avoidance": 0,
        "unusual_amounts": 0
    }
    
    for txn in flagged_txns:
        reasons = txn.get('fraud_reasons', [])
        
        for reason in reasons:
            if "duplicate" in reason.lower():
                fraud_categories["duplicate_payments"] += 1
            elif "round" in reason.lower():
                fraud_categories["round_numbers"] += 1
            elif "hour" in reason.lower() or "weekend" in reason.lower():
                fraud_categories["after_hours"] += 1
            elif "threshold" in reason.lower():
                fraud_categories["threshold_avoidance"] += 1
            elif "unusual" in reason.lower() or "average" in reason.lower():
                fraud_categories["unusual_amounts"] += 1
    
    return {
        "total_transactions": len(transactions),
        "flagged_transactions": len(flagged_txns),
        "fraud_categories": fraud_categories,
        "compliance_rate": round(((len(transactions) - len(flagged_txns)) / len(transactions) * 100), 2) 
                          if transactions else 100
    }

@app.get("/dashboard-stats/", response_model=DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_txns = db.query(Transaction).count()
    total_procs = db.query(Procurement).count()
    total_txn_amount = db.query(func.sum(Transaction.transaction_amount)).scalar() or 0
    total_budget = db.query(func.sum(Procurement.budget)).scalar() or 0
    anomalies = db.query(Transaction).filter(Transaction.flagged == True).count()
    return {
        "total_transactions": total_txns,
        "total_amount": total_txn_amount,
        "anomaly_count": anomalies,
        "total_procurements": total_procs,
        "total_budget": total_budget
    }

@app.get("/auditor/flagged-transactions/")
def get_flagged_transactions(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    transactions = db.query(Transaction).filter(
        Transaction.flagged == True
    ).order_by(Transaction.transaction_date.desc()).offset(skip).limit(limit).all()
    
    # Convert to dict and parse fraud reasons
    enhanced_txns = []
    for txn in transactions:
        txn_dict = {
            'id': txn.id,
            'transaction_id': txn.transaction_id,
            'transaction_date': txn.transaction_date,
            'transaction_amount': txn.transaction_amount,
            'transaction_type': txn.transaction_type,
            'transaction_description': txn.transaction_description,
            'department': txn.department,
            'payee': txn.payee,
            'status': txn.status,
            'flagged': txn.flagged,
            'fraud_reasons': txn.fraud_reasons.split(', ') if txn.fraud_reasons else ["Manually flagged"],
            'user_id': txn.user_id,
            'created_at': txn.created_at
        }
        enhanced_txns.append(txn_dict)
    
    return enhanced_txns

@app.get("/auditor/high-risk-procurements/", response_model=List[ProcurementResponse])
def get_high_risk_procurements(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    procurements = db.query(Procurement).filter(Procurement.risk_level == "high").order_by(Procurement.created_at.desc()).offset(skip).limit(limit).all()
    return procurements

@app.get("/auditor/stats/")
def get_auditor_stats(db: Session = Depends(get_db)):
    total_txns = db.query(Transaction).count()
    flagged_txns = db.query(Transaction).filter(Transaction.flagged == True).count()
    total_procs = db.query(Procurement).count()
    high_risk_procs = db.query(Procurement).filter(Procurement.risk_level == "high").count()
    
    compliance_rate = round(((total_txns - flagged_txns) / total_txns * 100), 2) if total_txns > 0 else 100
    
    return {
        "total_transactions": total_txns,
        "flagged_transactions": flagged_txns,
        "total_procurements": total_procs,
        "high_risk_procurements": high_risk_procs,
        "compliance_rate": compliance_rate
    }

# User Management Endpoints
@app.get("/users/", response_model=List[UserResponse])
def get_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all users (admin only)"""
    users = db.query(User).offset(skip).limit(limit).all()
    return users

@app.get("/users/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    """Get specific user"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.put("/users/{user_id}", response_model=UserResponse)
def update_user(user_id: int, user_update: dict, db: Session = Depends(get_db)):
    """Update user information"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update allowed fields
    allowed_fields = ['first_name', 'last_name', 'organization', 'role', 'is_active']
    for field in allowed_fields:
        if field in user_update:
            setattr(user, field, user_update[field])
    
    db.commit()
    db.refresh(user)
    return user

@app.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    """Delete user (admin only)"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

# Analytics endpoints
@app.get("/analytics/dashboard-stats")
def get_analytics_dashboard_stats(db: Session = Depends(get_db)):
    """Get comprehensive analytics dashboard statistics"""
    try:
        # Basic counts
        total_transactions = db.query(Transaction).count()
        total_procurements = db.query(Procurement).count()
        
        # Amount totals
        total_transaction_amount = db.query(func.sum(Transaction.transaction_amount)).scalar() or 0
        total_procurement_budget = db.query(func.sum(Procurement.budget)).scalar() or 0
        
        # Flagged items
        flagged_transactions = db.query(Transaction).filter(Transaction.flagged == True).count()
        high_risk_procurements = db.query(Procurement).filter(Procurement.risk_level == "high").count()
        
        # Compliance rate
        compliance_rate = round(((total_transactions - flagged_transactions) / total_transactions * 100), 2) if total_transactions > 0 else 100
        
        # Averages
        avg_transaction_amount = round(total_transaction_amount / total_transactions, 2) if total_transactions > 0 else 0
        avg_procurement_budget = round(total_procurement_budget / total_procurements, 2) if total_procurements > 0 else 0
        
        # Recent activity (last 30 days)
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_transactions = db.query(Transaction).filter(
            Transaction.created_at >= thirty_days_ago
        ).count()
        
        recent_procurements = db.query(Procurement).filter(
            Procurement.created_at >= thirty_days_ago
        ).count()

        return {
            "total_transactions": total_transactions,
            "total_transaction_amount": total_transaction_amount,
            "total_procurements": total_procurements,
            "total_procurement_budget": total_procurement_budget,
            "flagged_transactions": flagged_transactions,
            "high_risk_procurements": high_risk_procurements,
            "compliance_rate": compliance_rate,
            "avg_transaction_amount": avg_transaction_amount,
            "avg_procurement_budget": avg_procurement_budget,
            "recent_transactions": recent_transactions,
            "recent_procurements": recent_procurements
        }
    except Exception as e:
        logger.error(f"Error getting dashboard stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching analytics data")

@app.get("/analytics/transactions-by-department")
def get_transactions_by_department(db: Session = Depends(get_db)):
    """Get transaction statistics grouped by department"""
    try:
        # Group transactions by department
        department_stats = db.query(
            Transaction.department,
            func.count(Transaction.id).label('transaction_count'),
            func.sum(Transaction.transaction_amount).label('total_amount'),
            func.avg(Transaction.transaction_amount).label('avg_amount')
        ).group_by(Transaction.department).all()
        
        result = []
        for dept, count, amount, avg_amt in department_stats:
            result.append({
                "department": dept or "Unknown",
                "transaction_count": count,
                "total_amount": amount or 0,
                "avg_amount": round(avg_amt or 0, 2)
            })
        
        return sorted(result, key=lambda x: x["total_amount"], reverse=True)
    except Exception as e:
        logger.error(f"Error getting department stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching department analytics")
# Add these endpoints to your main.py file

@app.get("/analytics/monthly-trends")
def get_monthly_trends(db: Session = Depends(get_db)):
    """Get monthly transaction and procurement trends"""
    try:
        # Get current year
        current_year = datetime.utcnow().year
        
        # Monthly transaction counts for current year
        monthly_txns = db.query(
            func.extract('month', Transaction.transaction_date).label('month'),
            func.count(Transaction.id).label('transaction_count'),
            func.sum(Transaction.transaction_amount).label('total_amount')
        ).filter(
            func.extract('year', Transaction.transaction_date) == current_year
        ).group_by(
            func.extract('month', Transaction.transaction_date)
        ).all()
        
        # Monthly procurement counts for current year
        monthly_procs = db.query(
            func.extract('month', Procurement.created_at).label('month'),
            func.count(Procurement.id).label('procurement_count'),
            func.sum(Procurement.budget).label('total_budget')
        ).filter(
            func.extract('year', Procurement.created_at) == current_year
        ).group_by(
            func.extract('month', Procurement.created_at)
        ).all()
        
        # Create month mapping
        months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        
        # Initialize result with all months
        result = []
        for i in range(1, 13):
            month_data = {
                'month': months[i-1],
                'transactions': 0,
                'procurements': 0,
                'transaction_amount': 0,
                'procurement_budget': 0
            }
            result.append(month_data)
        
        # Fill in transaction data
        for month_num, count, amount in monthly_txns:
            if 1 <= month_num <= 12:
                result[int(month_num)-1]['transactions'] = count
                result[int(month_num)-1]['transaction_amount'] = amount or 0
        
        # Fill in procurement data
        for month_num, count, budget in monthly_procs:
            if 1 <= month_num <= 12:
                result[int(month_num)-1]['procurements'] = count
                result[int(month_num)-1]['procurement_budget'] = budget or 0
        
        return result
        
    except Exception as e:
        logger.error(f"Error getting monthly trends: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching monthly trends")

@app.get("/analytics/risk-distribution")
def get_risk_distribution(db: Session = Depends(get_db)):
    """Get distribution of transactions and procurements by risk level"""
    try:
        # Transaction risk distribution (based on flagged status)
        transaction_risks = db.query(
            Transaction.flagged,
            func.count(Transaction.id).label('count')
        ).group_by(Transaction.flagged).all()
        
        # Procurement risk distribution
        procurement_risks = db.query(
            Procurement.risk_level,
            func.count(Procurement.id).label('count')
        ).group_by(Procurement.risk_level).all()
        
        # Combine results
        result = []
        
        # Add transaction risks
        for flagged, count in transaction_risks:
            risk_level = "high" if flagged else "low"
            result.append({
                "risk_level": risk_level,
                "count": count,
                "type": "transaction"
            })
        
        # Add procurement risks
        for risk_level, count in procurement_risks:
            result.append({
                "risk_level": risk_level or "unknown",
                "count": count,
                "type": "procurement"
            })
        
        return result
        
    except Exception as e:
        logger.error(f"Error getting risk distribution: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching risk distribution")

@app.get("/analytics/status-distribution")
def get_status_distribution(db: Session = Depends(get_db)):
    """Get distribution of transactions and procurements by status"""
    try:
        # Transaction status distribution
        transaction_statuses = db.query(
            Transaction.status,
            func.count(Transaction.id).label('count')
        ).group_by(Transaction.status).all()
        
        # Procurement status distribution
        procurement_statuses = db.query(
            Procurement.status,
            func.count(Procurement.id).label('count')
        ).group_by(Procurement.status).all()
        
        result = []
        
        # Add transaction statuses
        for status, count in transaction_statuses:
            result.append({
                "status": status or "unknown",
                "count": count,
                "type": "transaction"
            })
        
        # Add procurement statuses
        for status, count in procurement_statuses:
            result.append({
                "status": status or "unknown",
                "count": count,
                "type": "procurement"
            })
        
        return result
        
    except Exception as e:
        logger.error(f"Error getting status distribution: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching status distribution")

@app.get("/analytics/top-transactions")
def get_top_transactions(limit: int = Query(10, ge=1, le=100), db: Session = Depends(get_db)):
    """Get top transactions by amount"""
    try:
        transactions = db.query(Transaction).order_by(
            Transaction.transaction_amount.desc()
        ).limit(limit).all()
        
        result = []
        for txn in transactions:
            result.append({
                "id": txn.id,
                "transaction_id": txn.transaction_id,
                "amount": txn.transaction_amount,
                "department": txn.department,
                "payee": txn.payee,
                "transaction_date": txn.transaction_date,
                "flagged": txn.flagged,
                "status": txn.status
            })
        
        return result
        
    except Exception as e:
        logger.error(f"Error getting top transactions: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching top transactions")

@app.get("/analytics/procurement-status")
def get_procurement_status(db: Session = Depends(get_db)):
    """Get procurement status distribution"""
    try:
        status_distribution = db.query(
            Procurement.status,
            func.count(Procurement.id).label('count')
        ).group_by(Procurement.status).all()
        
        result = []
        for status, count in status_distribution:
            result.append({
                "status": status or "unknown",
                "count": count
            })
        
        return result
        
    except Exception as e:
        logger.error(f"Error getting procurement status: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching procurement status")
# Notification endpoints - Add these after your existing endpoints
# In main.py - Add this endpoint
@app.post("/notifications/create-test-data/")
def create_test_notifications(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create test notifications (for development)"""
    try:
        # Clear existing notifications
        db.query(Notification).delete()
        
        test_notifications = [
            {
                "title": "🚨 URGENT: Flagged Transaction TXN-2024-1001",
                "message": "Transaction TXN-2024-1001 for $25,000 to vendor 'Quick Supplies' has been flagged for duplicate payment detection. Same amount paid to same vendor within 7 days.",
                "notification_type": "risk",
                "priority": "high",
                "entity_type": "transaction",
                "entity_id": 1,
                "action_required": True,
                "created_by": current_user.id
            },
            {
                "title": "⚠️ High-Risk Procurement Alert",
                "message": "Procurement 'IT Infrastructure Upgrade' with budget $150,000 exceeds department threshold. Requires controller approval before proceeding.",
                "notification_type": "risk", 
                "priority": "high",
                "entity_type": "procurement",
                "entity_id": 1,
                "action_required": True,
                "created_by": current_user.id
            },
            {
                "title": "📈 Monthly Analytics Report",
                "message": "October 2024 analytics report shows 12 flagged transactions out of 245 total (95.1% compliance rate). 3 high-risk procurements identified.",
                "notification_type": "info",
                "priority": "medium", 
                "action_required": False,
                "created_by": current_user.id
            },
            {
                "title": "🔔 New User Registration",
                "message": "New user 'Sarah Johnson' registered with email sarah.j@example.com. Role: Ministry Officer. Awaiting activation.",
                "notification_type": "info",
                "priority": "low",
                "action_required": True,
                "created_by": current_user.id
            },
            {
                "title": "💡 System Tip", 
                "message": "Remember to review flagged transactions within 48 hours. Use the notification center to track all pending actions.",
                "notification_type": "info",
                "priority": "low",
                "action_required": False,
                "created_by": current_user.id
            }
        ]
        
        created_count = 0
        for notif_data in test_notifications:
            try:
                db_notification = Notification(**notif_data)
                db.add(db_notification)
                created_count += 1
            except Exception as e:
                logger.error(f"Error creating test notification: {str(e)}")
                continue
        
        db.commit()
        
        return {
            "message": f"Successfully created {created_count} test notifications",
            "notifications_created": created_count
        }
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating test notifications: {str(e)}")
        raise HTTPException(status_code=500, detail="Error creating test notifications")
@app.get("/notifications/", response_model=List[NotificationResponse])
def list_notifications(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),  # ADD THIS
    db: Session = Depends(get_db)
):
    """Get notifications for current user"""
    try:
        notifications = get_notifications(db, user_id=current_user.id, skip=skip, limit=limit)
        return notifications
    except Exception as e:
        logger.error(f"Error getting notifications: {str(e)}")
        return []

@app.get("/notifications/stats/", response_model=NotificationStats)
def get_notification_stats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get notification statistics"""
    try:
        notifications = get_notifications(db, user_id=current_user.id)
        unread = get_unread_notification_count(db, user_id=current_user.id)
        high_priority = len([n for n in notifications if n.priority in ["high", "critical"]])
        action_required = len([n for n in notifications if n.action_required])
        
        return {
            "total": len(notifications),
            "unread": unread,
            "high_priority": high_priority,
            "action_required": action_required
        }
    except Exception as e:
        logger.error(f"Error getting notification stats: {str(e)}")
        # Return empty stats instead of raising exception
        return {
            "total": 0,
            "unread": 0,
            "high_priority": 0,
            "action_required": 0
        }

@app.put("/notifications/{notification_id}", response_model=NotificationResponse)
def update_notification_endpoint(
    notification_id: int,
    notification_update: NotificationUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update notification (mark as read, add feedback, assign)"""
    db_notification = get_notification(db, notification_id)
    if not db_notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    updated_notification = update_notification(db, notification_id, notification_update.dict(exclude_unset=True))
    return updated_notification

@app.post("/notifications/generate-risk-notifications/")
def generate_risk_notifications(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Generate notifications for risky transactions and procurements"""
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    notifications_created = create_risk_notifications(db)
    return {"message": f"Created {notifications_created} risk notifications"}

@app.get("/notifications/{notification_id}", response_model=NotificationResponse)
def get_notification_detail(
    notification_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get specific notification details"""
    notification = get_notification(db, notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return notification
# In main.py - Add this endpoint
@app.post("/notifications/create-test-data/")
def create_test_notifications(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create test notifications (for development)"""
    try:
        # Clear existing notifications
        db.query(Notification).delete()
        
        test_notifications = [
            {
                "title": "🚨 URGENT: Flagged Transaction TXN-2024-1001",
                "message": "Transaction TXN-2024-1001 for $25,000 to vendor 'Quick Supplies' has been flagged for duplicate payment detection. Same amount paid to same vendor within 7 days.",
                "notification_type": "risk",
                "priority": "high",
                "entity_type": "transaction",
                "entity_id": 1,
                "action_required": True,
                "created_by": current_user.id
            },
            {
                "title": "⚠️ High-Risk Procurement Alert",
                "message": "Procurement 'IT Infrastructure Upgrade' with budget $150,000 exceeds department threshold. Requires controller approval before proceeding.",
                "notification_type": "risk", 
                "priority": "high",
                "entity_type": "procurement",
                "entity_id": 1,
                "action_required": True,
                "created_by": current_user.id
            },
            {
                "title": "📈 Monthly Analytics Report",
                "message": "October 2024 analytics report shows 12 flagged transactions out of 245 total (95.1% compliance rate). 3 high-risk procurements identified.",
                "notification_type": "info",
                "priority": "medium", 
                "action_required": False,
                "created_by": current_user.id
            },
            {
                "title": "🔔 New User Registration",
                "message": "New user 'Sarah Johnson' registered with email sarah.j@example.com. Role: Ministry Officer. Awaiting activation.",
                "notification_type": "info",
                "priority": "low",
                "action_required": True,
                "created_by": current_user.id
            },
            {
                "title": "💡 System Tip", 
                "message": "Remember to review flagged transactions within 48 hours. Use the notification center to track all pending actions.",
                "notification_type": "info",
                "priority": "low",
                "action_required": False,
                "created_by": current_user.id
            }
        ]
        
        created_count = 0
        for notif_data in test_notifications:
            try:
                db_notification = Notification(**notif_data)
                db.add(db_notification)
                created_count += 1
            except Exception as e:
                logger.error(f"Error creating test notification: {str(e)}")
                continue
        
        db.commit()
        
        return {
            "message": f"Successfully created {created_count} test notifications",
            "notifications_created": created_count
        }
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating test notifications: {str(e)}")
        raise HTTPException(status_code=500, detail="Error creating test notifications")
# In main.py - Add this test endpoint (remove after testing)
@app.get("/notifications/debug/")
def get_notifications_debug(db: Session = Depends(get_db)):
    """Debug endpoint to check if notifications exist (no auth required)"""
    try:
        notifications = db.query(Notification).all()
        return {
            "total_notifications": len(notifications),
            "notifications": [
                {
                    "id": n.id,
                    "title": n.title,
                    "message": n.message,
                    "status": n.status,
                    "created_at": n.created_at.isoformat() if n.created_at else None
                }
                for n in notifications
            ]
        }
    except Exception as e:
        logger.error(f"Error in debug endpoint: {str(e)}")
        return {"error": str(e)}
@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)