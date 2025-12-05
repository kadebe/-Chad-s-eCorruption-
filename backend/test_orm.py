# test_orm_fixed.py
from database import SessionLocal
import models


def test_orm_fixed():
    """Test if ORM is working after fix"""
    db = SessionLocal()

    try:
        print("Testing ORM after fix...")

        # Test customers
        customers_count = db.query(models.Customer).count()
        print(f"Customers count: {customers_count}")

        if customers_count > 0:
            first_customer = db.query(models.Customer).first()
            print(f"First customer ID: {first_customer.id}")
            print(f"First customer name: {first_customer.customer_name}")

        # Test merchants
        merchants_count = db.query(models.Merchant).count()
        print(f"Merchants count: {merchants_count}")

        if merchants_count > 0:
            first_merchant = db.query(models.Merchant).first()
            print(f"First merchant ID: {first_merchant.id}")
            print(f"First merchant name: {first_merchant.merchant_name}")

        # Test transactions
        transactions_count = db.query(models.Transaction).count()
        print(f"Transactions count: {transactions_count}")

        if transactions_count > 0:
            first_transaction = db.query(models.Transaction).first()
            print(f"First transaction ID: {first_transaction.id}")
            print(
                f"First transaction amount: {first_transaction.transaction_amount}")

        print("✓ ORM is working correctly!")

    except Exception as e:
        print(f"✗ ORM test failed: {e}")
        import traceback
        traceback.print_exc()

    finally:
        db.close()


if __name__ == "__main__":
    test_orm_fixed()
