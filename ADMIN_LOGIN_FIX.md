# Admin Login Issue - Fix Guide

## Problem
Unable to login to admin page with "Invalid credentials. Please try again." error.

## Root Causes
1. Admin user may not exist in the database
2. Password verification may be failing
3. Backend server may not be running
4. Database connection issues

## Solutions Applied

### 1. Fixed Frontend Issues
- ✅ Removed undefined `updateLastActivity()` function call
- ✅ Improved error handling in login function
- ✅ Added better error messages for network issues

### 2. Improved Backend Login
- ✅ Added `is_active` check to login endpoint
- ✅ Removed Unicode characters from debug logs (Windows compatibility)
- ✅ Better error messages

### 3. Created Admin Setup Script
- Created `backend/setup_admin.py` to create/verify admin user

## Steps to Fix

### Step 1: Ensure Admin User Exists

Run the setup script to create/verify the admin user:

```bash
cd backend
python setup_admin.py
```

This will:
- Create the admin user if it doesn't exist
- Verify the password works
- Update user to admin status if needed
- Reset password if verification fails

**Default Admin Credentials:**
- Email: `admin@museum.com`
- Password: `admin123`

### Step 2: Verify Backend is Running

Make sure the backend server is running:

```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

You should see:
- Database connection messages
- "Application startup complete"

### Step 3: Check Backend Logs

When you try to login, check the backend console for:
- "Login attempt for: admin@museum.com"
- "User found: True/False"
- "Password valid: True/False"
- Any error messages

### Step 4: Test Login

1. Open the frontend: http://localhost:5174
2. Click Login
3. Enter:
   - Email: `admin@museum.com`
   - Password: `admin123`
4. Click "Login to Museum"

### Step 5: Access Admin Dashboard

After successful login:
- Navigate to: http://localhost:5174/admin
- Or look for an admin link in the UI

## Troubleshooting

### If login still fails:

1. **Check Database Connection**
   - Ensure MySQL is running
   - Verify credentials in `backend/app/core/database.py`
   - Default: user=`root`, password=`root`, host=`localhost`, port=`3306`

2. **Verify Admin User in Database**
   ```sql
   SELECT email, is_admin, is_active FROM users WHERE email = 'admin@museum.com';
   ```
   Should show:
   - email: `admin@museum.com`
   - is_admin: `1` (or `True`)
   - is_active: `1` (or `True`)

3. **Check Backend Logs**
   - Look for error messages in the console
   - Check if database queries are executing

4. **Reset Admin Password**
   - Run `python setup_admin.py` again
   - Or manually update in database:
   ```python
   from app.core.security import hash_password
   # Use this to hash a new password
   ```

5. **Network Issues**
   - Ensure frontend can reach backend at `http://localhost:8000`
   - Check browser console for CORS or network errors
   - Verify API_BASE_URL in `frontend/src/services/api.ts`

## Files Modified

1. `frontend/src/contexts/AuthContext.tsx` - Fixed login function
2. `backend/app/api/auth.py` - Added is_active check, improved logging
3. `backend/setup_admin.py` - New script to create/verify admin user

## Additional Notes

- The login endpoint normalizes emails to lowercase
- Passwords are hashed using bcrypt
- Admin status is checked when accessing `/admin` routes
- Session tokens expire after 1 year (or on logout)

