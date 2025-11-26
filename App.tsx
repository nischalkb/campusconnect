import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Feed } from './components/Feed';
import { Events } from './components/Events';
import { Profile } from './components/Profile';
import { Auth } from './components/Auth';
import { Chatbot } from './components/Chatbot';
import { Analyze } from './components/Analyze';
import { ViewState, Post, Event, User, Comment } from './types';
import firebase from './services/firebase';
import { auth, db, storage } from './services/firebase';
import { Loader2, Database, AlertTriangle, ExternalLink, Copy, Check, HardDrive } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [currentView, setCurrentView] = useState<ViewState>('feed');
  const [posts, setPosts] = useState<Post[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [permissionError, setPermissionError] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);
  const [errorType, setErrorType] = useState<'firestore' | 'storage'>('firestore');
  const [imageToAnalyze, setImageToAnalyze] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribeProfile: () => void;

    const unsubscribeAuth = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        // Sync basic user info to Firestore so it's queryable for guest lists
        db.collection('users').doc(firebaseUser.uid).set({
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
          email: firebaseUser.email,
          avatar: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(firebaseUser.email || 'User')}&background=random`
        }, { merge: true });

        const userDocRef = db.collection('users').doc(firebaseUser.uid);
        unsubscribeProfile = userDocRef.onSnapshot(
          (docSnap) => {
            const role = firebaseUser.email === 'lishonmiranda@gmail.com' ? 'admin' : 'student';
            const firestoreData = docSnap.data() || {};
            
            const mappedUser: User = {
              id: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
              email: firebaseUser.email || '',
              avatar: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(firebaseUser.email || 'User')}&background=random`,
              role: role,
              major: firestoreData.major || (role === 'admin' ? 'Campus Admin' : 'Undeclared'),
              bio: firestoreData.bio || (role === 'admin' ? 'Managing campus activities.' : 'Ready to connect!'),
              section: firestoreData.section || '',
              classYear: firestoreData.classYear || '',
              views: firestoreData.views || 0
            };
            setCurrentUser(mappedUser);
            setLoadingAuth(false);
          },
          (error) => {
            console.error("Error fetching user profile:", error);
            const role = firebaseUser.email === 'lishonmiranda@gmail.com' ? 'admin' : 'student';
            setCurrentUser({
              id: firebaseUser.uid,
              name: firebaseUser.displayName || 'Student',
              email: firebaseUser.email || '',
              avatar: firebaseUser.photoURL || '',
              role,
              major: 'Undeclared',
              bio: 'Ready to connect!'
            });
            if (error.code === 'permission-denied') {
              setErrorType('firestore');
              setPermissionError(true);
            }
            setLoadingAuth(false);
          }
        );
      } else {
        setCurrentUser(null);
        setLoadingAuth(false);
        if (unsubscribeProfile) unsubscribeProfile();
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const getAttendeeDetails = async (userIds: string[]): Promise<User[]> => {
    if (!userIds || userIds.length === 0) return [];
    
    // Fetch user details for the guest list
    const promises = userIds.map(async (uid) => {
      try {
        const doc = await db.collection('users').doc(uid).get();
        if (doc.exists) {
          const data = doc.data();
          return {
            id: uid,
            name: data?.name || 'Unknown User',
            email: data?.email || '',
            avatar: data?.avatar || `https://ui-avatars.com/api/?name=User&background=random`,
            role: 'student', // Default role for display
          } as User;
        }
      } catch (error) {
        console.error(`Error fetching user ${uid}`, error);
      }
      return null;
    });

    const results = await Promise.all(promises);
    return results.filter(user => user !== null) as User[];
  };

  const seedRobofiesta = async () => {
    try {
      const robofiesta: Omit<Event, 'id'> = {
        title: "RoboFiesta 2025",
        description: "The biggest robotics showcase on campus! Come see battle bots, AI demos, and drone racing. Join us for RoboFiesta 2025 - Where Innovation Meets Action! Competitions include RoboWar, Line Follower, Maze Solver, and a 24-hour Hackathon. Open to all departments.",
        date: new Date(Date.now() + 86400000 * 14).toISOString(), 
        location: "Engineering Quad",
        organizer: "Robotics Club",
        attendees: [],
        image: "https://www.robofiesta.in/_next/image?url=%2Fimg%2Flogo.png&w=1080&q=75",
        category: "academic"
      };
      await db.collection('events').add(robofiesta);
    } catch (e: any) {
      if (e.code !== 'permission-denied') console.error("Error seeding event:", e);
    }
  };

  const seedDemoData = async () => {
    if (!currentUser) return;

    try {
      const demoPosts: Omit<Post, 'id'>[] = [
        {
          userId: 'demo_user_1',
          userName: 'Sarah Jenkins',
          userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
          userMajor: 'Biology',
          content: "Can anyone identify this plant I found near the science block? It looks super cool but I'm not sure if it's native. Trying out the new AI Analysis feature! 🌿",
          tags: ['biology', 'nature', 'question'],
          image: 'https://images.unsplash.com/photo-1453847668862-487637052f8a?auto=format&fit=crop&q=80&w=1000',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          likes: [],
          comments: [
            {
                id: 'c1',
                userId: 'demo_user_2',
                userName: 'David Chen',
                userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
                content: 'That looks like a Fern to me! Maybe a Boston Fern?',
                timestamp: new Date(Date.now() - 3000000).toISOString()
            }
          ]
        },
        {
          userId: 'demo_user_2',
          userName: 'David Chen',
          userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
          userMajor: 'Computer Science',
          content: "Just finished the prototype for the hackathon! What do you guys think of the UI? #robofiesta is going to be lit this year! 🔥💻",
          tags: ['cs', 'hackathon', 'project', 'robofiesta'],
          image: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?auto=format&fit=crop&q=80&w=1000',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          likes: [],
          comments: [
            {
               id: 'c2',
               userId: 'demo_user_3',
               userName: 'Emily Zhang',
               userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
               content: 'Looks super clean! Love the color scheme.',
               timestamp: new Date(Date.now() - 6500000).toISOString()
            },
            {
               id: 'c3',
               userId: 'demo_user_1',
               userName: 'Sarah Jenkins',
               userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
               content: 'Can I join your team? I can help with the backend!',
               timestamp: new Date(Date.now() - 6000000).toISOString()
            }
          ]
        },
        {
           userId: 'demo_user_3',
           userName: 'Emily Zhang',
           userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
           userMajor: 'Architecture',
           content: 'Sunset view from the library roof is absolutely stunning today. Perfect study break spot. 🌅',
           tags: ['campus', 'views', 'chill'],
           image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=1000',
           timestamp: new Date(Date.now() - 18000000).toISOString(),
           likes: [],
           comments: []
        }
      ];

      for (const post of demoPosts) {
         await db.collection('posts').add(post);
      }
    } catch (e: any) {
      if (e.code !== 'permission-denied') console.error("Error seeding demo data:", e);
    }
  };

  useEffect(() => {
    if (!currentUser) return;

    const postsQuery = db.collection('posts').orderBy('timestamp', 'desc');
    
    const unsubPosts = postsQuery.onSnapshot(
      async (snapshot) => {
        const fetchedPosts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Post[];
        
        setPosts(fetchedPosts);
        setPermissionError(false);

        if (fetchedPosts.length === 0) {
          await seedDemoData();
        }
      },
      (error) => {
        if (error.code === 'permission-denied' || error.message.includes('Missing or insufficient permissions')) {
          console.warn("Firestore permission denied. Triggering setup modal.");
          setErrorType('firestore');
          setPermissionError(true);
        } else {
          console.error("Firestore Post Error:", error);
        }
      }
    );

    const eventsQuery = db.collection('events');
    const unsubEvents = eventsQuery.onSnapshot(
      async (snapshot) => {
        const fetchedEvents = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Event[];
        
        setEvents(fetchedEvents);

        const roboEvent = fetchedEvents.find(e => e.title === 'RoboFiesta 2025');
        
        const correctImage = "https://www.robofiesta.in/_next/image?url=%2Fimg%2Flogo.png&w=1080&q=75";
        const correctOrganizer = "Robotics Club";
        const correctLocation = "Engineering Quad";

        if (!roboEvent) {
          await seedRobofiesta();
        } else {
          if (roboEvent.image !== correctImage || roboEvent.organizer !== correctOrganizer || roboEvent.location !== correctLocation) {
            console.log("Fixing RoboFiesta Event details...");
            const eventRef = db.collection('events').doc(roboEvent.id);
            await eventRef.update({ 
              image: correctImage,
              organizer: correctOrganizer,
              location: correctLocation,
              description: roboEvent.description.includes("battle bots") 
                ? roboEvent.description 
                : "The biggest robotics showcase on campus! Come see battle bots, AI demos, and drone racing. Join us for RoboFiesta 2025 - Where Innovation Meets Action! Competitions include RoboWar, Line Follower, Maze Solver, and a 24-hour Hackathon."
            });
          }
        }
      },
      (error) => {
        if (error.code === 'permission-denied' || error.message.includes('Missing or insufficient permissions')) {
           setErrorType('firestore');
           setPermissionError(true);
        } else {
           console.error("Firestore Event Error:", error);
        }
      }
    );

    return () => {
      unsubPosts();
      unsubEvents();
    };
  }, [currentUser?.id]);


  const handleLogout = async () => {
    try {
      await auth.signOut();
      setCurrentView('feed');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleUpdateProfile = async (data: Partial<User>) => {
    if (!auth.currentUser || !currentUser) return;
    try {
      if (data.name && data.name !== currentUser.name) {
        await auth.currentUser.updateProfile({ displayName: data.name });
      }

      const userRef = db.collection('users').doc(currentUser.id);
      await userRef.set({
        bio: data.bio || '',
        major: data.major || '',
        section: data.section || '',
        classYear: data.classYear || '',
        views: currentUser.views || 0
      }, { merge: true });

    } catch (e: any) {
      console.error("Update profile error:", e);
      if (e.code === 'permission-denied') {
        setErrorType('firestore');
        setPermissionError(true);
      }
      throw e;
    }
  };

  const handleChangePassword = async (newPassword: string) => {
    if (!auth.currentUser) return;
    await auth.currentUser.updatePassword(newPassword);
  };

  const handleDeleteAccount = async () => {
    if (!auth.currentUser) return;
    try {
      await db.collection('users').doc(auth.currentUser.uid).delete();
      await auth.currentUser.delete();
      setCurrentUser(null);
    } catch (e: any) {
      console.error("Delete account error:", e);
      if (e.code === 'auth/requires-recent-login') {
        alert("For security, please sign out and sign in again before deleting your account.");
      }
      throw e;
    }
  };

  const handleAddPost = async (content: string, tags: string[], imageFile?: File): Promise<boolean> => {
    if (!currentUser) return false;
    let imageUrl = '';
    if (imageFile) {
      try {
        const storageRef = storage.ref(`posts/${currentUser.id}/${Date.now()}_${imageFile.name}`);
        const snapshot = await storageRef.put(imageFile);
        imageUrl = await snapshot.ref.getDownloadURL();
      } catch (e: any) {
        console.warn("Storage Upload Error:", e);
        if (e.code === 'storage/unauthorized') {
          setErrorType('storage');
          setPermissionError(true);
        }
        return false;
      }
    }
    
    const newPost: Omit<Post, 'id'> = {
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      userMajor: currentUser.major || 'Student',
      content,
      timestamp: new Date().toISOString(),
      likes: [],
      comments: [],
      tags,
      ...(imageUrl ? { image: imageUrl } : {}) 
    };

    try {
      await db.collection('posts').add(newPost);
      return true;
    } catch (e: any) {
      console.error("Add Post Error:", e);
      if (e.code === 'permission-denied') {
        setErrorType('firestore');
        setPermissionError(true);
      }
      return false;
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await db.collection('posts').doc(postId).delete();
    } catch (e: any) {
      if (e.code === 'permission-denied') {
        setErrorType('firestore');
        setPermissionError(true);
      }
    }
  };

  const handleLikePost = async (postId: string) => {
    if (!currentUser) return;
    const post = posts.find(p => p.id === postId);
    if (!post || post.userId === currentUser.id) return;

    const postRef = db.collection('posts').doc(postId);
    const hasLiked = post.likes.includes(currentUser.id);

    try {
      if (hasLiked) {
        await postRef.update({ likes: firebase.firestore.FieldValue.arrayRemove(currentUser.id) });
      } else {
        await postRef.update({ likes: firebase.firestore.FieldValue.arrayUnion(currentUser.id) });
      }
    } catch (e: any) {
      if (e.code === 'permission-denied') {
        setErrorType('firestore');
        setPermissionError(true);
      }
    }
  };

  const handleAddComment = async (postId: string, content: string) => {
    if (!currentUser) return;
    const newComment: Comment = {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      content,
      timestamp: new Date().toISOString()
    };
    try {
      const postRef = db.collection('posts').doc(postId);
      await postRef.update({
        comments: firebase.firestore.FieldValue.arrayUnion(newComment)
      });
    } catch (e: any) {
      if (e.code === 'permission-denied') {
        setErrorType('firestore');
        setPermissionError(true);
      }
    }
  };

  const handleRSVP = async (eventId: string) => {
    if (!currentUser) return;
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    const eventRef = db.collection('events').doc(eventId);
    const isAttending = event.attendees.includes(currentUser.id);
    try {
      if (isAttending) {
        await eventRef.update({ attendees: firebase.firestore.FieldValue.arrayRemove(currentUser.id) });
      } else {
        await eventRef.update({ attendees: firebase.firestore.FieldValue.arrayUnion(currentUser.id) });
      }
    } catch (e: any) {
      if (e.code === 'permission-denied') {
        setErrorType('firestore');
        setPermissionError(true);
      }
    }
  };

  const handleAddEvent = async (newEventData: Omit<Event, 'id' | 'attendees'>) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      await db.collection('events').add({ ...newEventData, attendees: [] });
    } catch (e: any) {
      if (e.code === 'permission-denied') {
        setErrorType('firestore');
        setPermissionError(true);
      }
    }
  };

  const handleAnalyzeImage = (imageUrl: string) => {
    setImageToAnalyze(imageUrl);
    setCurrentView('analyze');
  };

  const copyRules = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedRules(true);
    setTimeout(() => setCopiedRules(false), 2000);
  };

  const firestoreRules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`;

  const storageRules = `rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}`;

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!currentUser) {
    return <Auth />;
  }

  return (
    <>
      <Layout 
        currentView={currentView} 
        setView={setCurrentView} 
        onLogout={handleLogout}
        userAvatar={currentUser.avatar}
      >
        {currentView === 'feed' && (
          <Feed 
            posts={posts} 
            currentUser={currentUser}
            onAddPost={handleAddPost}
            onLikePost={handleLikePost}
            onDeletePost={handleDeletePost}
            onAddComment={handleAddComment}
            onAnalyzeImage={handleAnalyzeImage}
          />
        )}
        
        {currentView === 'events' && (
          <Events 
            events={events} 
            currentUser={currentUser}
            onRSVP={handleRSVP}
            onAddEvent={handleAddEvent}
            isAdmin={currentUser.role === 'admin'}
            getAttendeeDetails={getAttendeeDetails}
          />
        )}

        {currentView === 'analyze' && (
          <Analyze initialImageUrl={imageToAnalyze} />
        )}
        
        {currentView === 'profile' && (
          <Profile 
            user={currentUser} 
            posts={posts} 
            onUpdateProfile={handleUpdateProfile}
            onChangePassword={handleChangePassword}
            onDeleteAccount={handleDeleteAccount}
          />
        )}

        <Chatbot />
      </Layout>

      {permissionError && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-red-100 dark:border-red-900/30 animate-scale-in">
            <div className="bg-red-500 p-6 flex items-center space-x-3 text-white">
              {errorType === 'firestore' ? <Database size={28} /> : <HardDrive size={28} />}
              <h3 className="text-xl font-bold font-heading">
                {errorType === 'firestore' ? 'Database Rules Setup' : 'Storage Rules Setup'}
              </h3>
            </div>
            
            <div className="p-8">
              <div className="flex space-x-2 mb-6 bg-slate-100 dark:bg-slate-700 p-1 rounded-xl">
                <button 
                  onClick={() => setErrorType('firestore')} 
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${errorType === 'firestore' ? 'bg-white dark:bg-slate-600 text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Firestore
                </button>
                <button 
                   onClick={() => setErrorType('storage')}
                   className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${errorType === 'storage' ? 'bg-white dark:bg-slate-600 text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Storage
                </button>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 text-orange-800 dark:text-orange-200 p-4 rounded-xl mb-6 flex items-start">
                <AlertTriangle className="flex-shrink-0 mr-3 mt-0.5" size={20} />
                <p className="text-sm">
                  {errorType === 'firestore' 
                    ? "Firestore permissions missing. Enable read/write for authenticated users." 
                    : "Storage permissions missing. You must enable permissions to upload images."}
                </p>
              </div>

              <h4 className="font-bold text-slate-900 dark:text-white mb-3 flex items-center">
                1. Copy these Rules
                <button 
                  onClick={() => copyRules(errorType === 'firestore' ? firestoreRules : storageRules)}
                  className="ml-auto flex items-center text-xs font-semibold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                >
                  {copiedRules ? <Check size={14} className="mr-1.5" /> : <Copy size={14} className="mr-1.5" />}
                  {copiedRules ? 'Copied!' : 'Copy Code'}
                </button>
              </h4>
              
              <div className="bg-slate-900 rounded-xl p-4 mb-6 overflow-x-auto">
                <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap">
                  {errorType === 'firestore' ? firestoreRules : storageRules}
                </pre>
              </div>

              <h4 className="font-bold text-slate-900 dark:text-white mb-3">2. Update Firebase Console</h4>
              <a 
                href={errorType === 'firestore' 
                  ? "https://console.firebase.google.com/u/0/project/campus-connect-4aaa0/firestore/rules" 
                  : "https://console.firebase.google.com/u/0/project/campus-connect-4aaa0/storage/rules"}
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between w-full bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 p-4 rounded-xl group transition-all border border-slate-200 dark:border-slate-600"
              >
                <div className="flex items-center">
                  <ExternalLink className="mr-3 text-indigo-500" size={20} />
                  <div className="text-left">
                    <span className="block font-semibold text-slate-800 dark:text-white text-sm">
                      Go to {errorType === 'firestore' ? 'Firestore' : 'Storage'} Rules
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">Paste the code and click "Publish"</span>
                  </div>
                </div>
                <ArrowRight size={18} className="text-slate-400 group-hover:translate-x-1 transition-transform" />
              </a>

              <button 
                onClick={() => window.location.reload()}
                className="mt-8 w-full bg-indigo-600 text-white font-bold py-3.5 rounded-xl hover:bg-indigo-700 transition-all shadow-lg active:scale-95"
              >
                I've Published the Rules, Refresh App
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const ArrowRight = ({ size, className }: { size: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
);

export default App;