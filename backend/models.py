from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(String, default="ministry")
    is_active = Column(Boolean, default=True)
    first_name = Column(String)
    last_name = Column(String)
    organization = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    profile_picture = Column(String, nullable=True)  # Store file path or URL
    phone_number = Column(String, nullable=True)
    position = Column(String, nullable=True)
    department = Column(String, nullable=True)
    address = Column(String, nullable=True)
    city = Column(String, nullable=True)
    country = Column(String, nullable=True)
    bio = Column(Text, nullable=True)
    email_notifications = Column(Boolean, default=True)
    sms_notifications = Column(Boolean, default=False)
    two_factor_auth = Column(Boolean, default=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    

    transactions = relationship("Transaction", back_populates="user")
    procurements = relationship("Procurement", back_populates="user")
class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String, default="info")  # info, warning, alert, risk
    priority = Column(String, default="medium")  # low, medium, high, critical
    status = Column(String, default="unread")  # unread, read, resolved
    entity_type = Column(String)  # transaction, procurement
    entity_id = Column(Integer)  # ID of the transaction or procurement
    assigned_to = Column(Integer, ForeignKey("users.id"))  # User assigned to handle
    feedback = Column(Text)  # Feedback from ministry
    action_required = Column(Boolean, default=True)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    assignee = relationship("User", foreign_keys=[assigned_to])
    creator = relationship("User", foreign_keys=[created_by])
class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(String, unique=True, index=True, nullable=False)
    transaction_date = Column(DateTime, default=datetime.utcnow)
    transaction_amount = Column(Float, nullable=False)
    transaction_type = Column(String)
    transaction_description = Column(String)
    department = Column(String)
    payee = Column(String)
    status = Column(String, default="pending")
    flagged = Column(Boolean, default=False)
    fraud_reasons = Column(Text, nullable=True)  # Make sure this line is correct
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="transactions")

class Procurement(Base):
    __tablename__ = "procurements"

    id = Column(Integer, primary_key=True, index=True)
    procurement_id = Column(String, unique=True, index=True, nullable=False)
    title = Column(String, nullable=False)
    description = Column(String)
    department = Column(String)
    start_date = Column(DateTime)
    end_date = Column(DateTime)
    budget = Column(Float, nullable=False)
    status = Column(String, default="open")
    progress = Column(Integer, default=0)
    risk_level = Column(String, default="low")
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="procurements")
    