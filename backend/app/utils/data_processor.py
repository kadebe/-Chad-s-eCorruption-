import pandas as pd
import numpy as np
from datetime import datetime

def process_financial_data(df):
    """Process and clean financial transaction data from CSV"""
    
    # Standardize column names if needed
    column_mapping = {
        'Customer_ID': 'customer_id',
        'Customer_Name': 'customer_name',
        'Gender': 'gender',
        'Age': 'age',
        'State': 'state',
        'City': 'city',
        'Bank_Branch': 'bank_branch',
        'Account_Type': 'account_type',
        'Transaction_ID': 'transaction_id',
        'Transaction_Date': 'transaction_date',
        'Transaction_Time': 'transaction_time',
        'Transaction_Amount': 'transaction_amount',
        'Merchant_ID': 'merchant_id',
        'Transaction_Type': 'transaction_type',
        'Merchant_Category': 'merchant_category',
        'Account_Balance': 'account_balance',
        'Transaction_Device': 'transaction_device',
        'Transaction_Location': 'transaction_location',
        'Device_Type': 'device_type',
        'Is_Fraud': 'is_fraud',
        'Transaction_Currency': 'transaction_currency',
        'Customer_Contact': 'customer_contact',
        'Transaction_Description': 'transaction_description',
        'Customer_Email': 'customer_email'
    }
    
    df.rename(columns=column_mapping, inplace=True)
    
    # Convert date and time columns
    if 'transaction_date' in df.columns:
        df['transaction_date'] = pd.to_datetime(df['transaction_date'], errors='coerce')
    
    # Create datetime column if both date and time are available
    if 'transaction_date' in df.columns and 'transaction_time' in df.columns:
        df['transaction_datetime'] = pd.to_datetime(
            df['transaction_date'].astype(str) + ' ' + df['transaction_time'].astype(str),
            errors='coerce'
        )
    
    # Convert numeric columns
    numeric_columns = ['age', 'transaction_amount', 'account_balance']
    for col in numeric_columns:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce')
    
    # Convert Is_Fraud to boolean if it exists
    if 'is_fraud' in df.columns:
        df['is_fraud'] = df['is_fraud'].astype(bool)
    
    # Clean text columns
    text_columns = ['customer_name', 'state', 'city', 'bank_branch', 'account_type', 
                   'merchant_id', 'transaction_type', 'merchant_category', 'transaction_device',
                   'transaction_location', 'device_type', 'transaction_currency',
                   'transaction_description']
    
    for col in text_columns:
        if col in df.columns:
            df[col] = df[col].astype(str).str.strip()
    
    return df