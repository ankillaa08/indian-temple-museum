import os
from fastapi.testclient import TestClient

# Use default DB from .env (MySQL) – the project is configured by default for MySQL.
# If you want to test with SQLite locally, set DB URL externally before running the script.
os.environ['DATABASE_URL'] = 'mysql+pymysql://root:root@localhost:3306/temple_museum'
print('DEBUG: Using DATABASE_URL ->', os.environ['DATABASE_URL'])

# Make sure the app is imported after DATABASE_URL is set
from app.main import app

client = TestClient(app)

# Ensure admin user exists in DB before testing
try:
    import setup_admin
    setup_admin.setup_admin()
except Exception:
    # Older environments may not have setup_admin accessible on path
    # We ignore failures here and let the test try to login; it will fail if there's no admin
    pass

def test_admin_login_and_admin_endpoints():
    # Try admin login
    login_resp = client.post("/api/v1/auth/login", json={
        "email": "admin@museum.com",
        "password": "admin123",
    })
    assert login_resp.status_code == 200, f"Login failed: {login_resp.text}"

    token = login_resp.json().get("access_token")
    assert token, "No access token returned"

    # Use token to access an admin endpoint
    headers = {"Authorization": f"Bearer {token}"}
    stats_resp = client.get("/api/v1/admin/visits/stats", headers=headers)
    assert stats_resp.status_code == 200, f"Admin stats access failed: {stats_resp.text}"

    users_resp = client.get("/api/v1/admin/users", headers=headers)
    assert users_resp.status_code == 200, f"Admin users access failed: {users_resp.text}"

    # Ensure 403 for non-admin (create a new user and try login)
    # Register a normal user and try admin endpoint
    client.post("/api/v1/auth/register", json={"email": "normal@example.com", "password": "pass123"})
    login_normal = client.post("/api/v1/auth/login", json={"email": "normal@example.com", "password": "pass123"})
    assert login_normal.status_code == 200
    token_normal = login_normal.json().get("access_token")

    headers_normal = {"Authorization": f"Bearer {token_normal}"}
    forbidden_resp = client.get("/api/v1/admin/visits/stats", headers=headers_normal)
    assert forbidden_resp.status_code == 403, f"Non-admin should be forbidden, got: {forbidden_resp.status_code}"


if __name__ == "__main__":
    test_admin_login_and_admin_endpoints()
    print("✅ Admin authentication test passed")
