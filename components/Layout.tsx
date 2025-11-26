import React, { useState, useEffect } from 'react';
import { Home, Calendar, User, LogOut, GraduationCap, Menu, X, Moon, Sun, Scan } from 'lucide-react';
import { ViewState } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  setView: (view: ViewState) => void;
  onLogout: () => void;
  userAvatar: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, setView, onLogout, userAvatar }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme) {
        return savedTheme === 'dark';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => {
        setView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`group flex items-center w-full px-4 py-3.5 mb-2 rounded-2xl transition-all duration-300 ease-out active:scale-95 ${
        currentView === view
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20'
          : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400'
      }`}
    >
      <Icon size={20} className={`mr-3 transition-transform duration-300 ${currentView === view ? 'scale-110' : 'group-hover:scale-110'}`} />
      <span className="font-semibold">{label}</span>
    </button>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans">
      <aside className="hidden md:flex flex-col w-72 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700 fixed h-full z-20 transition-colors duration-300 shadow-sm">
        <div className="p-8 flex items-center">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-2.5 rounded-xl mr-3 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
            <GraduationCap className="text-white" size={26} />
          </div>
          <h1 className="text-2xl font-bold font-heading text-slate-800 dark:text-white tracking-tight">
            Campus<span className="text-indigo-600 dark:text-indigo-400">Connect</span>
          </h1>
        </div>

        <nav className="flex-1 px-6 mt-2">
          <NavItem view="feed" icon={Home} label="Feed" />
          <NavItem view="events" icon={Calendar} label="Events" />
          <NavItem view="analyze" icon={Scan} label="Analyze" />
          <NavItem view="profile" icon={User} label="Profile" />
        </nav>

        <div className="p-6 border-t border-slate-100 dark:border-slate-700 space-y-3">
           <button
            onClick={toggleTheme}
            className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all active:scale-95"
          >
            {isDarkMode ? <Sun size={18} className="mr-3" /> : <Moon size={18} className="mr-3" />}
            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
          
          <div className="flex items-center px-4 py-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
            <img src={userAvatar} alt="Profile" className="w-9 h-9 rounded-full mr-3 object-cover border-2 border-white dark:border-slate-600 shadow-sm" />
            <div className="text-sm overflow-hidden">
              <p className="font-bold text-slate-700 dark:text-slate-200 font-heading truncate">My Account</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Online</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all active:scale-95"
          >
            <LogOut size={18} className="mr-3" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="md:hidden fixed top-0 w-full bg-white/90 dark:bg-slate-800/90 backdrop-blur-md z-30 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex justify-between items-center transition-colors duration-300">
        <div className="flex items-center">
          <GraduationCap className="text-indigo-600 dark:text-indigo-400 mr-2" size={24} />
          <span className="font-bold text-xl font-heading text-slate-800 dark:text-white">CampusConnect</span>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">
             {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-20 bg-white dark:bg-slate-800 pt-20 px-4 md:hidden animate-fade-in">
          <nav className="flex flex-col space-y-2">
            <NavItem view="feed" icon={Home} label="Feed" />
            <NavItem view="events" icon={Calendar} label="Events" />
            <NavItem view="analyze" icon={Scan} label="Analyze" />
            <NavItem view="profile" icon={User} label="Profile" />
            <hr className="my-4 border-slate-100 dark:border-slate-700" />
            <button
              onClick={onLogout}
              className="flex items-center w-full px-4 py-3 text-red-500 rounded-2xl hover:bg-red-50 dark:hover:bg-red-900/20 font-medium active:scale-95 transition-transform"
            >
              <LogOut size={20} className="mr-3" />
              Sign Out
            </button>
          </nav>
        </div>
      )}

      <main className="flex-1 md:ml-72 p-4 md:p-10 pt-24 md:pt-10 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
};