"""
Script to check if admin user exists and test login.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlmodel import Session, select
from app.db.models import User
from app.core.security import verify_password, hash_password
from app.core.database import initialize_engine, create_db_and_tables

def check_admin():
    """Checks if admin user exists and tests password."""
    
    ADMIN_EMAIL = "admin@museum.com"
    ADMIN_PASSWORD = "admin123"
    
    print("\n" + "="*80)
    print("ADMIN USER CHECK")
    print("="*80)
    
    try:
        # Initialize database connection
        engine = initialize_engine()
        create_db_and_tables()
        
        with Session(engine) as session:
            # Check if admin user exists
            print(f"\nChecking for admin user: {ADMIN_EMAIL}")
            admin_user = session.exec(
                select(User).where(User.email == ADMIN_EMAIL.lower())
            ).first()
            
            if not admin_user:
                print(f"ERROR: Admin user '{ADMIN_EMAIL}' does not exist!")
                print("\nCreating admin user now...")
                
                hashed_password = hash_password(ADMIN_PASSWORD)
                admin_user = User(
                    email=ADMIN_EMAIL.lower(),
                    hashed_password=hashed_password,
                    is_admin=True,
                    is_active=True
                )
                
                session.add(admin_user)
                session.commit()
                session.refresh(admin_user)
                
                print(f"SUCCESS: Admin user created!")
            else:
                print(f"SUCCESS: Admin user found!")
                print(f"  Email: {admin_user.email}")
                print(f"  Admin Status: {admin_user.is_admin}")
                print(f"  Active Status: {admin_user.is_active}")
                print(f"  Created: {admin_user.created_at}")
            
            # Test password verification
            print(f"\nTesting password verification...")
            password_valid = verify_password(ADMIN_PASSWORD, admin_user.hashed_password)
            
            if password_valid:
                print("SUCCESS: Password verification works!")
            else:
                print("ERROR: Password verification failed!")
                print("Resetting password...")
                admin_user.hashed_password = hash_password(ADMIN_PASSWORD)
                session.add(admin_user)
                session.commit()
                print("Password reset complete!")
            
            print("\n" + "="*80)
            print("Admin credentials:")
            print(f"  Email: {ADMIN_EMAIL}")
            print(f"  Password: {ADMIN_PASSWORD}")
            print("="*80 + "\n")
            
    except Exception as e:
        print(f"\nERROR: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    return True

if __name__ == "__main__":
    success = check_admin()
    sys.exit(0 if success else 1)

