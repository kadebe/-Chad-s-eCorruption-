from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, OperationalError
from datetime import datetime
from models import User, Transaction, Procurement, Notification
import logging
from fraud_detection import auto_flag_transactions
from auth import get_password_hash

logger = logging.getLogger(__name__)

# User functions
def create_user(db: Session, user_data: dict, skip_otp: bool = False):
    try:
        existing_user = db.query(User).filter(User.email == user_data.get('email')).first()
        if existing_user:
            raise Exception("Email already exists")
        
        # For admin-created users, skip OTP verification and use proper password hashing
        if skip_otp:
            hashed_password = get_password_hash(user_data.get('password', ''))
            
            db_user = User(
                username=user_data.get('email'),
                email=user_data.get('email'),
                hashed_password=hashed_password,
                full_name=f"{user_data.get('first_name', '')} {user_data.get('last_name', '')}".strip(),
                role=user_data.get('role', 'user'),
                first_name=user_data.get('first_name'),
                last_name=user_data.get('last_name'),
                organization=user_data.get('organization'),
                is_active=user_data.get('is_active', True)
            )
        else:
            # Original OTP flow for regular registration
            hashed_password = user_data.get('password', '') + "notreallyhashed"
            
            db_user = User(
                username=user_data.get('email'),
                email=user_data.get('email'),
                hashed_password=hashed_password,
                full_name=f"{user_data.get('first_name', '')} {user_data.get('last_name', '')}".strip(),
                role=user_data.get('role', 'user'),
                first_name=user_data.get('first_name'),
                last_name=user_data.get('last_name'),
                organization=user_data.get('organization')
            )
        
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user
    except OperationalError as e:
        logger.error(f"Database error during user creation: {str(e)}")
        raise Exception("Database error: Could not access users table")
    except Exception as e:
        logger.error(f"Error creating user: {str(e)}")
        raise

def get_user_by_email(db: Session, email: str):
    """Get user by email address"""
    return db.query(User).filter(User.email == email).first()

def get_user(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()

# Transaction functions
def create_transaction(db: Session, txn_data: dict, user_id: int):
    try:
        db_txn = Transaction(
            transaction_id=txn_data["transaction_id"],
            transaction_date=txn_data.get("transaction_date", datetime.utcnow()),
            transaction_amount=txn_data["transaction_amount"],
            transaction_type=txn_data.get("transaction_type", "general"),
            transaction_description=txn_data.get("transaction_description", ""),
            department=txn_data.get("department", ""),
            payee=txn_data.get("payee", ""),
            status=txn_data.get("status", "pending"),
            flagged=False,
            user_id=user_id
        )
        
        # Auto-detect fraud before committing
        fraud_reasons = auto_flag_transactions(db, db_txn)
        if fraud_reasons:
            db_txn.flagged = True
            db_txn.fraud_reasons = ", ".join(fraud_reasons)  # Store as comma-separated string
            
        db.add(db_txn)
        db.commit()
        db.refresh(db_txn)
        
        # Create notification for large transactions
        if float(txn_data["transaction_amount"]) > 10000:
            notification_data = {
                "title": f"💳 New Large Transaction: {txn_data['transaction_id']}",
                "message": f"New transaction {txn_data['transaction_id']} for ${txn_data['transaction_amount']:,.2f} created. Department: {txn_data.get('department', 'N/A')}",
                "notification_type": "info",
                "priority": "medium",
                "entity_type": "transaction",
                "entity_id": db_txn.id,
                "action_required": False,
                "created_by": user_id
            }
            create_notification(db, notification_data)
            
        return db_txn
    except IntegrityError:
        logger.error(f"Transaction ID {txn_data['transaction_id']} already exists")
        raise Exception("Transaction ID already exists")
    except Exception as e:
        logger.error(f"Error creating transaction: {str(e)}")
        raise

def get_transactions(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Transaction).order_by(Transaction.transaction_date.desc()).offset(skip).limit(limit).all()

# Procurement functions
def create_procurement(db: Session, procurement_data: dict, user_id: int):
    try:
        # Check if procurement ID already exists
        existing_procurement = db.query(Procurement).filter(
            Procurement.procurement_id == procurement_data.get('procurement_id')
        ).first()
        if existing_procurement:
            raise Exception("Procurement ID already exists")
        
        db_procurement = Procurement(
            procurement_id=procurement_data["procurement_id"],
            title=procurement_data["title"],
            description=procurement_data.get("description", ""),
            department=procurement_data.get("department", ""),
            start_date=procurement_data.get("start_date"),
            end_date=procurement_data.get("end_date"),
            budget=procurement_data["budget"],
            status=procurement_data.get("status", "open"),
            progress=procurement_data.get("progress", 0),
            risk_level=procurement_data.get("risk_level", "low"),
            user_id=user_id
        )
        
        db.add(db_procurement)
        db.commit()
        db.refresh(db_procurement)
        
        # Create notification for high-risk procurements
        if procurement_data.get("risk_level") == "high" or float(procurement_data["budget"]) > 50000:
            notification_data = {
                "title": f"⚠️ High-Risk Procurement: {procurement_data['title']}",
                "message": f"Procurement '{procurement_data['title']}' with budget ${procurement_data['budget']:,.2f} identified as high risk",
                "notification_type": "risk",
                "priority": "high",
                "entity_type": "procurement",
                "entity_id": db_procurement.id,
                "action_required": True,
                "created_by": user_id
            }
            create_notification(db, notification_data)
            
        return db_procurement
    except IntegrityError:
        logger.error(f"Procurement ID {procurement_data['procurement_id']} already exists")
        raise Exception("Procurement ID already exists")
    except Exception as e:
        logger.error(f"Error creating procurement: {str(e)}")
        raise

def get_procurements(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Procurement).order_by(Procurement.created_at.desc()).offset(skip).limit(limit).all()

def get_procurement(db: Session, procurement_id: int):
    return db.query(Procurement).filter(Procurement.id == procurement_id).first()

# Notification functions - ADD THESE FUNCTIONS
def create_notification(db: Session, notification_data: dict):
    """Create a new notification"""
    try:
        db_notification = Notification(
            title=notification_data["title"],
            message=notification_data["message"],
            notification_type=notification_data.get("notification_type", "info"),
            priority=notification_data.get("priority", "medium"),
            entity_type=notification_data.get("entity_type"),
            entity_id=notification_data.get("entity_id"),
            assigned_to=notification_data.get("assigned_to"),
            action_required=notification_data.get("action_required", True),
            created_by=notification_data.get("created_by")
        )
        
        db.add(db_notification)
        db.commit()
        db.refresh(db_notification)
        return db_notification
    except Exception as e:
        logger.error(f"Error creating notification: {str(e)}")
        raise

def get_notifications(db: Session, user_id: int = None, skip: int = 0, limit: int = 100):
    """Get notifications - if user_id provided, filter by assigned user"""
    query = db.query(Notification)
    
    if user_id:
        # Get notifications assigned to user or general notifications
        query = query.filter(
            (Notification.assigned_to == user_id) | 
            (Notification.assigned_to.is_(None))
        )
    
    return query.order_by(Notification.created_at.desc()).offset(skip).limit(limit).all()

def get_notification(db: Session, notification_id: int):
    """Get specific notification by ID"""
    return db.query(Notification).filter(Notification.id == notification_id).first()

def update_notification(db: Session, notification_id: int, update_data: dict):
    """Update notification (mark as read, add feedback, etc.)"""
    try:
        db_notification = db.query(Notification).filter(Notification.id == notification_id).first()
        if not db_notification:
            return None
        
        for key, value in update_data.items():
            if hasattr(db_notification, key):
                setattr(db_notification, key, value)
        
        db_notification.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_notification)
        return db_notification
    except Exception as e:
        logger.error(f"Error updating notification: {str(e)}")
        raise

def get_unread_notification_count(db: Session, user_id: int = None):
    """Get count of unread notifications"""
    query = db.query(Notification).filter(Notification.status == "unread")
    
    if user_id:
        query = query.filter(
            (Notification.assigned_to == user_id) | 
            (Notification.assigned_to.is_(None))
        )
    
    return query.count()

def create_risk_notifications(db: Session, transactions=None, procurements=None):
    """Automatically create notifications for risky items"""
    notifications_created = 0
    
    try:
        # Notifications for flagged transactions
        if transactions is None:
            transactions = db.query(Transaction).filter(Transaction.flagged == True).all()
        
        for txn in transactions:
            existing_notification = db.query(Notification).filter(
                Notification.entity_type == "transaction",
                Notification.entity_id == txn.id,
                Notification.status.in_(["unread", "read"])
            ).first()
            
            if not existing_notification:
                notification_data = {
                    "title": f"🚨 Flagged Transaction: {txn.transaction_id}",
                    "message": f"Transaction {txn.transaction_id} has been flagged for review. Amount: ${txn.transaction_amount:,.2f}. Reasons: {txn.fraud_reasons}",
                    "notification_type": "risk",
                    "priority": "high",
                    "entity_type": "transaction",
                    "entity_id": txn.id,
                    "action_required": True
                }
                create_notification(db, notification_data)
                notifications_created += 1
        
        # Notifications for high-risk procurements
        if procurements is None:
            procurements = db.query(Procurement).filter(Procurement.risk_level == "high").all()
        
        for proc in procurements:
            existing_notification = db.query(Notification).filter(
                Notification.entity_type == "procurement",
                Notification.entity_id == proc.id,
                Notification.status.in_(["unread", "read"])
            ).first()
            
            if not existing_notification:
                notification_data = {
                    "title": f"⚠️ High-Risk Procurement: {proc.title}",
                    "message": f"Procurement '{proc.title}' has been identified as high risk. Budget: ${proc.budget:,.2f}",
                    "notification_type": "risk",
                    "priority": "high",
                    "entity_type": "procurement",
                    "entity_id": proc.id,
                    "action_required": True
                }
                create_notification(db, notification_data)
                notifications_created += 1
        
        return notifications_created
    except Exception as e:
        logger.error(f"Error creating risk notifications: {str(e)}")
        return 0

def create_initial_sample_notifications(db: Session):
    """Create initial sample notifications when the application starts"""
    try:
        # Check if notifications already exist
        existing_notifications = db.query(Notification).count()
        if existing_notifications > 0:
            logger.info(f"Notifications already exist: {existing_notifications}")
            return
        
        sample_notifications = [
            {
                "title": "🚨 Flagged Transaction: TXN-2024-001",
                "message": "Transaction TXN-2024-001 for $15,000 has been flagged for suspicious activity. Possible duplicate payment detected.",
                "notification_type": "risk",
                "priority": "high",
                "entity_type": "transaction",
                "entity_id": 1,
                "action_required": True,
                "created_by": 1
            },
            {
                "title": "⚠️ High-Risk Procurement: Office Equipment",
                "message": "Procurement 'Office Equipment' with budget $75,000 has been identified as high risk. Requires additional approval.",
                "notification_type": "risk",
                "priority": "medium",
                "entity_type": "procurement", 
                "entity_id": 1,
                "action_required": True,
                "created_by": 1
            },
            {
                "title": "📊 Monthly Compliance Report",
                "message": "Monthly compliance report for October 2024 is ready for review. 95% compliance rate achieved.",
                "notification_type": "info",
                "priority": "medium",
                "action_required": False,
                "created_by": 1
            },
            {
                "title": "🔍 Suspicious Activity Detected",
                "message": "Multiple transactions to vendor 'ABC Supplies' detected within 24 hours. Total amount: $45,000",
                "notification_type": "risk",
                "priority": "high",
                "entity_type": "transaction",
                "entity_id": 2,
                "action_required": True,
                "created_by": 1
            },
            {
                "title": "✅ System Update Completed",
                "message": "System successfully updated to version 2.1.0. New fraud detection features are now active.",
                "notification_type": "info", 
                "priority": "low",
                "action_required": False,
                "created_by": 1
            }
        ]
        
        for notification_data in sample_notifications:
            try:
                db_notification = Notification(
                    title=notification_data["title"],
                    message=notification_data["message"],
                    notification_type=notification_data.get("notification_type", "info"),
                    priority=notification_data.get("priority", "medium"),
                    entity_type=notification_data.get("entity_type"),
                    entity_id=notification_data.get("entity_id"),
                    action_required=notification_data.get("action_required", False),
                    created_by=notification_data.get("created_by", 1),
                    status="unread"
                )
                db.add(db_notification)
            except Exception as e:
                logger.error(f"Error creating sample notification: {str(e)}")
                continue
        
        db.commit()
        logger.info(f"Created {len(sample_notifications)} sample notifications")
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating initial notifications: {str(e)}")