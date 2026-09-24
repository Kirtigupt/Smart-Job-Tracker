import React, { useContext, useState, useRef, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { NotificationContext } from '../context/NotificationContext';
import { Bell, X, Calendar, Clock, CheckCircle2 } from 'lucide-react';

const TopHeader = () => {
  const location = useLocation();
  const { 
    notifications, 
    unreadCount, 
    dismissNotification, 
    clearAllNotifications 
  } = useContext(NotificationContext) || {};
  
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path === '/jobs') return 'Job Applications';
    if (path === '/resume') return 'Resume AI Analyzer';
    if (path === '/resume-builder') return 'Resume Builder';
    if (path === '/interview-prep') return 'Interview Preparation';
    if (path === '/roadmap') return 'Career Roadmap';
    if (path === '/performance') return 'Performance Analytics';
    if (path === '/settings') return 'Settings';
    if (path === '/recruiter') return 'Recruiter Portal';
    return path.substring(1).split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <header className="h-16 border-b border-[#262626] bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold text-[#fafafa] tracking-tight">{getBreadcrumb()}</h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 rounded-md transition-all relative ${
              showNotifications 
                ? 'bg-[#171717] text-blue-400' 
                : 'text-[#a3a3a3] hover:text-[#fafafa] hover:bg-[#171717]'
            }`}
            title="Notifications"
          >
            <Bell size={18} className={unreadCount > 0 ? 'animate-pulse-glow' : ''} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0a0a0a] shadow-2xl border border-[#262626] rounded-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#262626] bg-[#171717]/50">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="bg-blue-500/20 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {notifications && notifications.length > 0 && (
                  <button
                    onClick={clearAllNotifications}
                    className="text-[11px] text-[#a3a3a3] hover:text-red-400 transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#262626] custom-scrollbar">
                {!notifications || notifications.length === 0 ? (
                  <div className="p-6 text-center">
                    <CheckCircle2 size={32} className="mx-auto text-[#3f3f46] mb-2" />
                    <p className="text-xs text-[#a3a3a3] font-medium">All caught up!</p>
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div key={item.id} className="p-3.5 hover:bg-[#171717]/50 transition-colors relative group flex gap-3">
                      <div className="shrink-0 p-2 rounded-md h-fit bg-[#171717] border border-[#262626]">
                        {item.type === 'interview' ? <Clock size={14} className="text-blue-400" /> : <Calendar size={14} className="text-[#a3a3a3]" />}
                      </div>
                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#fafafa] truncate">{item.company}</span>
                          {item.priority === 'high' && (
                            <span className="bg-blue-500 text-white text-[9px] font-bold px-1.5 py-0.2 rounded">Urgent</span>
                          )}
                        </div>
                        <p className="text-xs text-[#a3a3a3] mt-1 leading-snug">{item.message}</p>
                      </div>
                      <button
                        onClick={() => dismissNotification(item.id)}
                        className="absolute top-3 right-3 p-1 text-[#a3a3a3] hover:text-[#fafafa] hover:bg-[#262626] rounded opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopHeader;
