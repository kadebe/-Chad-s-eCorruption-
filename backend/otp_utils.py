import random
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta
import secrets
from fastapi import HTTPException
import os

# Email configuration (update with your SMTP settings)
SMTP_SERVER = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
SMTP_PORT = int(os.getenv('SMTP_PORT', 587))
EMAIL_ADDRESS = os.getenv('EMAIL_ADDRESS', 'pakatisaintpatrick@gmail.com')
EMAIL_PASSWORD = os.getenv('EMAIL_PASSWORD', 'pzss ltlr wzxr ooey')

# In-memory storage for OTPs (use Redis in production)
otp_storage = {}

def generate_otp(email: str, length: int = 6) -> str:
    """Generate a secure OTP and store it"""
    otp = ''.join([str(random.randint(0, 9)) for _ in range(length)])
    expiration = datetime.now() + timedelta(minutes=10)  # OTP valid for 10 minutes
    
    otp_storage[email] = {
        'otp': otp,
        'expiration': expiration,
        'verified': False
    }
    
    return otp

def send_otp_email(email: str, otp: str) -> bool:
    """Send OTP via email"""
    try:
        msg = MIMEMultipart()
        msg['From'] = EMAIL_ADDRESS
        msg['To'] = email
        msg['Subject'] = 'Your OTP for e-Corruption Signup'
        
        body = f"""
        <h2>e-Corruption - Email Verification</h2>
        <p>Your OTP for account verification is: <strong>{otp}</strong></p>
        <p>This OTP will expire in 10 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
        """
        
        msg.attach(MIMEText(body, 'html'))
        
        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls()
            server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
            server.send_message(msg)
        
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False

def verify_otp(email: str, otp: str) -> bool:
    """Verify OTP for given email"""
    if email not in otp_storage:
        return False
    
    stored_data = otp_storage[email]
    
    # Check if OTP has expired
    if datetime.now() > stored_data['expiration']:
        del otp_storage[email]  # Clean up expired OTP
        return False
    
    # Check if OTP matches
    if stored_data['otp'] == otp:
        stored_data['verified'] = True
        return True
    
    return False

def is_email_verified(email: str) -> bool:
    """Check if email has been verified"""
    return email in otp_storage and otp_storage[email].get('verified', False)

def cleanup_expired_otps():
    """Clean up expired OTPs"""
    current_time = datetime.now()
    emails_to_remove = []
    
    for email, data in otp_storage.items():
        if current_time > data['expiration']:
            emails_to_remove.append(email)
    
    for email in emails_to_remove:
        del otp_storage[email]