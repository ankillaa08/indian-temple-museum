🔐 Admin Credentials

 Email:    admin@museum.com
 Password: admin123


🚀 How to Access Admin Dashboard
1.Open your browser and go to: http://localhost:5174

2.Login with the credentials above

3.Navigate to Admin Dashboard:
    Direct URL: http://localhost:5174/admin
    Or click your profile if there's an admin link
You'll see 6 tabs:

    🕌 Temples - Add/Edit/Delete temples
    ⚔️ Weapons - Add/Edit/Delete weapons
    🦴 Fossils - Add/Edit/Delete fossils
    📊 Analytics - View visit statistics
    🏆 Leaderboard - View top quiz scores
    💬 Feedback - View user feedback
    🔄 To Create Additional Admin Users

If you need more admin accounts, run:
cd backend
python create_admin.py

Or manually update a user in the database:
UPDATE users SET is_admin = 1 WHERE email = 'youremail@example.com';

⚠️ Security Note
Change the default password after your first login! You can do this by:

    1.Registering a new user from the frontend
    2.Manually updating the password in the database
    3.Or modifying the create_admin.py script before running it
