import { useContext } from 'react';
import { NotificationContext } from '../context/NotificationContext';
import { Calendar, Clock, AlertCircle, X, CheckCircle2, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const NotificationPopup = () => {
  const { popupNotifications, closePopup, dismissNotification } = useContext(NotificationContext);
  const navigate = useNavigate();

  if (!popupNotifications || popupNotifications.length === 0) {
    return null;
  }

  // Cap visible floating popups to max 3 at a time to prevent screen clutter
  const visiblePopups = popupNotifications.slice(0, 3);

  return (
    <div className="fixed top-20 right-6 z-50 w-80 sm:w-96 space-y-3 pointer-events-none">
      {visiblePopups.map((n) => {
        const isHighPriority = n.priority === 'high';
        const isInterview = n.type === 'interview';

        return (
          <div
            key={n.id}
            className={`pointer-events-auto glass relative overflow-hidden rounded-xl p-4 transition-all duration-300 animate-in fade-in slide-in-from-right-8 ${
              isHighPriority 
                ? 'border-amber-500/50 bg-slate-900/90 shadow-lg shadow-amber-500/5' 
                : 'bg-slate-900/80 hover:bg-slate-900/95'
            }`}
          >
            {/* Left Accent Bar */}
            <div 
              className={`absolute left-0 top-0 bottom-0 w-1 ${
                isInterview ? 'bg-blue-500' : isHighPriority ? 'bg-amber-500' : 'bg-emerald-500'
              }`} 
            />

            <div className="flex items-start gap-3 pl-1">
              {/* Icon */}
              <div className={`mt-0.5 p-2 rounded-lg shrink-0 ${
                isInterview 
                  ? 'bg-blue-500/10 text-blue-400' 
                  : isHighPriority 
                    ? 'bg-amber-500/10 text-amber-400' 
                    : 'bg-emerald-500/10 text-emerald-400'
              }`}>
                {isInterview ? <Clock size={18} /> : <Calendar size={18} />}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {n.company}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                    isHighPriority ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {isHighPriority ? 'Urgent' : 'Reminder'}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-200 mt-1 line-clamp-2">
                  {n.message}
                </p>

                {n.role && (
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    {n.role}
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-3 mt-3 pt-2 border-t border-slate-800/80 text-xs">
                  <button
                    onClick={() => {
                      closePopup(n.id);
                      navigate('/jobs');
                    }}
                    className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium"
                  >
                    <span>View Job</span>
                    <ChevronRight size={12} />
                  </button>

                  <button
                    onClick={() => dismissNotification(n.id)}
                    className="flex items-center gap-1 text-slate-400 hover:text-emerald-400 ml-auto transition-colors"
                    title="Mark Done / Don't show again"
                  >
                    <CheckCircle2 size={12} />
                    <span>Done</span>
                  </button>
                </div>
              </div>

              {/* Close / Hide Button */}
              <button
                onClick={() => closePopup(n.id)}
                className="text-slate-500 hover:text-slate-300 p-1 shrink-0 transition-colors"
                title="Dismiss popup"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default NotificationPopup;
