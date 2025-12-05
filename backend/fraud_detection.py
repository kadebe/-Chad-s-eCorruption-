from datetime import datetime, timedelta
from collections import defaultdict
import logging
import re

logger = logging.getLogger(__name__)

def detect_fraudulent_transactions(transactions):
    """
    Comprehensive fraud detection for transactions
    Returns list of flagged transactions with reasons
    """
    flagged_transactions = []
    
    # Group transactions by vendor/payee for duplicate detection
    vendor_transactions = defaultdict(list)
    for txn in transactions:
        if txn.payee:
            vendor_transactions[txn.payee.lower()].append(txn)
    
    for txn in transactions:
        fraud_reasons = []
        
        # 1. Duplicate Payments detection
        fraud_reasons.extend(detect_duplicate_payments(txn, vendor_transactions))
        
        # 2. Round Number Transactions
        fraud_reasons.extend(detect_round_number_transactions(txn))
        
        # 3. After-Hours Activity
        fraud_reasons.extend(detect_after_hours_activity(txn))
        
        # 4. Threshold Avoidance
        fraud_reasons.extend(detect_threshold_avoidance(txn))
        
        # 5. Unusual Amounts (compared to vendor average)
        fraud_reasons.extend(detect_unusual_amounts(txn, vendor_transactions))
        
        if fraud_reasons:
            # Create a copy of the transaction with fraud reasons
            flagged_txn = {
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
                'fraud_reasons': fraud_reasons,
                'fraud_score': len(fraud_reasons),
                'user_id': txn.user_id,
                'created_at': txn.created_at
            }
            flagged_transactions.append(flagged_txn)
    
    return flagged_transactions

def detect_duplicate_payments(transaction, vendor_transactions):
    """Detect duplicate payments to same vendor"""
    reasons = []
    if not transaction.payee:
        return reasons
    
    vendor_txns = vendor_transactions[transaction.payee.lower()]
    
    # Check for same amount within 7 days
    for other_txn in vendor_txns:
        if (other_txn.id != transaction.id and 
            other_txn.transaction_amount == transaction.transaction_amount and
            abs((other_txn.transaction_date - transaction.transaction_date).days) <= 7):
            reasons.append(f"Duplicate payment: Same amount ({transaction.transaction_amount}) "
                          f"to {transaction.payee} within 7 days")
            break
    
    return reasons

def detect_round_number_transactions(transaction):
    """Detect round number transactions"""
    reasons = []
    amount = transaction.transaction_amount
    
    # Check for round numbers (ending with .00)

    
    # Check for excessive round numbers
    if amount >= 100000 :
        reasons.append(f"Large round number: {amount:.0f} (multiple of 1000)")
    
    return reasons

def detect_after_hours_activity(transaction):
    """Detect transactions outside business hours"""
    reasons = []
    if not transaction.transaction_date:
        return reasons
    
    transaction_time = transaction.transaction_date
    hour = transaction_time.hour
    weekday = transaction_time.weekday()  # 0=Monday, 6=Sunday
    
    # Business hours: 8 AM to 6 PM, Monday to Friday
    if hour < 8 or hour > 18:
        reasons.append(f"After-hours transaction: {hour:02d}:00")
    
    if weekday >= 5:  # Saturday or Sunday
        reasons.append(f"Weekend transaction: {transaction_time.strftime('%A')}")
    
    return reasons

def detect_threshold_avoidance(transaction):
    """Detect threshold avoidance patterns"""
    reasons = []
    amount = transaction.transaction_amount
    
    # Common approval thresholds to check
    thresholds = [10000, 25000, 50000, 100000, 250000, 500000]
    
    for threshold in thresholds:
        if 0.95 * threshold <= amount < threshold:
            reasons.append(f"Threshold avoidance: {amount:.2f} (just below {threshold})")
            break
    
    return reasons

def detect_unusual_amounts(transaction, vendor_transactions):
    """Detect unusually high amounts compared to vendor average"""
    reasons = []
    if not transaction.payee:
        return reasons
    
    vendor_txns = vendor_transactions[transaction.payee.lower()]
    
    if len(vendor_txns) > 3:  # Need enough data for comparison
        amounts = [t.transaction_amount for t in vendor_txns if t.id != transaction.id]
        avg_amount = sum(amounts) / len(amounts) if amounts else 0
        
        if avg_amount > 0 and transaction.transaction_amount > 3 * avg_amount:
            reasons.append(f"Unusual amount: {transaction.transaction_amount:.2f} "
                          f"(3x above vendor average: {avg_amount:.2f})")
    
    return reasons

# Add this function to automatically flag transactions
def auto_flag_transactions(db, transaction):
    """Automatically flag transactions based on fraud detection"""
    fraud_reasons = []
    
    # Apply individual detection methods
    fraud_reasons.extend(detect_round_number_transactions(transaction))
    fraud_reasons.extend(detect_after_hours_activity(transaction))
    fraud_reasons.extend(detect_threshold_avoidance(transaction))
    
    # For vendor-specific checks, we need to query similar transactions
    if transaction.payee:
        similar_txns = db.query(type(transaction)).filter(
            type(transaction).payee == transaction.payee,
            type(transaction).id != transaction.id
        ).all()
        
        vendor_txns_dict = {transaction.payee.lower(): similar_txns + [transaction]}
        fraud_reasons.extend(detect_duplicate_payments(transaction, vendor_txns_dict))
        fraud_reasons.extend(detect_unusual_amounts(transaction, vendor_txns_dict))
    
    return fraud_reasons