import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from datetime import datetime, timedelta

def detect_anomalies(df):
    """Detect anomalous transactions in the financial data"""
    
    anomalies = pd.DataFrame()
    
    # 1. Large transaction amount detection
    if 'transaction_amount' in df.columns:
        Q1 = df['transaction_amount'].quantile(0.25)
        Q3 = df['transaction_amount'].quantile(0.75)
        IQR = Q3 - Q1
        large_transactions = df[df['transaction_amount'] > Q3 + 3 * IQR]  # More sensitive threshold
        if not large_transactions.empty:
            large_transactions['anomaly_type'] = 'Unusually Large Transaction'
            large_transactions['anomaly_score'] = (
                (large_transactions['transaction_amount'] - Q3) / IQR
            ).round(2)
            anomalies = pd.concat([anomalies, large_transactions])
    
    # 2. Rapid successive transactions detection
    if 'customer_id' in df.columns and 'transaction_datetime' in df.columns:
        df_sorted = df.sort_values(['customer_id', 'transaction_datetime'])
        time_diff = df_sorted.groupby('customer_id')['transaction_datetime'].diff()
        rapid_transactions = df_sorted[time_diff < timedelta(minutes=30)]
        if not rapid_transactions.empty:
            rapid_transactions['anomaly_type'] = 'Rapid Successive Transactions'
            rapid_transactions['anomaly_score'] = 1.0
            anomalies = pd.concat([anomalies, rapid_transactions])
    
    # 3. Unusual location patterns
    if all(col in df.columns for col in ['customer_id', 'transaction_location']):
        # Find customers transacting in unusual locations
        customer_locations = df.groupby('customer_id')['transaction_location'].nunique()
        unusual_customers = customer_locations[customer_locations > 3].index
        location_anomalies = df[df['customer_id'].isin(unusual_customers)]
        if not location_anomalies.empty:
            location_anomalies['anomaly_type'] = 'Unusual Location Pattern'
            location_anomalies['anomaly_score'] = 0.8
            anomalies = pd.concat([anomalies, location_anomalies])
    
    # 4. Unusual time patterns (transactions outside normal hours)
    if 'transaction_datetime' in df.columns:
        night_transactions = df[
            (df['transaction_datetime'].dt.hour < 6) | 
            (df['transaction_datetime'].dt.hour > 22)
        ]
        if not night_transactions.empty:
            night_transactions['anomaly_type'] = 'Unusual Transaction Time'
            night_transactions['anomaly_score'] = 0.7
            anomalies = pd.concat([anomalies, night_transactions])
    
    # 5. Machine learning approach for complex patterns
    if len(df) > 50 and all(col in df.columns for col in ['transaction_amount', 'age', 'account_balance']):
        # Prepare features for isolation forest
        features = df[['transaction_amount', 'age', 'account_balance']].copy()
        
        # Add time-based features
        if 'transaction_datetime' in df.columns:
            features['hour_of_day'] = df['transaction_datetime'].dt.hour
            features['day_of_week'] = df['transaction_datetime'].dt.dayofweek
        
        # Add categorical features if available
        if 'transaction_type' in df.columns:
            transaction_type_dummies = pd.get_dummies(df['transaction_type'], prefix='type')
            features = pd.concat([features, transaction_type_dummies], axis=1)
        
        # Handle missing values
        features = features.fillna(0)
        
        # Scale features
        scaler = StandardScaler()
        scaled_features = scaler.fit_transform(features)
        
        # Train isolation forest
        clf = IsolationForest(contamination=0.1, random_state=42)
        predictions = clf.fit_predict(scaled_features)
        anomaly_scores = clf.decision_function(scaled_features)
        
        # Get anomalies
        ml_anomalies = df[predictions == -1].copy()
        if not ml_anomalies.empty:
            ml_anomalies['anomaly_type'] = 'ML-Detected Pattern'
            ml_anomalies['anomaly_score'] = (-anomaly_scores[predictions == -1]).round(2)
            anomalies = pd.concat([anomalies, ml_anomalies])
    
    # Remove duplicates if a transaction was flagged by multiple methods
    if not anomalies.empty:
        anomalies = anomalies.drop_duplicates(subset=['transaction_id'], keep='first')
    
    return anomalies