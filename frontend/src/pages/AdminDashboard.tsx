import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI, userAPI, contentAPI } from '../services/api';
import { Temple, Weapon, Fossil, HighScore, Feedback, User, Visit } from '../types';
import { useAuth } from '../contexts/AuthContext';
import './AdminDashboard.css';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout: authLogout } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'temples' | 'weapons' | 'fossils' | 'analytics' | 'leaderboard' | 'feedback' | 'users'>('temples');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Temples state
  const [temples, setTemples] = useState<Temple[]>([]);
  const [showAddTempleForm, setShowAddTempleForm] = useState(false);
  const [editingTemple, setEditingTemple] = useState<Temple | null>(null);
  const [templeForm, setTempleForm] = useState({
    name: '',
    dynasty: '',
    builder: '',
    time_period: '',
    historical_significance: '',
    weapon_used: '',
    static_image_url: '',
    model_3d_embed: '',
    audio_story_url: '',
  });

  // Weapons state
  const [weapons, setWeapons] = useState<Weapon[]>([]);
  const [showAddWeaponForm, setShowAddWeaponForm] = useState(false);
  const [editingWeapon, setEditingWeapon] = useState<Weapon | null>(null);
  const [weaponForm, setWeaponForm] = useState({
    name: '',
    dynasty_context: [] as string[],
    type: '',
    description: '',
    image_url: '',
    model_3d_embed: '',
    audio_story_url: '',
  });

  // Fossils state
  const [fossils, setFossils] = useState<Fossil[]>([]);
  const [showAddFossilForm, setShowAddFossilForm] = useState(false);
  const [editingFossil, setEditingFossil] = useState<Fossil | null>(null);
  const [fossilForm, setFossilForm] = useState({
    name: '',
    fossil_type: '',
    era: '',
    age_in_years: '',
    description: '',
    origin_location: '',
    image_url: '',
    model_3d_embed: '',
    audio_story_url: '',
  });

  // Analytics state - initialize with zero values
  const [visitStats, setVisitStats] = useState<any>({
    total_visits: 0,
    unique_users: 0,
    average_duration: 0,
    room_statistics: {},
    frequent_users: [],
    unique_users_list: []
  });

  // Leaderboard state
  const [leaderboard, setLeaderboard] = useState<HighScore[]>([]);
  const [selectedGameMode, setSelectedGameMode] = useState<string>('');

  // Feedback state
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);

  // User management state
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userVisits, setUserVisits] = useState<Visit[]>([]);
  const [userScores, setUserScores] = useState<HighScore[]>([]);

  // Load user and initial data
  useEffect(() => {
    const loadUserData = async () => {
      try {
        setLoading(true);
        const userData = await userAPI.getMe();
        
        if (!userData.is_admin) {
          navigate('/dashboard');
          return;
        }
        
        setUser(userData);
      } catch (err) {
        console.error('Error loading user:', err);
        setError('Failed to load user data');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [navigate]);

  // Load temples
  useEffect(() => {
    const loadTemples = async () => {
      try {
        const data = await contentAPI.getAllTemples();
        setTemples(data);
      } catch (err) {
        console.error('Error loading temples:', err);
        setError('Failed to load temples');
      }
    };

    if (activeTab === 'temples') {
      loadTemples();
    }
  }, [activeTab]);

  // Load weapons
  useEffect(() => {
    const loadWeapons = async () => {
      try {
        const data = await contentAPI.getAllWeapons();
        setWeapons(data);
      } catch (err) {
        console.error('Error loading weapons:', err);
        setError('Failed to load weapons');
      }
    };

    if (activeTab === 'weapons') {
      loadWeapons();
    }
  }, [activeTab]);

  // Load fossils
  useEffect(() => {
    const loadFossils = async () => {
      try {
        const data = await contentAPI.getAllFossils();
        setFossils(data);
      } catch (err) {
        console.error('Error loading fossils:', err);
        setError('Failed to load fossils');
      }
    };

    if (activeTab === 'fossils') {
      loadFossils();
    }
  }, [activeTab]);

  // Load analytics
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const stats = await adminAPI.getVisitStats();
        // Ensure stats has default values
        setVisitStats({
          total_visits: stats?.total_visits || 0,
          unique_users: stats?.unique_users || 0,
          average_duration: stats?.average_duration || 0,
          room_statistics: stats?.room_statistics || {},
          frequent_users: stats?.frequent_users || [],
          unique_users_list: stats?.unique_users_list || []
        });
      } catch (err) {
        console.error('Error loading analytics:', err);
        setError('Failed to load analytics');
        // Set default values on error
        setVisitStats({
          total_visits: 0,
          unique_users: 0,
          average_duration: 0,
          room_statistics: {},
          frequent_users: [],
          unique_users_list: []
        });
      }
    };

    if (activeTab === 'analytics') {
      loadAnalytics();
    }
  }, [activeTab]);

  // Load leaderboard
  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const mode = selectedGameMode || undefined;
        const data = await adminAPI.getLeaderboardAdmin(mode, 100);
        console.log('Leaderboard data loaded:', data);
        setLeaderboard(data);
      } catch (err) {
        console.error('Error loading leaderboard:', err);
        setError('Failed to load leaderboard');
      }
    };

    if (activeTab === 'leaderboard') {
      loadLeaderboard();
    }
  }, [activeTab, selectedGameMode]);

  // Load feedback
  useEffect(() => {
    const loadFeedback = async () => {
      try {
        const data = await adminAPI.getAllFeedback(200);
        console.log('Feedback data loaded:', data);
        setFeedbackList(data);
      } catch (err) {
        console.error('Error loading feedback:', err);
        setError('Failed to load feedback');
      }
    };

    if (activeTab === 'feedback') {
      loadFeedback();
    }
  }, [activeTab]);

  // Load users
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await adminAPI.getAllUsers();
        setUsers(data);
        setSelectedUser(null);
        setUserVisits([]);
        setUserScores([]);
      } catch (err) {
        console.error('Error loading users:', err);
        setError('Failed to load users');
      }
    };

    if (activeTab === 'users') {
      loadUsers();
    }
  }, [activeTab]);

  // Load user details when a user is selected
  const handleUserSelect = async (user: User) => {
    setSelectedUser(user);
    try {
      const [visits, scores] = await Promise.all([
        adminAPI.getUserVisits(user.id),
        adminAPI.getUserScores(user.id)
      ]);
      setUserVisits(visits);
      setUserScores(scores);
    } catch (err) {
      console.error('Error loading user details:', err);
      setError('Failed to load user details');
    }
  };

  // Helper function to construct full static path
  const constructStaticPath = (category: 'temples' | 'weapons' | 'fossils', type: 'images' | 'audio', filename: string): string => {
    if (!filename) return '';
    return `/static/${type}/${category}/${filename}`;
  };

  // Helper function to extract filename from URL/path
  const extractFilename = (url: string): string => {
    if (!url) return '';
    // If it's already just a filename, return as is
    if (!url.includes('/')) return url;
    // Extract filename from path
    return url.split('/').pop() || '';
  };

  // Temple handlers
  const handleSaveTemple = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Extract filenames from URLs before saving
      const templeData = {
        ...templeForm,
        static_image_url: extractFilename(templeForm.static_image_url),
        audio_story_url: extractFilename(templeForm.audio_story_url),
      };

      console.log('Sending temple data:', templeData);

      if (editingTemple) {
        await adminAPI.updateTemple(editingTemple.id!, templeData);
        setEditingTemple(null);
      } else {
        const newTemple = await adminAPI.createTemple(templeData);
        setTemples([...temples, newTemple]);
      }
      
      setTempleForm({
        name: '',
        dynasty: '',
        builder: '',
        time_period: '',
        historical_significance: '',
        weapon_used: '',
        static_image_url: '',
        model_3d_embed: '',
        audio_story_url: '',
      });
      setShowAddTempleForm(false);
      setError(null);
    } catch (err: any) {
      console.error('Error saving temple:', err);
      console.error('Error response:', err.response?.data);
      setError(`Failed to save temple: ${err.response?.data?.detail || err.message}`);
    }
  };

  const handleDeleteTemple = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this temple?')) {
      try {
        console.log('Deleting temple with ID:', id);
        const result = await adminAPI.deleteTemple(id);
        console.log('Delete result:', result);
        setTemples(temples.filter(t => t.id !== id));
        setError(null);
        alert('Temple deleted successfully!');
      } catch (err: any) {
        console.error('Error deleting temple:', err);
        console.error('Error response:', err.response?.data);
        setError(err.response?.data?.detail || 'Failed to delete temple');
        alert('Failed to delete temple: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  // Weapon handlers
  const handleSaveWeapon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Extract filenames from URLs before saving
      const weaponData = {
        ...weaponForm,
        image_url: extractFilename(weaponForm.image_url),
        audio_story_url: extractFilename(weaponForm.audio_story_url),
      };

      if (editingWeapon) {
        await adminAPI.updateWeapon(editingWeapon.id!, weaponData);
        setEditingWeapon(null);
      } else {
        const newWeapon = await adminAPI.createWeapon(weaponData);
        setWeapons([...weapons, newWeapon]);
      }
      
      setWeaponForm({
        name: '',
        dynasty_context: [],
        type: '',
        description: '',
        image_url: '',
        model_3d_embed: '',
        audio_story_url: '',
      });
      setShowAddWeaponForm(false);
      setError(null);
    } catch (err) {
      console.error('Error saving weapon:', err);
      setError('Failed to save weapon');
    }
  };

  const handleDeleteWeapon = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this weapon?')) {
      try {
        console.log('Deleting weapon with ID:', id);
        const result = await adminAPI.deleteWeapon(id);
        console.log('Delete result:', result);
        setWeapons(weapons.filter(w => w.id !== id));
        setError(null);
        alert('Weapon deleted successfully!');
      } catch (err: any) {
        console.error('Error deleting weapon:', err);
        console.error('Error response:', err.response?.data);
        setError(err.response?.data?.detail || 'Failed to delete weapon');
        alert('Failed to delete weapon: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  const handleAddFossil = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Validate required fields
      if (!fossilForm.name || !fossilForm.fossil_type || !fossilForm.era || 
          !fossilForm.age_in_years || !fossilForm.description || !fossilForm.origin_location) {
        setError('Please fill in all required fields');
        alert('Please fill in all required fields (name, type, era, age, description, and origin location)');
        return;
      }

      // Extract filenames from URLs before saving
      const fossilData: any = {
        name: fossilForm.name.trim(),
        fossil_type: fossilForm.fossil_type.trim(),
        era: fossilForm.era.trim(),
        age_in_years: fossilForm.age_in_years.trim(),
        description: fossilForm.description.trim(),
        origin_location: fossilForm.origin_location.trim(),
        image_url: extractFilename(fossilForm.image_url) || '',
        audio_story_url: extractFilename(fossilForm.audio_story_url) || '',
      };

      // Only include model_3d_embed if it's not empty
      if (fossilForm.model_3d_embed && fossilForm.model_3d_embed.trim()) {
        fossilData.model_3d_embed = fossilForm.model_3d_embed.trim();
      }

      console.log('Sending fossil data:', fossilData);

      if (editingFossil) {
        await adminAPI.updateFossil(editingFossil.id, fossilData);
        setEditingFossil(null);
        // Reload fossils to get updated data
        const data = await contentAPI.getAllFossils();
        setFossils(data);
        alert('Fossil updated successfully!');
      } else {
        const newFossil = await adminAPI.createFossil(fossilData);
        setFossils([...fossils, newFossil]);
        alert('Fossil created successfully!');
      }
      
      setFossilForm({
        name: '',
        fossil_type: '',
        era: '',
        age_in_years: '',
        description: '',
        origin_location: '',
        image_url: '',
        model_3d_embed: '',
        audio_story_url: '',
      });
      setShowAddFossilForm(false);
      setError(null);
    } catch (err: any) {
      console.error('Error saving fossil:', err);
      console.error('Error response:', err.response?.data);
      const errorMessage = err.response?.data?.detail || err.message || 'Unknown error';
      const isNetworkError = !err.response && (err.message === 'Network Error' || err.code === 'ERR_NETWORK');
      
      if (isNetworkError) {
        setError('Failed to save fossil: Cannot connect to server. Please ensure the backend is running on http://localhost:8000');
        alert('Network Error: Cannot connect to the server. Please check if the backend is running.');
      } else {
        setError(`Failed to save fossil: ${errorMessage}`);
        alert(`Failed to save fossil: ${errorMessage}`);
      }
    }
  };

  const handleDeleteFossil = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this fossil?')) {
      try {
        console.log('Deleting fossil with ID:', id);
        const result = await adminAPI.deleteFossil(id);
        console.log('Delete result:', result);
        setFossils(fossils.filter(f => f.id !== id));
        setError(null);
        alert('Fossil deleted successfully!');
      } catch (err: any) {
        console.error('Error deleting fossil:', err);
        console.error('Error response:', err.response?.data);
        setError(err.response?.data?.detail || 'Failed to delete fossil');
        alert('Failed to delete fossil: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  const handleLogout = async () => {
    try {
      await authLogout();
      navigate('/');
    } catch (err) {
      console.error('Logout error:', err);
      // Force navigate even if logout fails
      navigate('/');
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (!user?.is_admin) {
    return (
      <div className="admin-dashboard">
        <div className="unauthorized">
          <h2>Access Denied</h2>
          <p>You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="admin-header">
        <h1>⚙️ Admin Dashboard</h1>
        <div className="admin-info">
          <span>👤 {user.email}</span>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Navigation Tabs */}
      <div className="admin-nav">
        <button
          className={`nav-tab ${activeTab === 'temples' ? 'active' : ''}`}
          onClick={() => setActiveTab('temples')}
        >
          🕌 Temples
        </button>
        <button
          className={`nav-tab ${activeTab === 'weapons' ? 'active' : ''}`}
          onClick={() => setActiveTab('weapons')}
        >
          ⚔️ Weapons
        </button>
        <button
          className={`nav-tab ${activeTab === 'fossils' ? 'active' : ''}`}
          onClick={() => setActiveTab('fossils')}
        >
          🦴 Fossils
        </button>
        <button
          className={`nav-tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          📊 Analytics
        </button>
        <button
          className={`nav-tab ${activeTab === 'leaderboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('leaderboard')}
        >
          🏆 Leaderboard
        </button>
        <button
          className={`nav-tab ${activeTab === 'feedback' ? 'active' : ''}`}
          onClick={() => setActiveTab('feedback')}
        >
          💬 Feedback
        </button>
        <button
          className={`nav-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Users
        </button>
      </div>

      {/* Tab Content */}
      <div className="admin-content">
        {/* Temples Tab */}
        {activeTab === 'temples' && (
          <div className="tab-content">
            <div className="tab-header">
              <h2>🕌 Temple Management</h2>
              <button className="btn-add" onClick={() => setShowAddTempleForm(true)}>
                ➕ Add Temple
              </button>
            </div>
            <div className="content-list">
              {temples.length === 0 ? (
                <p className="empty-state">No temples yet. Add one to get started!</p>
              ) : (
                temples.map((temple) => (
                  <div key={temple.id} className="content-card">
                    <div className="content-info">
                      <h3>{temple.name}</h3>
                      <p><strong>Builder:</strong> {temple.builder}</p>
                      <p><strong>Dynasty:</strong> {temple.dynasty}</p>
                      <p><strong>Period:</strong> {temple.time_period}</p>
                    </div>
                    <div className="content-actions">
                      <button onClick={() => {
                        setEditingTemple(temple);
                        setTempleForm({
                          name: temple.name,
                          dynasty: temple.dynasty,
                          builder: temple.builder,
                          time_period: temple.time_period,
                          historical_significance: temple.historical_significance,
                          weapon_used: temple.weapon_used,
                          static_image_url: constructStaticPath('temples', 'images', temple.static_image_url),
                          model_3d_embed: temple.model_3d_embed || '',
                          audio_story_url: constructStaticPath('temples', 'audio', temple.audio_story_url || ''),
                        });
                        setShowAddTempleForm(true);
                      }}>✏️ Edit</button>
                      <button onClick={() => handleDeleteTemple(temple.id!)}>🗑️ Delete</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {showAddTempleForm && (
              <div className="modal-overlay" onClick={() => setShowAddTempleForm(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h3>{editingTemple ? 'Edit Temple' : 'Add New Temple'}</h3>
                  <form onSubmit={handleSaveTemple}>
                    <input
                      type="text"
                      placeholder="Temple Name"
                      value={templeForm.name}
                      onChange={(e) => setTempleForm({ ...templeForm, name: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Builder (e.g., Raja Raja Chola I)"
                      value={templeForm.builder}
                      onChange={(e) => setTempleForm({ ...templeForm, builder: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Dynasty"
                      value={templeForm.dynasty}
                      onChange={(e) => setTempleForm({ ...templeForm, dynasty: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Time Period (e.g., 11th Century AD)"
                      value={templeForm.time_period}
                      onChange={(e) => setTempleForm({ ...templeForm, time_period: e.target.value })}
                    />
                    <textarea
                      placeholder="Historical Significance (plain text description)"
                      value={templeForm.historical_significance}
                      onChange={(e) => setTempleForm({ ...templeForm, historical_significance: e.target.value })}
                      rows={3}
                    />
                    <input
                      type="text"
                      placeholder="Weapon Used (e.g., Mace and Battle Axe)"
                      value={templeForm.weapon_used}
                      onChange={(e) => setTempleForm({ ...templeForm, weapon_used: e.target.value })}
                    />

                    <input
                      type="text"
                      placeholder="Static Image URL (e.g., /static/images/temples/brihadeeswara.jpg)"
                      value={templeForm.static_image_url}
                      onChange={(e) => setTempleForm({ ...templeForm, static_image_url: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="3D Model Embed ID (Sketchfab ID)"
                      value={templeForm.model_3d_embed}
                      onChange={(e) => setTempleForm({ ...templeForm, model_3d_embed: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Audio Story URL (e.g., /static/audio/temples/brihadeeswara_story.mp3)"
                      value={templeForm.audio_story_url}
                      onChange={(e) => setTempleForm({ ...templeForm, audio_story_url: e.target.value })}
                    />
                    <div className="modal-actions">
                      <button type="button" onClick={() => {
                        setShowAddTempleForm(false);
                        setEditingTemple(null);
                      }}>Cancel</button>
                      <button type="submit">💾 Save</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Weapons Tab */}
        {activeTab === 'weapons' && (
          <div className="tab-content">
            <div className="tab-header">
              <h2>⚔️ Weapon Management</h2>
              <button className="btn-add" onClick={() => setShowAddWeaponForm(true)}>
                ➕ Add Weapon
              </button>
            </div>
            <div className="content-list">
              {weapons.length === 0 ? (
                <p className="empty-state">No weapons yet. Add one to get started!</p>
              ) : (
                weapons.map((weapon) => (
                  <div key={weapon.id} className="content-card">
                    <div className="content-info">
                      <h3>{weapon.name}</h3>
                      <p><strong>Type:</strong> {weapon.type}</p>
                      <p><strong>Dynasty Context:</strong> {Array.isArray(weapon.dynasty_context) ? weapon.dynasty_context.join(', ') : weapon.dynasty_context}</p>
                    </div>
                    <div className="content-actions">
                      <button onClick={() => {
                        setEditingWeapon(weapon);
                        setWeaponForm({
                          name: weapon.name,
                          dynasty_context: Array.isArray(weapon.dynasty_context) ? weapon.dynasty_context : [],
                          type: weapon.type,
                          description: weapon.description,
                          image_url: constructStaticPath('weapons', 'images', weapon.image_url),
                          model_3d_embed: weapon.model_3d_embed || '',
                          audio_story_url: constructStaticPath('weapons', 'audio', weapon.audio_story_url || ''),
                        });
                        setShowAddWeaponForm(true);
                      }}>✏️ Edit</button>
                      <button onClick={() => handleDeleteWeapon(weapon.id!)}>🗑️ Delete</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {showAddWeaponForm && (
              <div className="modal-overlay" onClick={() => setShowAddWeaponForm(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h3>{editingWeapon ? 'Edit Weapon' : 'Add New Weapon'}</h3>
                  <form onSubmit={handleSaveWeapon}>
                    <input
                      type="text"
                      placeholder="Weapon Name"
                      value={weaponForm.name}
                      onChange={(e) => setWeaponForm({ ...weaponForm, name: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Type (e.g., Sword, Bow, Mace)"
                      value={weaponForm.type}
                      onChange={(e) => setWeaponForm({ ...weaponForm, type: e.target.value })}
                    />
                    <textarea
                      placeholder="Dynasty Context (comma-separated list)"
                      value={weaponForm.dynasty_context.join(', ')}
                      onChange={(e) => setWeaponForm({ ...weaponForm, dynasty_context: e.target.value.split(',').map(s => s.trim()) })}
                      rows={2}
                    />


                    <textarea
                      placeholder="Description (plain text description)"
                      value={weaponForm.description}
                      onChange={(e) => setWeaponForm({ ...weaponForm, description: e.target.value })}
                      rows={4}
                    />
                    <input
                      type="text"
                      placeholder="Image URL (e.g., /static/images/weapons/khanda.jpg)"
                      value={weaponForm.image_url}
                      onChange={(e) => setWeaponForm({ ...weaponForm, image_url: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="3D Model Embed ID (Sketchfab ID)"
                      value={weaponForm.model_3d_embed}
                      onChange={(e) => setWeaponForm({ ...weaponForm, model_3d_embed: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Audio Story URL (e.g., /static/audio/weapons/khanda_story.mp3)"
                      value={weaponForm.audio_story_url}
                      onChange={(e) => setWeaponForm({ ...weaponForm, audio_story_url: e.target.value })}
                    />
                    <div className="modal-actions">
                      <button type="button" onClick={() => {
                        setShowAddWeaponForm(false);
                        setEditingWeapon(null);
                      }}>Cancel</button>
                      <button type="submit">💾 Save</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Fossils Tab */}
        {activeTab === 'fossils' && (
          <div className="tab-content">
            <div className="tab-header">
              <h2>Fossil Management</h2>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setShowAddFossilForm(!showAddFossilForm);
                  setEditingFossil(null);
                }}
              >
                {showAddFossilForm ? 'Cancel' : '+ Add New Fossil'}
              </button>
            </div>

            {showAddFossilForm && (
              <form className="fossil-form" onSubmit={handleAddFossil}>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Fossil Name"
                    value={fossilForm.name}
                    onChange={(e) => setFossilForm({...fossilForm, name: e.target.value})}
                  />
                  <input
                    type="text"
                    placeholder="Fossil Type"
                    value={fossilForm.fossil_type}
                    onChange={(e) => setFossilForm({...fossilForm, fossil_type: e.target.value})}
                  />
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Era (e.g., Jurassic, Cretaceous)"
                    value={fossilForm.era}
                    onChange={(e) => setFossilForm({...fossilForm, era: e.target.value})}
                  />
                  <input
                    type="text"
                    placeholder="Age in Years (e.g., 200-65 million years ago)"
                    value={fossilForm.age_in_years}
                    onChange={(e) => setFossilForm({...fossilForm, age_in_years: e.target.value})}
                  />
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Origin Location"
                    value={fossilForm.origin_location}
                    onChange={(e) => setFossilForm({...fossilForm, origin_location: e.target.value})}
                  />
                </div>
                <textarea
                  placeholder="Description"
                  value={fossilForm.description}
                  onChange={(e) => setFossilForm({...fossilForm, description: e.target.value})}
                  rows={3}
                ></textarea>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Image URL (e.g., /static/images/fossils/ammonite.jpg)"
                    value={fossilForm.image_url}
                    onChange={(e) => setFossilForm({...fossilForm, image_url: e.target.value})}
                  />
                  <input
                    type="text"
                    placeholder="3D Model Embed (Sketchfab ID)"
                    value={fossilForm.model_3d_embed}
                    onChange={(e) => setFossilForm({...fossilForm, model_3d_embed: e.target.value})}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Audio Story URL (e.g., /static/audio/fossils/ammonite.mp3)"
                  value={fossilForm.audio_story_url}
                  onChange={(e) => setFossilForm({...fossilForm, audio_story_url: e.target.value})}
                />
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingFossil ? 'Update Fossil' : 'Add Fossil'}
                  </button>
                </div>
              </form>
            )}

            <div className="fossils-list">
              {fossils.length === 0 ? (
                <p className="empty-state">No fossils yet. Add one to get started!</p>
              ) : (
                fossils.map((fossil) => (
                  <div key={fossil.id} className="fossil-item">
                    <div className="fossil-header">
                      <h3>{fossil.name}</h3>
                      <div className="fossil-actions">
                        <button 
                          className="btn btn-secondary"
                          onClick={() => {
                            setEditingFossil(fossil);
                            setFossilForm({
                              name: fossil.name,
                              fossil_type: fossil.fossil_type,
                              era: fossil.era,
                              age_in_years: String(fossil.age_in_years),
                              description: fossil.description,
                              origin_location: fossil.origin_location,
                              image_url: constructStaticPath('fossils', 'images', fossil.image_url),
                              model_3d_embed: fossil.model_3d_embed || '',
                              audio_story_url: constructStaticPath('fossils', 'audio', fossil.audio_story_url),
                            });
                            setShowAddFossilForm(true);
                          }}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn btn-danger"
                          onClick={() => handleDeleteFossil(fossil.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p><strong>Type:</strong> {fossil.fossil_type}</p>
                    <p><strong>Era:</strong> {fossil.era} (~{fossil.age_in_years} years ago)</p>
                    <p><strong>Origin:</strong> {fossil.origin_location}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="tab-content">
            <h2>Visit Analytics</h2>
            <div className="analytics-grid">
              <div className="stat-card">
                <div className="stat-value">{visitStats?.total_visits || 0}</div>
                <div className="stat-label">Total Visits</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{visitStats?.unique_users || 0}</div>
                <div className="stat-label">Unique Users</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{visitStats?.average_duration || 0}</div>
                <div className="stat-label">Avg. Duration (min)</div>
              </div>
            </div>

                {visitStats?.frequent_users && visitStats.frequent_users.length > 0 && (
                  <div className="analytics-section">
                    <h3>🔥 Most Frequent Users</h3>
                    <div className="frequent-users-list">
                      {visitStats.frequent_users.map((fu: any, index: number) => (
                        <div key={fu.user_id} className="frequent-user-item">
                          <span className="rank-badge">#{index + 1}</span>
                          <span className="user-email">{fu.email}</span>
                          <span className="visit-count">{fu.visit_count} visits</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {visitStats?.unique_users_list && visitStats.unique_users_list.length > 0 && (
                  <div className="analytics-section">
                    <h3>👥 All Unique Users</h3>
                    <div className="unique-users-table">
                      <div className="table-header">
                        <div className="col-email">Email</div>
                        <div className="col-visits">Visits</div>
                        <div className="col-duration">Session Duration (min)</div>
                        <div className="col-last-visit">Last Visit</div>
                      </div>
                      {visitStats.unique_users_list.map((uu: any) => (
                        <div key={uu.user_id} className="table-row">
                          <div className="col-email">{uu.email}</div>
                          <div className="col-visits">{uu.visit_count}</div>
                          <div className="col-duration">{uu.session_duration || 0}</div>
                          <div className="col-last-visit">
                            {uu.last_visit ? new Date(uu.last_visit).toLocaleString() : 'N/A'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {visitStats?.room_statistics && Object.keys(visitStats.room_statistics).length > 0 && (
                  <div className="analytics-section">
                    <h3>📍 Room Statistics</h3>
                    <div className="room-stats-grid">
                      {Object.entries(visitStats.room_statistics).map(([room, count]: [string, any]) => (
                        <div key={room} className="room-stat-card">
                          <div className="room-name">{room}</div>
                          <div className="room-count">{count} visits</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
          </div>
        )}

        {/* Leaderboard Tab */}
        {activeTab === 'leaderboard' && (
          <div className="tab-content">
            <div className="tab-header">
              <h2>Leaderboard</h2>
              <select 
                value={selectedGameMode}
                onChange={(e) => setSelectedGameMode(e.target.value)}
                className="filter-select"
              >
                <option value="">All Games</option>
                <option value="temples-easy">Temples (Easy)</option>
                <option value="temples-medium">Temples (Medium)</option>
                <option value="temples-hard">Temples (Hard)</option>
                <option value="weapons-easy">Weapons (Easy)</option>
                <option value="weapons-medium">Weapons (Medium)</option>
                <option value="weapons-hard">Weapons (Hard)</option>
                <option value="fossils-easy">Fossils (Easy)</option>
                <option value="fossils-medium">Fossils (Medium)</option>
                <option value="fossils-hard">Fossils (Hard)</option>
              </select>
            </div>

            {leaderboard.length === 0 ? (
              <p className="empty-state">No leaderboard data yet.</p>
            ) : (
              <div className="leaderboard-table">
                <div className="table-header">
                  <div className="col-rank">Rank</div>
                  <div className="col-user">User</div>
                  <div className="col-score">Score</div>
                  <div className="col-mode">Mode</div>
                  <div className="col-date">Date</div>
                </div>
                {leaderboard.map((entry, index) => (
                  <div key={`${entry.user_id}-${entry.achieved_at}-${entry.id}`} className="table-row">
                    <div className="col-rank">#{index + 1}</div>
                    <div className="col-user">{entry.user_email || `User #${entry.user_id}`}</div>
                    <div className="col-score">{entry.score}</div>
                    <div className="col-mode">{entry.game_mode}</div>
                    <div className="col-date">{new Date(entry.achieved_at).toLocaleDateString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Feedback Tab */}
        {activeTab === 'feedback' && (
          <div className="tab-content">
            <h2>User Feedback ({feedbackList.length})</h2>
            {feedbackList.length === 0 ? (
              <p className="empty-state">No feedback yet.</p>
            ) : (
              <div className="feedback-list">
                {feedbackList.map((feedback) => (
                  <div key={feedback.id} className="feedback-card">
                    <div className="feedback-rating">
                      {'★'.repeat(feedback.rating)}{'☆'.repeat(5 - feedback.rating)}
                    </div>
                    <div className="feedback-user">{feedback.user_email || `User #${feedback.user_id}`}</div>
                    <div className="feedback-message">{feedback.message}</div>
                    <div className="feedback-date">
                      {new Date(feedback.submitted_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="tab-content">
            <h2>👥 User Management ({users.length} users)</h2>
            {users.length === 0 ? (
              <p className="empty-state">No users registered yet.</p>
            ) : (
              <div className="users-management">
                <div className="users-list">
                  <h3>Registered Users</h3>
                  <div className="users-table">
                    <div className="table-header">
                      <div className="col-email">Email</div>
                      <div className="col-status">Status</div>
                      <div className="col-role">Role</div>
                      <div className="col-joined">Joined</div>
                      <div className="col-actions">Actions</div>
                    </div>
                    {users.map((u) => (
                      <div 
                        key={u.id} 
                        className={`table-row ${selectedUser?.id === u.id ? 'selected' : ''}`}
                        onClick={() => handleUserSelect(u)}
                      >
                        <div className="col-email">{u.email}</div>
                        <div className="col-status">
                          <span className={`status-badge ${u.is_admin ? 'admin' : 'user'}`}>
                            {u.is_admin ? 'Admin' : 'User'}
                          </span>
                        </div>
                        <div className="col-role">
                          {u.is_admin ? '👑 Admin' : '👤 Regular'}
                        </div>
                        <div className="col-joined">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                        </div>
                        <div className="col-actions">
                          <button 
                            className="btn-view"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUserSelect(u);
                            }}
                          >
                            View Details
                          </button>
                          {!u.is_admin && (
                            <button 
                              className="btn-delete-user"
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (window.confirm(`Are you sure you want to delete user ${u.email}? This will delete all their data including visits, scores, and feedback.`)) {
                                  try {
                                    await adminAPI.deleteUser(u.id);
                                    setUsers(users.filter(user => user.id !== u.id));
                                    if (selectedUser?.id === u.id) {
                                      setSelectedUser(null);
                                      setUserVisits([]);
                                      setUserScores([]);
                                    }
                                    alert('User deleted successfully!');
                                  } catch (err: any) {
                                    console.error('Error deleting user:', err);
                                    alert(`Failed to delete user: ${err.response?.data?.detail || err.message}`);
                                  }
                                }
                              }}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedUser && (
                  <div className="user-details">
                    <h3>User Details: {selectedUser.email}</h3>
                    
                    <div className="details-section">
                      <h4>📊 Visit History ({userVisits.length} visits)</h4>
                      {userVisits.length === 0 ? (
                        <p className="empty-state">No visits recorded yet.</p>
                      ) : (
                        <div className="visits-table">
                          <div className="table-header">
                            <div className="col-room">Room</div>
                            <div className="col-date">Visit Date</div>
                          </div>
                          {userVisits.map((visit) => (
                            <div key={visit.id} className="table-row">
                              <div className="col-room">
                                {(visit as any).room_visited || (visit as any).room || 'Unknown'}
                              </div>
                              <div className="col-date">
                                {new Date(visit.visited_at).toLocaleString()}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="details-section">
                      <h4>🎮 Quiz Scores ({userScores.length} attempts)</h4>
                      {userScores.length === 0 ? (
                        <p className="empty-state">No quiz scores yet.</p>
                      ) : (
                        <div className="scores-table">
                          <div className="table-header">
                            <div className="col-rank">Rank</div>
                            <div className="col-game">Game Mode</div>
                            <div className="col-score">Score</div>
                            <div className="col-date">Date</div>
                          </div>
                          {userScores.map((score, index) => (
                            <div key={score.id} className="table-row">
                              <div className="col-rank">#{index + 1}</div>
                              <div className="col-game">{score.game_mode || 'N/A'}</div>
                              <div className="col-score">
                                <span className="score-value">{score.score}</span>
                              </div>
                              <div className="col-date">
                                {new Date(score.achieved_at).toLocaleString()}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
