import { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { 
  Briefcase, LayoutDashboard, FileText, LogOut, Menu, Settings, 
  BookOpen, Bell, X, Calendar, Clock, CheckCircle2, AlertCircle, Users, Map, TrendingUp, PenTool
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { 
    notifications, 
    unreadCount, 
    dismissNotification, 
    clearAllNotifications 
  } = useContext(NotificationContext) || {};
  
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Jobs', path: '/jobs', icon: <Briefcase size={20} /> },
    { name: 'Resume AI', path: '/resume', icon: <FileText size={20} /> },
    { name: 'Builder', path: '/resume-builder', icon: <PenTool size={20} /> },
    { name: 'Interview Prep', path: '/interview-prep', icon: <BookOpen size={20} /> },
    { name: 'Performance', path: '/performance', icon: <TrendingUp size={20} /> },
    { name: 'Career Roadmap', path: '/roadmap', icon: <Map size={20} /> },
    { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
  ];

  if (!user) return null;

  return (
    <nav className="sticky top-0 z-50 glass border-b-0 border-slate-700/50 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="bg-blue-500 p-2 rounded-lg">
          <Briefcase size={24} className="text-white" />
        </div>
        <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 hidden sm:block tracking-wide">AIHireX</span>
      </div>

      <div className="hidden md:flex items-center gap-1 bg-slate-800/50 p-1 rounded-xl">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              location.pathname === item.path
                ? 'bg-blue-500/20 text-blue-400'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
            }`}
          >
            {item.icon}
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications Dropdown Section */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 rounded-lg transition-all relative ${
              showNotifications 
                ? 'bg-slate-800 text-blue-400 ring-1 ring-blue-500/50' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Notifications"
          >
            <Bell size={20} className={unreadCount > 0 ? 'animate-wiggle' : ''} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
            )}
          </button>

          {/* Dropdown Panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-card p-0 shadow-2xl border border-slate-700/80 rounded-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              {/* Dropdown Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-slate-900/80 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Reminders</span>
                  {unreadCount > 0 && (
                    <span className="bg-blue-500/20 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {notifications && notifications.length > 0 && (
                  <button
                    onClick={clearAllNotifications}
                    className="text-[11px] text-slate-400 hover:text-red-400 transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Notification Items List */}
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60 custom-scrollbar">
                {!notifications || notifications.length === 0 ? (
                  <div className="p-6 text-center">
                    <CheckCircle2 size={32} className="mx-auto text-slate-600 mb-2" />
                    <p className="text-xs text-slate-400 font-medium">All caught up!</p>
                    <p className="text-[10px] text-slate-500 mt-1">No upcoming interviews or pending follow-ups.</p>
                  </div>
                ) : (
                  notifications.map((item) => {
                    const isHighPriority = item.priority === 'high';
                    const isInterview = item.type === 'interview';

                    return (
                      <div 
                        key={item.id} 
                        className={`p-3.5 hover:bg-slate-800/40 transition-colors relative group flex gap-3 ${
                          isHighPriority ? 'bg-blue-500/[0.02]' : ''
                        }`}
                      >
                        {/* Icon Indicator */}
                        <div className={`shrink-0 p-2 rounded-lg h-fit ${
                          isInterview 
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                            : isHighPriority
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-slate-800 text-slate-400 border border-slate-700/50'
                        }`}>
                          {isInterview ? <Clock size={16} /> : <Calendar size={16} />}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 pr-6">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-slate-200 truncate">
                              {item.company}
                            </span>
                            {isHighPriority && (
                              <span className="shrink-0 bg-blue-500 text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                                Urgent
                              </span>
                            )}
                          </div>
                          
                          {item.role && (
                            <p className="text-[11px] text-slate-400 truncate mt-0.5 font-medium">
                              {item.role}
                            </p>
                          )}

                          <p className="text-xs text-slate-300 mt-1 leading-snug">
                            {item.message}
                          </p>

                          {item.date && (
                            <span className="text-[10px] text-slate-500 block mt-1">
                              {new Date(item.date).toLocaleDateString(undefined, { 
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </span>
                          )}
                        </div>

                        {/* Dismiss Button */}
                        <button
                          onClick={() => dismissNotification(item.id)}
                          className="absolute top-3 right-3 p-1 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded opacity-0 group-hover:opacity-100 transition-all"
                          title="Dismiss reminder"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Dropdown Footer */}
              <div className="p-2 bg-slate-900/40 border-t border-slate-800 text-center">
                <Link 
                  to="/jobs" 
                  onClick={() => setShowNotifications(false)}
                  className="inline-block text-[11px] text-blue-400 hover:text-blue-300 font-medium py-1"
                >
                  View Application Board
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-slate-200">{user.name}</p>
          <p className="text-xs text-slate-400">{user.email}</p>
        </div>
        
        <div className="h-8 w-px bg-slate-700 mx-2 hidden sm:block"></div>
        
        <Link 
          to="/recruiter" 
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/20 transition-all font-semibold text-sm shadow-[0_0_10px_rgba(16,185,129,0.1)]"
        >
          <Users size={16} />
          Recruiter Portal
        </Link>
        
        <button
          onClick={handleLogout}
          className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
        <button className="md:hidden p-2 text-slate-400 hover:text-slate-200">
          <Menu size={24} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
