import React, { useState } from 'react';
import { Mail, BookOpen, User as UserIcon, Award, Eye, Heart, MessageCircle, Edit2, Check, X, Settings, Shield, Trash2, Key } from 'lucide-react';
import { User, Post } from '../types';

interface ProfileProps {
  user: User;
  posts: Post[];
  onUpdateProfile: (data: Partial<User>) => Promise<void>;
  onChangePassword: (newPass: string) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
}

export const Profile: React.FC<ProfileProps> = ({ user, posts, onUpdateProfile, onChangePassword, onDeleteAccount }) => {
  const userPosts = posts.filter(p => p.userId === user.id);
  
  const totalLikes = userPosts.reduce((acc, post) => acc + post.likes.length, 0);
  const totalComments = userPosts.reduce((acc, post) => acc + post.comments.length, 0);
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user.name,
    major: user.major || '',
    section: user.section || '',
    classYear: user.classYear || '',
    bio: user.bio || ''
  });

  const [showSettings, setShowSettings] = useState(false);
  const [password, setPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      await onUpdateProfile(editForm);
      setIsEditing(false);
    } catch (error) {
      alert("Failed to save profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }
    try {
      await onChangePassword(password);
      alert("Password updated successfully!");
      setPassword('');
    } catch (error: any) {
      alert("Error updating password: " + error.message);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      try {
        await onDeleteAccount();
      } catch (error: any) {
        alert("Failed to delete account: " + error.message);
      }
    }
  };

  const StatCard = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: string | number, color: string }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col items-center text-center transition-all hover:shadow-md hover:-translate-y-1">
      <div className={`p-3 rounded-xl ${color} bg-opacity-10 mb-3`}>
        <Icon className={color} size={24} />
      </div>
      <h4 className="text-2xl font-bold font-heading text-slate-900 dark:text-white mb-1">{value}</h4>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );

  const formatDate = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return timestamp; 
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return timestamp;
    }
  };

  return (
    <div className="max-w-5xl mx-auto animate-fade-in-up">
      <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden mb-8 transition-colors group">
        <div className="h-40 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] animate-gradient"></div>
        <div className="px-8 md:px-12 pb-10">
          <div className="relative flex justify-between items-end -mt-16 mb-8">
            <div className="relative">
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-32 h-32 md:w-40 md:h-40 rounded-full border-[6px] border-white dark:border-slate-800 shadow-xl object-cover bg-white dark:bg-slate-700 transition-transform duration-500 hover:scale-105" 
              />
              <div className="absolute bottom-4 right-4 w-6 h-6 bg-green-500 border-4 border-white dark:border-slate-800 rounded-full"></div>
            </div>
            
            <div className="flex space-x-3">
               {isEditing ? (
                 <>
                   <button 
                     onClick={handleSaveProfile}
                     disabled={isSaving}
                     className="bg-green-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md hover:bg-green-600 active:scale-95 flex items-center"
                   >
                     <Check size={16} className="mr-2" /> Save
                   </button>
                   <button 
                     onClick={() => setIsEditing(false)}
                     disabled={isSaving}
                     className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all hover:bg-slate-300 dark:hover:bg-slate-600 active:scale-95 flex items-center"
                   >
                     <X size={16} />
                   </button>
                 </>
               ) : (
                 <>
                  <button 
                    onClick={() => setShowSettings(!showSettings)}
                    className="bg-white dark:bg-slate-700 text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-600 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all border border-slate-200 dark:border-slate-600 shadow-sm hover:shadow-md active:scale-95 flex items-center"
                  >
                    <Settings size={18} />
                  </button>
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="bg-indigo-600 text-white hover:bg-indigo-700 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 active:scale-95 flex items-center"
                  >
                    <Edit2 size={16} className="mr-2" /> Edit Profile
                  </button>
                 </>
               )}
            </div>
          </div>
          
          <div>
            {isEditing ? (
              <div className="space-y-4 max-w-2xl animate-fade-in">
                <input 
                  type="text" 
                  value={editForm.name} 
                  onChange={e => setEditForm({...editForm, name: e.target.value})}
                  className="w-full text-3xl font-bold font-heading bg-slate-50 dark:bg-slate-900 border-b-2 border-indigo-500 outline-none px-2 py-1 rounded-t-lg text-slate-900 dark:text-white"
                  placeholder="Your Name"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    value={editForm.major} 
                    onChange={e => setEditForm({...editForm, major: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500"
                    placeholder="Major (e.g. Computer Science)"
                  />
                  <input 
                    type="text" 
                    value={editForm.classYear} 
                    onChange={e => setEditForm({...editForm, classYear: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500"
                    placeholder="Class Year (e.g. 2026)"
                  />
                  <input 
                    type="text" 
                    value={editForm.section} 
                    onChange={e => setEditForm({...editForm, section: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500"
                    placeholder="Section (e.g. A, B, CS-1)"
                  />
                </div>
                <textarea 
                  value={editForm.bio} 
                  onChange={e => setEditForm({...editForm, bio: e.target.value})}
                  rows={3}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500 resize-none text-lg"
                  placeholder="Write a short bio..."
                />
              </div>
            ) : (
              <div className="animate-fade-in">
                <h1 className="text-4xl font-bold font-heading text-slate-900 dark:text-white mb-2 tracking-tight">{user.name}</h1>
                <p className="text-indigo-600 dark:text-indigo-400 font-semibold text-lg mb-6 flex items-center flex-wrap gap-2">
                  {user.major} 
                  {(user.classYear || user.section) && <span className="text-slate-300 dark:text-slate-600">•</span>}
                  {user.classYear && <span className="text-slate-500 dark:text-slate-400 text-base font-normal">Class of {user.classYear}</span>}
                  {user.section && <span className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs px-2 py-1 rounded-md ml-2">Sec {user.section}</span>}
                </p>
                <p className="text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed mb-8 text-lg">{user.bio}</p>
                
                <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                  <div className="flex items-center bg-slate-50 dark:bg-slate-900/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-700/50">
                    <Mail size={18} className="mr-2.5 text-indigo-500" />
                    {user.email}
                  </div>
                  <div className="flex items-center bg-slate-50 dark:bg-slate-900/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-700/50">
                    <BookOpen size={18} className="mr-2.5 text-indigo-500" />
                    Active Student
                  </div>
                  <div className="flex items-center bg-slate-50 dark:bg-slate-900/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-700/50">
                    <Award size={18} className="mr-2.5 text-indigo-500" />
                    Verified
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {showSettings && (
           <div className="border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 p-8 animate-fade-in-up">
              <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-white mb-6 flex items-center">
                <Shield size={22} className="mr-2 text-indigo-600" /> Account Security
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                  <h4 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center"><Key size={18} className="mr-2"/> Change Password</h4>
                  <form onSubmit={handlePasswordChange} className="space-y-3">
                    <input 
                      type="password" 
                      placeholder="New Password (min 6 chars)"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                    />
                    <button 
                      type="submit" 
                      disabled={!password}
                      className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-xl hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-50"
                    >
                      Update Password
                    </button>
                  </form>
                </div>

                <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-2xl border border-red-100 dark:border-red-900/30 flex flex-col justify-between">
                   <div>
                     <h4 className="font-bold text-red-700 dark:text-red-400 mb-2 flex items-center"><Trash2 size={18} className="mr-2"/> Danger Zone</h4>
                     <p className="text-xs text-red-600/80 dark:text-red-400/70 mb-4">Permanently delete your account and all associated data.</p>
                   </div>
                   <button 
                     onClick={handleDelete}
                     className="w-full bg-white border border-red-200 text-red-600 font-semibold py-2.5 rounded-xl hover:bg-red-50 active:scale-95 transition-all"
                   >
                     Delete Account
                   </button>
                </div>
              </div>
           </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <StatCard 
          icon={Heart} 
          label="Likes Received" 
          value={totalLikes} 
          color="text-red-500" 
        />
        <StatCard 
          icon={MessageCircle} 
          label="Comments Received" 
          value={totalComments} 
          color="text-blue-500" 
        />
        <StatCard 
          icon={Eye} 
          label="Profile Views" 
          value={user.views || 0} 
          color="text-emerald-500" 
        />
      </div>

      <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white mb-6 px-2 flex items-center">
        My Activity
        <span className="ml-3 text-sm font-normal text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">{userPosts.length} posts</span>
      </h2>
      <div className="grid gap-6">
        {userPosts.length > 0 ? (
          userPosts.map((post, idx) => (
            <div 
              key={post.id} 
              className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm transition-all hover:shadow-md animate-fade-in-up"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium text-slate-400">{formatDate(post.timestamp)}</span>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-full">
                  {post.likes.length} Likes
                </span>
              </div>
              <p className="text-slate-800 dark:text-slate-200 text-lg leading-relaxed">{post.content}</p>
            </div>
          ))
        ) : (
          <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 border-dashed transition-colors">
            <div className="inline-flex bg-slate-50 dark:bg-slate-900 p-4 rounded-full mb-4">
              <UserIcon className="text-slate-400" size={32} />
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">No activity yet</p>
          </div>
        )}
      </div>
    </div>
  );
};