from sqlmodel import Session, select
from typing import List, Optional
import json
from ..db.models import User, Temple, Weapon, Fossil, Visit, HighScore, Feedback
from ..core.security import hash_password, verify_password

# ===============================================
# User CRUD Operations
# ===============================================

def get_user_by_email(session: Session, email: str) -> Optional[User]:
    """
    Finds a user by their email address, ignoring case.
    For example, "user@example.com" and "USER@EXAMPLE.COM" will be treated as the same.
    """
    # We'll normalize the email to lowercase to ensure our search is consistent.
    normalized_email = email.lower().strip()
    
    # Now, we'll look for an exact match on the normalized email.
    statement = select(User).where(User.email == normalized_email)
    return session.exec(statement).first()

def create_user(session: Session, email: str, password: str) -> User:
    """
    Creates a new user with a normalized email address.
    We store all emails in lowercase to keep things tidy.
    """
    # Let's normalize the email before we save it.
    normalized_email = email.lower().strip()
    
    hashed = hash_password(password)
    user = User(email=normalized_email, hashed_password=hashed)
    session.add(user)
    session.commit()
    session.refresh(user)
    return user

def authenticate_user(session: Session, email: str, password: str) -> Optional[User]:
    """Checks if a user's email and password are correct."""
    user = get_user_by_email(session, email)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user

def get_all_users(session: Session) -> List[User]:
    """Gets all users, sorted by creation date (newest first)."""
    statement = select(User).order_by(User.created_at.desc())
    return list(session.exec(statement).all())

def get_user_visits(session: Session, user_id: int) -> List[Visit]:
    """Gets all visits for a specific user."""
    statement = select(Visit).where(Visit.user_id == user_id).order_by(Visit.visited_at.desc())
    return list(session.exec(statement).all())

def get_user_quiz_scores(session: Session, user_id: int) -> List[HighScore]:
    """Gets all quiz/game scores for a specific user."""
    statement = select(HighScore).where(HighScore.user_id == user_id).order_by(HighScore.score.desc())
    return list(session.exec(statement).all())

def delete_user(session: Session, user_id: int) -> bool:
    """Deletes a user and their associated data."""
    user = session.get(User, user_id)
    if not user:
        return False
    
    # Delete associated visits
    visits_statement = select(Visit).where(Visit.user_id == user_id)
    visits = list(session.exec(visits_statement).all())
    for visit in visits:
        session.delete(visit)
    
    # Delete associated high scores
    scores_statement = select(HighScore).where(HighScore.user_id == user_id)
    scores = list(session.exec(scores_statement).all())
    for score in scores:
        session.delete(score)
    
    # Delete associated feedback
    feedback_statement = select(Feedback).where(Feedback.user_id == user_id)
    feedbacks = list(session.exec(feedback_statement).all())
    for feedback in feedbacks:
        session.delete(feedback)
    
    # Delete the user
    session.delete(user)
    session.commit()
    return True

# ===============================================
# Temple CRUD Operations
# ===============================================

def get_all_temples(session: Session) -> List[Temple]:
    """Retrieves all temples, sorted by dynasty."""
    statement = select(Temple).order_by(Temple.dynasty)
    return list(session.exec(statement).all())

def get_temple_by_id(session: Session, temple_id: int) -> Optional[Temple]:
    """Finds a single temple by its ID."""
    return session.get(Temple, temple_id)

def create_temple(session: Session, temple_data: dict) -> Temple:
    """Adds a new temple to the database."""
    temple = Temple(**temple_data)
    session.add(temple)
    session.commit()
    session.refresh(temple)
    return temple

def update_temple(session: Session, temple_id: int, temple_data: dict) -> Optional[Temple]:
    """Updates an existing temple."""
    temple = session.get(Temple, temple_id)
    if not temple:
        return None
    for key, value in temple_data.items():
        setattr(temple, key, value)
    session.add(temple)
    session.commit()
    session.refresh(temple)
    return temple

def delete_temple(session: Session, temple_id: int) -> bool:
    """Deletes a temple from the database."""
    temple = session.get(Temple, temple_id)
    if not temple:
        return False
    session.delete(temple)
    session.commit()
    return True

# ===============================================
# Weapon CRUD Operations
# ===============================================

def get_all_weapons(session: Session) -> List[Weapon]:
    """Gets all weapons, sorted by name."""
    statement = select(Weapon).order_by(Weapon.name)
    return list(session.exec(statement).all())

def get_weapon_by_id(session: Session, weapon_id: int) -> Optional[Weapon]:
    """Finds a single weapon by its ID."""
    return session.get(Weapon, weapon_id)

def create_weapon(session: Session, weapon_data: dict) -> Weapon:
    """Adds a new weapon to the database."""
    weapon = Weapon(**weapon_data)
    session.add(weapon)
    session.commit()
    session.refresh(weapon)
    return weapon

def update_weapon(session: Session, weapon_id: int, weapon_data: dict) -> Optional[Weapon]:
    """Updates an existing weapon."""
    weapon = session.get(Weapon, weapon_id)
    if not weapon:
        return None
    for key, value in weapon_data.items():
        setattr(weapon, key, value)
    session.add(weapon)
    session.commit()
    session.refresh(weapon)
    return weapon

def delete_weapon(session: Session, weapon_id: int) -> bool:
    """Deletes a weapon from the database."""
    weapon = session.get(Weapon, weapon_id)
    if not weapon:
        return False
    session.delete(weapon)
    session.commit()
    return True

# ===============================================
# Fossil CRUD Operations
# ===============================================

def get_all_fossils(session: Session) -> List[Fossil]:
    """Retrieves all fossils, sorted by era."""
    statement = select(Fossil).order_by(Fossil.era)
    return list(session.exec(statement).all())

def get_fossil_by_id(session: Session, fossil_id: int) -> Optional[Fossil]:
    """Finds a single fossil by its ID."""
    return session.get(Fossil, fossil_id)

def create_fossil(session: Session, fossil_data: dict, user_id: int) -> Fossil:
    """Adds a new fossil to the database."""
    # Convert plain text description to JSON format for database storage
    # The database expects JSON, but we accept plain text from the API
    fossil_data_copy = fossil_data.copy()
    if 'description' in fossil_data_copy and isinstance(fossil_data_copy['description'], str):
        # If it's already a JSON string, parse it first, otherwise use as-is
        try:
            # Try to parse as JSON first (in case it's already JSON)
            json.loads(fossil_data_copy['description'])
            # If successful, it's already valid JSON, use as-is
        except (json.JSONDecodeError, TypeError):
            # If not valid JSON, convert plain text to JSON string
            # Store as a JSON string value (wrapped in quotes)
            fossil_data_copy['description'] = json.dumps(fossil_data_copy['description'])
    
    fossil = Fossil(**fossil_data_copy, updated_by=user_id)
    session.add(fossil)
    session.commit()
    session.refresh(fossil)
    return fossil

def update_fossil(session: Session, fossil_id: int, fossil_data: dict, user_id: int) -> Optional[Fossil]:
    """Updates an existing fossil."""
    fossil = session.get(Fossil, fossil_id)
    if not fossil:
        return None
    
    # Convert plain text description to JSON format for database storage
    fossil_data_copy = fossil_data.copy()
    if 'description' in fossil_data_copy and isinstance(fossil_data_copy['description'], str):
        # If it's already a JSON string, parse it first, otherwise use as-is
        try:
            # Try to parse as JSON first (in case it's already JSON)
            json.loads(fossil_data_copy['description'])
            # If successful, it's already valid JSON, use as-is
        except (json.JSONDecodeError, TypeError):
            # If not valid JSON, convert plain text to JSON string
            # Store as a JSON string value (wrapped in quotes)
            fossil_data_copy['description'] = json.dumps(fossil_data_copy['description'])
    
    for key, value in fossil_data_copy.items():
        setattr(fossil, key, value)
    setattr(fossil, "updated_by", user_id)
    session.add(fossil)
    session.commit()
    session.refresh(fossil)
    return fossil

def delete_fossil(session: Session, fossil_id: int) -> bool:
    """Deletes a fossil from the database."""
    fossil = session.get(Fossil, fossil_id)
    if not fossil:
        return False
    session.delete(fossil)
    session.commit()
    return True

# ===============================================
# Visit CRUD Operations
# ===============================================

def create_visit(session: Session, user_id: int, room_visited: str) -> Visit:
    """Records a visit to a specific room."""
    visit = Visit(user_id=user_id, room_visited=room_visited)
    session.add(visit)
    session.commit()
    session.refresh(visit)
    return visit

def get_visit_stats(session: Session, user_id: Optional[int] = None) -> dict:
    """Gets comprehensive visit statistics including unique users, frequent users, and login times."""
    if user_id:
        statement = select(Visit).where(Visit.user_id == user_id)
        visits = list(session.exec(statement).all())
        users_statement = select(User).where(User.id == user_id)
        all_users = list(session.exec(users_statement).all())
    else:
        statement = select(Visit)
        visits = list(session.exec(statement).all())
        all_users = get_all_users(session)
    
    # Basic stats
    total_visits = len(visits)
    unique_user_ids = set(visit.user_id for visit in visits)
    unique_users_count = len(unique_user_ids)
    
    # Room statistics
    room_counts = {}
    for visit in visits:
        room_counts[visit.room_visited] = room_counts.get(visit.room_visited, 0) + 1
    
    # User visit frequency (frequent users)
    user_visit_counts = {}
    for visit in visits:
        user_visit_counts[visit.user_id] = user_visit_counts.get(visit.user_id, 0) + 1
    
    # Get top 10 frequent users with their emails
    frequent_users = []
    sorted_users = sorted(user_visit_counts.items(), key=lambda x: x[1], reverse=True)[:10]
    for user_id, visit_count in sorted_users:
        user = session.get(User, user_id)
        if user:
            frequent_users.append({
                "user_id": user_id,
                "email": user.email,
                "visit_count": visit_count
            })
    
    # Calculate average duration using actual login/logout times
    # Use session_duration from user model (updated on logout)
    user_durations = []
    for user in all_users:
        if user.session_duration and user.session_duration > 0:
            user_durations.append(user.session_duration)
    
    avg_duration = sum(user_durations) / len(user_durations) if user_durations else 0
    
    # Get unique users list with their details
    unique_users_list = []
    for user_id in unique_user_ids:
        user = session.get(User, user_id)
        if user:
            user_visits_count = user_visit_counts.get(user_id, 0)
            user_visits_for_user = [v for v in visits if v.user_id == user_id]
            unique_users_list.append({
                "user_id": user_id,
                "email": user.email,
                "visit_count": user_visits_count,
                "last_visit": max([v.visited_at for v in user_visits_for_user]).isoformat() if user_visits_for_user else None,
                "session_duration": round(user.session_duration or 0.0, 2),
                "last_login": user.last_login.isoformat() if user.last_login else None,
                "last_logout": user.last_logout.isoformat() if user.last_logout else None
            })
    
    return {
        "total_visits": total_visits,
        "unique_users": unique_users_count,
        "average_duration": round(avg_duration, 2),
        "room_statistics": room_counts,
        "frequent_users": frequent_users,
        "unique_users_list": unique_users_list
    }

# ===============================================
# High Score CRUD Operations
# ===============================================

def create_high_score(session: Session, user_id: int, score: int, game_mode: str) -> HighScore:
    """Records a new high score."""
    high_score = HighScore(user_id=user_id, score=score, game_mode=game_mode)
    session.add(high_score)
    session.commit()
    session.refresh(high_score)
    return high_score

def get_leaderboard(session: Session, game_mode: Optional[str] = None, limit: int = 10) -> List[dict]:
    """Gets the top scores with user information, optionally filtered by game mode."""
    if game_mode:
        statement = select(HighScore).where(HighScore.game_mode == game_mode).order_by(HighScore.score.desc()).limit(limit)
    else:
        statement = select(HighScore).order_by(HighScore.score.desc()).limit(limit)
    scores = list(session.exec(statement).all())
    
    # Join with users to get email/username
    leaderboard_data = []
    for score in scores:
        user = session.get(User, score.user_id)
        leaderboard_data.append({
            "id": score.id,
            "user_id": score.user_id,
            "user_email": user.email if user else "Unknown",
            "score": score.score,
            "game_mode": score.game_mode,
            "achieved_at": score.achieved_at
        })
    
    return leaderboard_data

def get_user_high_scores(session: Session, user_id: int) -> List[HighScore]:
    """Gets all high scores for a specific user."""
    statement = select(HighScore).where(HighScore.user_id == user_id).order_by(HighScore.score.desc())
    return list(session.exec(statement).all())

# ===============================================
# Feedback CRUD Operations
# ===============================================

def create_feedback(session: Session, user_id: int, rating: int, message: str) -> Feedback:
    """Records user feedback."""
    feedback = Feedback(user_id=user_id, rating=rating, message=message)
    session.add(feedback)
    session.commit()
    session.refresh(feedback)
    return feedback

def get_all_feedback(session: Session, limit: int = 50) -> List[dict]:
    """Gets recent feedback with user information, sorted by most recent first."""
    statement = select(Feedback).order_by(Feedback.submitted_at.desc()).limit(limit)
    feedbacks = list(session.exec(statement).all())
    
    # Join with users to get email
    feedback_data = []
    for feedback in feedbacks:
        user = session.get(User, feedback.user_id)
        feedback_data.append({
            "id": feedback.id,
            "user_id": feedback.user_id,
            "user_email": user.email if user else "Unknown",
            "rating": feedback.rating,
            "message": feedback.message,
            "submitted_at": feedback.submitted_at
        })
    
    return feedback_data

