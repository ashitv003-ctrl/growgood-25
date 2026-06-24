import React, { useState, useEffect } from 'react';
import { 
  Users, CreditCard, DollarSign, TrendingUp, Shield, 
  RefreshCw, Plus, Edit2, Trash2, Eye, Play, BookOpen, 
  Sparkles, Check, ArrowLeft, Upload, Grid, Video, Trash, EyeOff, X, FileEdit
} from 'lucide-react';
import { 
  collection, getDocs, addDoc, updateDoc, deleteDoc, 
  doc, orderBy, query, onSnapshot 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';

interface AdminDashboardProps {
  onBack: () => void;
  userProfile: any;
  showToast: (msg: string, type: "success" | "info" | "error") => void;
}

export default function AdminDashboard({
  onBack,
  userProfile,
  showToast
}: AdminDashboardProps) {
  // Navigation active tab: 'insights' | 'cms'
  const [activeTab, setActiveTab] = useState<'insights' | 'cms'>('insights');
  
  // Real database states
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [dbVideos, setDbVideos] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Video Form Modal
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState<any | null>(null);

  // Form states matching learn & grow video metadata schema
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ageGroup, setAgeGroup] = useState<'2-3' | '3-6' | '6-10'>('6-10');
  const [category, setCategory] = useState('Space Explorers');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [published, setPublished] = useState(true);

  // Non-academic interest-driven category structure mapped exactly as requested
  const ageCategoriesMap = {
    '2-3': [
      "Animals & Sounds", 
      "Nursery Rhymes", 
      "Colors & Shapes", 
      "Vehicles", 
      "Fruits & Food", 
      "Family Time", 
      "Emotions & Feelings", 
      "Healthy Habits", 
      "Bedtime Stories", 
      "Play & Learn"
    ],
    '3-6': [
      "Dinosaurs", 
      "Space Adventures", 
      "Animal Kingdom", 
      "Superhero Adventures", 
      "Fairytale World", 
      "Cars & Machines", 
      "Creative World", 
      "Music & Dance", 
      "Explore The World", 
      "Friendship Adventures", 
      "Curious Explorers", 
      "Story Adventures"
    ],
    '6-10': [
      "Space Explorers", 
      "Dino Detectives", 
      "Robots & Future Tech", 
      "Mystery Missions", 
      "Sports Champions", 
      "World Explorer", 
      "Build & Invent", 
      "Money Smart Kids", 
      "Adventure Stories", 
      "Gaming & Strategy", 
      "Hero Challenges", 
      "Ocean Explorers", 
      "Future Leaders", 
      "Travel Adventures"
    ]
  };

  // Adjust active category default choice when ageGroup switches in form
  useEffect(() => {
    const list = ageCategoriesMap[ageGroup];
    if (list && !list.includes(category)) {
      setCategory(list[0]);
    }
  }, [ageGroup]);

  // Fetch admin and video collections onMount
  const fetchAdminStats = async () => {
    setLoadingUsers(true);
    setError(null);
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const fetchedUsers: UserProfile[] = [];
      querySnapshot.forEach((doc) => {
        fetchedUsers.push(doc.data() as UserProfile);
      });
      setUsers(fetchedUsers);
    } catch (err: any) {
      setError('Could not fetch admin statistics. This UI is loaded for Sandbox Admin authorization.');
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();

    // Setup Firestore listener for learning_content videos
    setLoadingVideos(true);
    const colRef = collection(db, 'learning_content');
    const qVideos = query(colRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(qVideos, (snapshot) => {
      const items: any[] = [];
      snapshot.forEach((snapDoc) => {
        items.push({ id: snapDoc.id, ...snapDoc.data() });
      });
      setDbVideos(items);
      setLoadingVideos(false);
    }, (err) => {
      console.error('Error fetching CMS content:', err);
      setLoadingVideos(false);
    });

    return () => unsubscribe();
  }, []);

  // Compute live admin statistics
  const totalUsers = users.length;
  const premiumUsers = users.filter(u => u?.isPremium).length;
  
  // Calculate mock revenue
  const totalRevenue = users.reduce((acc, u) => {
    if (!u?.isPremium) return acc;
    if (u.points > 1000) return acc + 149.99;
    if (u.points > 500) return acc + 59.99;
    return acc + 9.99;
  }, 0);

  // Popular lessons completions metric
  const lessonStats: { [lessonId: string]: { title: string; count: number } } = {};
  users.forEach(u => {
    if (u.completedLessons) {
      Object.keys(u.completedLessons).forEach(lessonId => {
        if (!lessonStats[lessonId]) {
          const formattedTitle = lessonId
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
          lessonStats[lessonId] = { title: formattedTitle, count: 0 };
        }
        lessonStats[lessonId].count += 1;
      });
    }
  });

  const popularLessons = Object.entries(lessonStats)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Form Reset
  const resetForm = () => {
    setTitle('');
    setDescription('');
    setAgeGroup('6-10');
    setCategory('Space Explorers');
    setVideoUrl('');
    setThumbnailUrl('');
    setPublished(true);
    setEditingVideo(null);
  };

  // Open form for Edit mode
  const handleEditClick = (video: any) => {
    setEditingVideo(video);
    setTitle(video.title || '');
    setDescription(video.description || '');
    
    // Support older or slightly different schema formatting for form defaults
    let cleanAge: '2-3' | '3-6' | '6-10' = '6-10';
    if (video.ageGroup) {
      if (video.ageGroup.includes('2-3') || video.ageGroup === '2-4') cleanAge = '2-3';
      else if (video.ageGroup.includes('3-6') || video.ageGroup === '5-7') cleanAge = '3-6';
    }
    setAgeGroup(cleanAge);
    setCategory(video.category || ageCategoriesMap[cleanAge][0]);
    setVideoUrl(video.videoUrl || '');
    setThumbnailUrl(video.thumbnailUrl || '');
    setPublished(video.published !== false);
    setShowFormModal(true);
  };

  // Create or Update Video Lesson in Firestore
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !videoUrl.trim()) {
      showToast('Please enter a valid title, description, and video URL.', 'error');
      return;
    }

    try {
      const payload: any = {
        title: title.trim(),
        description: description.trim(),
        ageGroup, // '2-3' | '3-6' | '6-10'
        category,
        videoUrl: videoUrl.trim(),
        thumbnailUrl: thumbnailUrl.trim() || 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&auto=format&fit=crop&q=80',
        published,
        updatedAt: new Date().toISOString()
      };

      if (editingVideo) {
        payload.createdAt = editingVideo.createdAt || new Date().toISOString();
        const docRef = doc(db, 'learning_content', editingVideo.id);
        await updateDoc(docRef, payload);
        showToast('Video lesson updated successfully!', 'success');
      } else {
        payload.createdAt = new Date().toISOString();
        const colRef = collection(db, 'learning_content');
        await addDoc(colRef, payload);
        showToast('New lesson clip published to live database.', 'success');
      }

      setShowFormModal(false);
      resetForm();
    } catch (err: any) {
      console.error(err);
      showToast('Failed to save learning content: ' + err.message, 'error');
    }
  };

  // Delete Video item from database
  const handleDeleteClick = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This action is permanent and irreversible.`)) {
      try {
        await deleteDoc(doc(db, 'learning_content', id));
        showToast('Lesson deleted successfully.', 'success');
      } catch (err: any) {
        console.error(err);
        showToast('Error removing document: ' + err.message, 'error');
      }
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 font-sans text-slate-800 p-2" id="admin-hub-wrapper">
      
      {/* Upper header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-slate-200 cursor-pointer text-slate-200 font-bold"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <span className="bg-gradient-to-r from-indigo-500 to-rose-500 px-3 py-1 rounded-full text-[9px] uppercase font-black tracking-widest text-[#FFF]">
              ⭐ GrowGood Central Core
            </span>
          </div>
          <h2 className="text-2xl font-black mt-2">Dojo Security Admin Control Room</h2>
          <p className="text-xs text-slate-400 font-bold mt-0.5">
            Admin CMS system to upload interest-based children adventure modules instantly.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('insights')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'insights' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-350 hover:bg-slate-750'}`}
          >
            <Users className="w-3.5 h-3.5" /> Dojo Analytics
          </button>
          <button
            onClick={() => setActiveTab('cms')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'cms' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-350 hover:bg-slate-750'}`}
          >
            <Video className="w-3.5 h-3.5" /> Learn & Grow CMS
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-150 rounded-2xl text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* VIEW PANEL 1: ANALYTICS & INSIGHTS */}
      {activeTab === 'insights' && (
        <div className="space-y-6" id="admin-panel-insights">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-slate-400">Total Enrolled explorers</span>
                <h3 className="text-2xl font-black text-slate-800 mt-1">{loadingUsers ? '...' : totalUsers}</h3>
                <p className="text-[9.5px] text-slate-400 font-bold uppercase mt-1">Users database records</p>
              </div>
              <div className="p-3 bg-indigo-50 text-indigo-650 rounded-2xl">
                <Users className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-slate-400">Premium Memberships</span>
                <h3 className="text-2xl font-black text-slate-800 mt-1">{loadingUsers ? '...' : premiumUsers}</h3>
                <p className="text-[9.5px] text-[#A16207] font-bold uppercase mt-1">
                  Active Conversions: {totalUsers > 0 ? Math.round((premiumUsers / totalUsers) * 100) : 0}%
                </p>
              </div>
              <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl">
                <CreditCard className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-sm flex items-center justify-between sm:col-span-2 lg:col-span-1">
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-slate-400">Projected Members Revenue</span>
                <h3 className="text-2xl font-black text-slate-800 mt-1">INR {totalRevenue.toFixed(2)}</h3>
                <p className="text-[9.5px] text-slate-400 font-bold uppercase mt-1">Monthly/Annual membership calculations</p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pop lessons */}
            <div className="bg-white rounded-3xl border border-slate-150 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4.5 h-4.5 text-indigo-500" /> Popular Completed Tasks
                </h3>
                <button 
                  onClick={fetchAdminStats}
                  className="p-1 text-slate-450 hover:text-slate-800 cursor-pointer font-bold"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {loadingUsers ? (
                <div className="py-12 text-center text-xs text-slate-450 font-bold uppercase tracking-widest">Reading Analytics records...</div>
              ) : popularLessons.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-450 font-medium">No quiz or lessons completions found yet. Let your kids play first!</div>
              ) : (
                <div className="space-y-3">
                  {popularLessons.map((lesson, index) => (
                    <div key={lesson.id} className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-xl bg-indigo-500 text-white text-[10px] font-black flex items-center justify-center">
                          #{index + 1}
                        </span>
                        <div>
                          <span className="text-xs font-black text-slate-700 block leading-none">{lesson.title}</span>
                          <span className="text-[8.5px] text-slate-400 font-bold font-mono">id: {lesson.id}</span>
                        </div>
                      </div>
                      <span className="bg-indigo-100 text-indigo-800 font-bold text-[9.5px] px-2.5 py-1 rounded-xl">
                        {lesson.count} completions
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Explorers details */}
            <div className="bg-white rounded-3xl border border-slate-150 p-6 shadow-sm">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 mb-4">
                <Users className="w-4.5 h-4.5 text-indigo-500" /> Live Enrolled Children
              </h3>

              {loadingUsers ? (
                <div className="py-12 text-center text-xs text-slate-450 font-bold uppercase tracking-widest">Paginating explorers lists...</div>
              ) : users.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-450 font-medium">No students registered in current DB roster.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b pb-2 text-[8.5px] uppercase text-slate-400 font-black tracking-widest">
                        <th className="pb-2">Parent/Child Profile</th>
                        <th className="pb-2 text-center">Age</th>
                        <th className="pb-2">Exp XP</th>
                        <th className="pb-2 text-right">Access Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.slice(0, 10).map((u, i) => (
                        <tr key={i} className="hover:bg-slate-50/50">
                          <td className="py-2.5">
                            <span className="font-extrabold text-slate-700 block">{u.name}</span>
                            <span className="text-[9px] text-slate-400 font-medium">{u.email || 'Preschool Parent Client'}</span>
                          </td>
                          <td className="py-2.5 text-center font-bold text-slate-550">{u.age} yr</td>
                          <td className="py-2.5">
                            <span className="font-extrabold text-indigo-650">Lvl {u.level || 1} </span>
                            <span className="text-slate-400 font-medium font-bold">({u.points || 0} XP)</span>
                          </td>
                          <td className="py-2.5 text-right">
                            <span className={`text-[8.5px] font-black px-2 py-0.5 rounded-full ${u?.isPremium ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-slate-100 text-slate-400 border border-slate-200'}`}>
                              {u?.isPremium ? '👑 PREMIUM' : 'GUEST / FREE'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length > 10 && (
                    <p className="text-[9px] text-slate-400 text-center mt-3 font-semibold">
                      Showing top 10 of {users.length} enrolled child explorers
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW PANEL 2: LEARN & GROW CMS */}
      {activeTab === 'cms' && (
        <div className="space-y-5 animate-fade-in" id="admin-panel-cms">
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2.5xl border border-slate-150 shadow-sm">
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                Video Clips Library ({dbVideos.length})
              </h3>
              <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                Upload lessons and stories matching standard, interest-driven categories.
              </p>
            </div>

            <button
              onClick={() => {
                resetForm();
                setShowFormModal(true);
              }}
              id="admin-btn-upload-new"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow transition-all self-start sm:self-center"
            >
              <Plus className="w-4 h-4 font-black" /> Upload New Video Lesson
            </button>
          </div>

          {loadingVideos ? (
            <div className="py-24 text-center text-slate-400 font-bold flex flex-col items-center justify-center gap-2">
              <div className="w-7 h-7 rounded-full border-4 border-dashed border-indigo-600 animate-spin" />
              <p className="text-xs uppercase tracking-widest text-[#6B7280]">Listing Video Clips DB...</p>
            </div>
          ) : dbVideos.length === 0 ? (
            <div className="bg-white border border-slate-200 text-center p-16 rounded-3xl space-y-4 max-w-sm mx-auto shadow-sm">
              <span className="text-5xl block animate-bounce">📁</span>
              <div>
                <h4 className="text-sm font-black text-slate-800">Database Empty</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                  No video clips registered in current `learning_content` collection yet.
                </p>
              </div>
              <button
                onClick={() => {
                  resetForm();
                  setShowFormModal(true);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[11px] font-black uppercase tracking-wide cursor-pointer"
              >
                Publish First Lesson
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dbVideos.map((vid) => (
                <div
                  key={vid.id}
                  className="bg-white rounded-2.5xl border border-slate-150 hover:border-indigo-400 transition-all p-4.5 space-y-4 shadow flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="relative aspect-video rounded-xl bg-slate-950 overflow-hidden">
                      <img 
                        src={vid.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600'} 
                        alt={vid.title} 
                        className="w-full h-full object-cover opacity-80"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-md text-[#FFF] text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-md border border-white/10 uppercase">
                        {vid.ageGroup} YRS ({vid.category})
                      </span>
                      
                      {!vid.published && (
                        <span className="absolute top-2 right-2 bg-rose-600 text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md shadow">
                          Draft
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-slate-800 leading-snug line-clamp-1">{vid.title}</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed font-semibold line-clamp-2">{vid.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => handleEditClick(vid)}
                      className="flex-grow p-2 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-650 rounded-xl transition-all text-xs font-black uppercase tracking-wide flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(vid.id, vid.title)}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all cursor-pointer font-bold"
                      title="Delete video forever"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FORM MODAL FOR CREATE & EDIT */}
      {showFormModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div 
            className="bg-white rounded-3xl border border-slate-205 shadow-2xl p-6 w-full max-w-lg space-y-4 overflow-y-auto max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
            id="admin-form-modal-inner"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">⚡</span>
                <div>
                  <h3 className="text-sm font-black text-slate-800">
                    {editingVideo ? 'Update Video Lesson' : 'Upload Video Lesson'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Firestore Video Schema CMS
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowFormModal(false);
                  resetForm();
                }}
                className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-800 cursor-pointer font-bold"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Lesson Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Exploring Giant Dinosaurs"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-black text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Description for Kids</label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Learn how these amazing giant animals lived millions of years ago..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Child Age Bracket</label>
                  <select
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-black text-slate-800 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="2-3">🧸 Ages 2–3</option>
                    <option value="3-6">🎨 Ages 3–6</option>
                    <option value="6-10">🚀 Ages 6–10</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Syllabus Topic Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-black text-slate-800 focus:outline-none focus:border-indigo-500"
                  >
                    {ageCategoriesMap[ageGroup].map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Video Clip Media URL (.mp4 streaming url)</label>
                <input
                  type="url"
                  required
                  placeholder="e.g. https://www.w3schools.com/html/mov_bbb.mp4"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold text-slate-700/95 focus:outline-none focus:border-indigo-500"
                />
                <p className="text-[9.5px] text-slate-400 font-medium">Please supply a real absolute direct .mp4 streaming web address link.</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Thumbnail Image URL (Optional)</label>
                <input
                  type="url"
                  placeholder="e.g. https://images.unsplash.com/photo-solar-system..."
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-700/95 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="publishedCheckbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 cursor-pointer font-bold"
                />
                <label htmlFor="publishedCheckbox" className="text-xs font-bold text-slate-705 cursor-pointer select-none">
                  Publish this educational lesson immediately
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowFormModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-205 text-slate-700 rounded-xl text-xs font-black uppercase cursor-pointer"
                >
                  Discard Changes
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow flex items-center gap-1"
                >
                  <Upload className="w-3.5 h-3.5 font-bold" /> {editingVideo ? 'Update Clip' : 'Publish Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
