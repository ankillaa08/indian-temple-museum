"""
Simple script to create/verify admin user without Unicode characters.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlmodel import Session, select
from app.db.models import User
from app.core.security import verify_password, hash_password
from app.core.database import initialize_engine, create_db_and_tables

def setup_admin():
    """Creates or verifies admin user exists."""
    
    ADMIN_EMAIL = "admin@museum.com"
    ADMIN_PASSWORD = "admin123"
    
    try:
        engine = initialize_engine()
        create_db_and_tables()
        
        with Session(engine) as session:
            admin_user = session.exec(
                select(User).where(User.email == ADMIN_EMAIL.lower())
            ).first()
            
            if not admin_user:
                print(f"Creating admin user: {ADMIN_EMAIL}")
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
                print("Admin user created successfully!")
            else:
                print(f"Admin user already exists: {admin_user.email}")
                if not admin_user.is_admin:
                    print("Updating user to admin status...")
                    admin_user.is_admin = True
                    session.add(admin_user)
                    session.commit()
                    print("User updated to admin!")
            
            # Verify password works
            if verify_password(ADMIN_PASSWORD, admin_user.hashed_password):
                print("Password verification: OK")
            else:
                print("Password verification failed. Resetting password...")
                admin_user.hashed_password = hash_password(ADMIN_PASSWORD)
                session.add(admin_user)
                session.commit()
                print("Password reset complete!")
            
            print(f"\nAdmin credentials:")
            print(f"  Email: {ADMIN_EMAIL}")
            print(f"  Password: {ADMIN_PASSWORD}")
            return True
            
    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = setup_admin()
    sys.exit(0 if success else 1)

