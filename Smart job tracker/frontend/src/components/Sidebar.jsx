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
    { name: 'Overview', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Find Jobs', path: '/job-search', icon: <Briefcase size={20} /> },
    { 
      name: 'Resume', 
      icon: <FileText size={20} />,
      subItems: [
        { 
          name: 'Build Your Resume', 
          path: '/resume-builder',
          icon: <PenTool size={16} />,
          matchPaths: ['/resume-builder', '/resume-editor']
        },
        { 
          name: 'My Resume', 
          path: '/my-resumes',
          icon: <FileText size={16} />,
          matchPaths: ['/my-resumes', '/resume']
        },
      ]
    },
    { name: 'AI Mock Interview', path: '/interview-prep', icon: <BookOpen size={20} /> },
    { name: 'Career Roadmap', path: '/roadmap', icon: <Map size={20} /> },
    { name: 'My Progress', path: '/performance', icon: <TrendingUp size={20} /> },
    { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
  ];

  const isSubItemActive = (sub) => {
    if (location.pathname === sub.path) return true;
    if (sub.matchPaths) {
      return sub.matchPaths.some(
        (p) => location.pathname === p || location.pathname.startsWith(p + '/')
      );
    }
    return false;
  };

  const isItemActive = (item) => {
    if (item.subItems) {
      return item.subItems.some(sub => isSubItemActive(sub));
    }
    return location.pathname === item.path;
  };

  const [openMenus, setOpenMenus] = useState(() => {
    const isResumeActive =
      location.pathname === '/resume-builder' ||
      location.pathname.startsWith('/resume-editor') ||
      location.pathname === '/my-resumes' ||
      location.pathname === '/resume';
    return {
      Resume: isResumeActive || true,
    };
  });

  // Automatically keep parent menu open if user navigates to any sub-item
  React.useEffect(() => {
    navItems.forEach((item) => {
      if (item.subItems && item.subItems.some((sub) => isSubItemActive(sub))) {
        setOpenMenus((prev) => ({ ...prev, [item.name]: true }));
      }
    });
  }, [location.pathname]);

  const toggleMenu = (menuName) => {
    if (isCollapsed) {
      setIsCollapsed(false);
      setOpenMenus((prev) => ({ ...prev, [menuName]: true }));
    } else {
      setOpenMenus((prev) => ({
        ...prev,
        [menuName]: !prev[menuName],
      }));
    }
  };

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
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-1.5 rounded-lg shrink-0 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Briefcase size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-[#fafafa] tracking-tight whitespace-nowrap">AIHire<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">X</span></span>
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
            const isParentActive = isItemActive(item);
            const isOpen = Boolean(openMenus[item.name]);
            const menuId = `submenu-${item.name.toLowerCase().replace(/\s+/g, '-')}`;

            return (
              <div key={item.name} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => toggleMenu(item.name)}
                  aria-expanded={isOpen}
                  aria-controls={menuId}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 relative group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isParentActive
                      ? 'bg-white/10 text-white font-medium border border-white/10 shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                  title={isCollapsed ? `${item.name} (Click to expand)` : undefined}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`shrink-0 transition-colors ${
                        isParentActive ? 'text-blue-400' : 'text-zinc-400 group-hover:text-white'
                      }`}
                    >
                      {item.icon}
                    </div>
                    {!isCollapsed && (
                      <span className="font-medium text-sm whitespace-nowrap">{item.name}</span>
                    )}
                  </div>
                  {!isCollapsed && (
                    <ChevronDown
                      size={15}
                      className={`transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-blue-400' : 'text-zinc-400 group-hover:text-zinc-200'
                      }`}
                    />
                  )}
                </button>

                {(!isCollapsed && isOpen) && (
                  <div
                    id={menuId}
                    role="region"
                    aria-label={`${item.name} submenu`}
                    className="flex flex-col gap-1 mt-1.5 pl-3 ml-5 border-l border-[#262626]"
                  >
                    {item.subItems.map((sub) => {
                      const isSubActive = isSubItemActive(sub);
                      return (
                        <Link
                          key={sub.name}
                          to={sub.path}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 group/sub ${
                            isSubActive
                              ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                              : 'text-zinc-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <div className={`shrink-0 ${isSubActive ? 'text-white' : 'text-zinc-400 group-hover/sub:text-zinc-200'}`}>
                            {sub.icon}
                          </div>
                          <span className="whitespace-nowrap text-sm">{sub.name}</span>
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
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 relative group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
              title={isCollapsed ? item.name : undefined}
            >
              <div className={`shrink-0 ${isActive ? 'text-white' : ''}`}>
                {item.icon}
              </div>
              {!isCollapsed && (
                <span className="text-sm whitespace-nowrap">{item.name}</span>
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
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm shrink-0">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-sm font-medium text-[#fafafa] truncate">{user.name}</span>
                  <span className="text-xs text-[#a3a3a3] truncate">{user.email}</span>
                </div>
              </div>
              <button onClick={handleLogout} className="p-2 text-[#a3a3a3] hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors shrink-0" title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4">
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
