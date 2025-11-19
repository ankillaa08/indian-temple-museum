# 🚀 QUICK START GUIDE

### 1️⃣ Backend Setup (5 minutes)
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
```

**Edit `.env` file:**
```env
MYSQL_PASSWORD=their_mysql_password
```

```bash
python create_admin.py
uvicorn app.main:app --reload
```

✅ Backend runs on: http://localhost:8000

---

### 2️⃣ Frontend Setup (3 minutes)
```bash
cd frontend
npm install
npm run dev
```

✅ Frontend runs on: http://localhost:5173

---

### 3️⃣ Login as Admin
- URL: http://localhost:5173
- Email: `admin@museum.com`
- Password: `admin123`

---

## ✅ Verification Checklist
- [ ] MySQL running on port 3306
- [ ] Backend running on port 8000
- [ ] Frontend running on port 5173
- [ ] Can login as admin
- [ ] Admin dashboard shows 65 temples, 15 weapons, 8 fossils

---

## 📁 What's Included
- ✅ 65 Temples (images + audio + 3D models)
- ✅ 15 Weapons (images + audio + 3D models)
- ✅ 8 Fossils (images + audio + 3D models)
- ✅ Complete admin dashboard
- ✅ User authentication system
- ✅ Quiz & gamification features
- ✅ Visit tracking & analytics

---

## 🆘 Common Issues

**MySQL Connection Failed:**
- Check MySQL is running
- Update password in `backend/.env`

**Port Already in Use:**
```bash
# Backend: use different port
uvicorn app.main:app --reload --port 8001

# Frontend: Vite will auto-suggest alternative
```

**Module Not Found:**
```bash
# Backend
pip install -r requirements.txt

# Frontend  
npm install
```

---

📖 **Full documentation:** See `SETUP_GUIDE.md`
