import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Briefcase, LayoutDashboard, FileText, LogOut, Settings, 
  BookOpen, Map, TrendingUp, PenTool, Users, ChevronLeft, ChevronRight, Database, ChevronDown
} from 'lucide-react';
import { Button } from './ui/Button';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { 
      name: 'Jobs', 
      icon: <Briefcase size={20} />,
      subItems: [
        { name: 'Job Search', path: '/job-search' },
        { name: 'Saved Jobs', path: '/job-search/saved' },
        { name: 'Application Tracker', path: '/jobs' }
      ]
    },
    { 
      name: 'Resume', 
      icon: <FileText size={20} />, 
      subItems: [
        { name: 'Create Resume', path: '/resume-builder' },
        { name: 'Analyze your resume', path: '/resume' },
        { name: 'My Resumes', path: '/my-resumes' }
      ]
    },
    { name: 'Interview Prep', path: '/interview-prep', icon: <BookOpen size={20} /> },
    { name: 'Career Roadmap', path: '/roadmap', icon: <Map size={20} /> },
    { name: 'Performance', path: '/performance', icon: <TrendingUp size={20} /> },
    { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
  ];

  if (!user) return null;

  return (
    <div 
      className={`relative flex flex-col h-screen bg-[#0a0a0a] border-r border-[#262626] transition-all duration-300 ease-in-out z-40 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-[#262626]">
        {!isCollapsed && (
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="bg-blue-600 p-1.5 rounded-md shrink-0 flex items-center justify-center">
              <Briefcase size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-[#fafafa] tracking-tight whitespace-nowrap">AIHireX</span>
          </div>
        )}
        {isCollapsed && (
          <div className="w-full flex justify-center">
             <div className="bg-blue-600 p-1.5 rounded-md flex items-center justify-center">
              <Briefcase size={18} className="text-white" />
            </div>
          </div>
        )}
      </div>

      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 bg-[#171717] border border-[#262626] rounded-full p-1 text-[#a3a3a3] hover:text-[#fafafa] z-50 transition-colors"
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <div className="flex-1 py-6 flex flex-col gap-1 px-3 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          if (item.subItems) {
            const isActive = item.subItems.some(sub => location.pathname === sub.path);
            const [isOpen, setIsOpen] = useState(isActive);
            return (
              <div key={item.name} className="flex flex-col">
                <button
                  onClick={() => {
                    if (isCollapsed) setIsCollapsed(false);
                    setIsOpen(!isOpen);
                  }}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-md transition-colors relative group ${
                    isActive
                      ? 'bg-[#171717] text-[#fafafa]'
                      : 'text-[#a3a3a3] hover:bg-[#171717]/50 hover:text-[#fafafa]'
                  }`}
                  title={isCollapsed ? item.name : undefined}
                >
                  <div className="flex items-center gap-3">
                    <div className={`shrink-0 ${isActive ? 'text-blue-500' : ''}`}>
                      {item.icon}
                    </div>
                    {!isCollapsed && (
                      <span className="font-medium text-sm whitespace-nowrap">{item.name}</span>
                    )}
                  </div>
                  {!isCollapsed && (
                    <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                  )}
                </button>
                {(!isCollapsed && isOpen) && (
                  <div className="flex flex-col gap-1 mt-1 ml-9">
                    {item.subItems.map((sub) => {
                      const isSubActive = location.pathname === sub.path;
                      return (
                        <Link
                          key={sub.name}
                          to={sub.path}
                          className={`px-3 py-2 rounded-md text-sm transition-colors ${
                            isSubActive
                              ? 'text-[#fafafa] bg-[#171717]/50 font-medium'
                              : 'text-[#a3a3a3] hover:text-[#fafafa] hover:bg-[#171717]/30'
                          }`}
                        >
                          {sub.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors relative group ${
                isActive
                  ? 'bg-[#171717] text-[#fafafa]'
                  : 'text-[#a3a3a3] hover:bg-[#171717]/50 hover:text-[#fafafa]'
              }`}
              title={isCollapsed ? item.name : undefined}
            >
              <div className={`shrink-0 ${isActive ? 'text-blue-500' : ''}`}>
                {item.icon}
              </div>
              {!isCollapsed && (
                <span className="font-medium text-sm whitespace-nowrap">{item.name}</span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-[#262626] flex flex-col gap-3">
        {!isCollapsed ? (
          <>
            {user.isAdmin && (
              <Link to="/admin" className="flex items-center justify-center gap-2 px-3 py-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-md hover:bg-purple-500/20 transition-colors text-xs font-semibold w-full mb-2">
                <Database size={14} />
                Admin Dashboard
              </Link>
            )}
            <Link to="/recruiter" className="flex items-center justify-center gap-2 px-3 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md hover:bg-emerald-500/20 transition-colors text-xs font-semibold w-full">
              <Users size={14} />
              Recruiter Portal
            </Link>
            <div className="flex items-center justify-between mt-2">
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-medium text-[#fafafa] truncate">{user.name}</span>
                <span className="text-xs text-[#a3a3a3] truncate">{user.email}</span>
              </div>
              <button onClick={handleLogout} className="p-2 text-[#a3a3a3] hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors shrink-0" title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4">
             <Link to="/recruiter" className="p-2 bg-emerald-500/10 text-emerald-400 rounded-md hover:bg-emerald-500/20 transition-colors" title="Recruiter Portal">
              <Users size={16} />
            </Link>
            <button onClick={handleLogout} className="p-2 text-[#a3a3a3] hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors" title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
