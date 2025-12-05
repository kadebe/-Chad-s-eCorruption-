from pydantic import BaseModel
from typing import Optional, List
from enum import Enum
from datetime import datetime
from pydantic import BaseModel, EmailStr, validator

# User Profile Schemas
class UserProfileBase(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    organization: Optional[str] = None
    phone_number: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    bio: Optional[str] = None

class UserProfileUpdate(UserProfileBase):
    email_notifications: Optional[bool] = None
    sms_notifications: Optional[bool] = None
    two_factor_auth: Optional[bool] = None

class UserProfileResponse(UserProfileBase):
    id: int
    email: str
    username: str
    role: str
    profile_picture: Optional[str] = None
    email_notifications: bool
    sms_notifications: bool
    two_factor_auth: bool
    is_active: bool
    last_login: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
# Add this to your schemas.py after UserProfileResponse

class UserResponse(BaseModel):
    id: int
    email: str
    username: Optional[str] = None
    role: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    full_name: Optional[str] = None
    organization: Optional[str] = None
    phone_number: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None
    profile_picture: Optional[str] = None
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserPasswordUpdate(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('Passwords do not match')
        return v

class UserEmailUpdate(BaseModel):
    new_email: str
    password: str

# Update existing UserCreate to include profile fields
class UserCreate(BaseModel):
    email: str
    password: str
    role: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    organization: Optional[str] = None
    phone_number: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None

# Update UserCreateAdmin similarly
class UserCreateAdmin(BaseModel):
    email: str
    password: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    organization: Optional[str] = None
    phone_number: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None
    role: Optional[str] = "user"
    is_active: Optional[bool] = True
class Role(str, Enum):
    admin = "admin"
    ministry = "ministry"
    controller = "controller"
    user = "user"


class User(BaseModel):
    id: int
    email: str
    role: Role
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    organization: Optional[str] = None
    class Config:
        from_attributes = True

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

class DataStatus(BaseModel):
    data_loaded: bool
    record_count: int
    anomaly_count: int

class DashboardStats(BaseModel):
    total_transactions: int
    total_amount: float
    anomaly_count: int

    # Add to your existing schemas.py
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
        # Update in schemas.py
class DashboardStats(BaseModel):
    total_transactions: int
    total_amount: float
    anomaly_count: int
    total_procurements: int
    total_budget: float
class OTPVerify(BaseModel):
    email: str
    otp: str
    password: str
    first_name: str
    last_name: str
    organization: str
    role: str

    # Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    role: Optional[str] = None
    user_id: Optional[int] = None
    user_email: Optional[str] = None

class TokenData(BaseModel):
    username: Optional[str] = None
class NotificationBase(BaseModel):
    title: str
    message: str
    notification_type: Optional[str] = "info"
    priority: Optional[str] = "medium"
    entity_type: Optional[str] = None
    entity_id: Optional[int] = None
    assigned_to: Optional[int] = None
    action_required: Optional[bool] = True

class NotificationCreate(NotificationBase):
    created_by: Optional[int] = None

class NotificationUpdate(BaseModel):
    status: Optional[str] = None
    feedback: Optional[str] = None
    assigned_to: Optional[int] = None

class NotificationResponse(NotificationBase):
    id: int
    status: str
    feedback: Optional[str] = None
    created_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class NotificationStats(BaseModel):
    total: int
    unread: int
    high_priority: int
    action_required: int