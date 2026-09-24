import React from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { MapPin, Laptop, DollarSign, GraduationCap, Calendar, Edit2, Trash2, Link, Globe, ExternalLink, Star } from 'lucide-react';

const KanbanBoard = ({ jobs, handleStatusChange, openEditModal, handleDelete, toggleBookmark }) => {
  const columns = ['Saved', 'Interested', 'Applied', 'Interview Scheduled', 'Interview Completed', 'Offer Received', 'Rejected', 'Accepted'];

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    handleStatusChange(draggableId, destination.droppableId);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Saved': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
      case 'Interested': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'Applied': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Interview Scheduled': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Interview Completed': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'Offer Received': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Rejected': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'Accepted': return 'bg-teal-500/20 text-teal-400 border-teal-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4 min-h-[600px] snap-x snap-mandatory">
        {columns.map(status => {
          const columnJobs = jobs.filter(job => job.status === status);
          
          return (
            <div key={status} className="flex flex-col bg-slate-800/40 rounded-xl p-4 min-w-[320px] max-w-[320px] border border-slate-700/50 snap-center">
              <div className="flex justify-between items-center mb-4">
                <h3 className={`font-bold px-3 py-1 rounded-full text-sm border ${getStatusColor(status)}`}>
                  {status}
                </h3>
                <span className="text-slate-400 text-sm font-medium bg-slate-800 px-2 py-1 rounded-md">
                  {columnJobs.length}
                </span>
              </div>
              
              <Droppable droppableId={status}>
                {(provided, snapshot) => (
                  <div 
                    ref={provided.innerRef} 
                    {...provided.droppableProps}
                    className={`flex-1 flex flex-col gap-3 min-h-[150px] transition-colors rounded-lg p-1 ${snapshot.isDraggingOver ? 'bg-slate-700/20' : ''}`}
                  >
                    {columnJobs.map((job, index) => (
                      <Draggable key={job._id} draggableId={job._id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`glass border border-slate-700/50 rounded-xl p-4 hover:border-slate-500 transition-all ${snapshot.isDragging ? 'shadow-lg shadow-black/50 rotate-2 z-50' : ''}`}
                            style={{ ...provided.draggableProps.style }}
                          >
                            <div className="flex items-start gap-3 mb-3">
                              <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 border border-slate-700/50">
                                <img 
                                  src={`https://logo.clearbit.com/${job.company.replace(/\s+/g, '').toLowerCase()}.com`} 
                                  alt={`${job.company} logo`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.onerror = null; 
                                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(job.company)}&background=1e293b&color=fff&size=40&bold=true`;
                                  }}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-0.5">
                                  <h4 className="text-base font-bold text-white truncate" title={job.company}>{job.company}</h4>
                                  <button 
                                    onClick={() => toggleBookmark(job)} 
                                    className="text-slate-400 hover:text-yellow-400 transition-colors ml-1 shrink-0 focus:outline-none"
                                    title={job.isBookmarked ? "Remove Bookmark" : "Bookmark Job"}
                                  >
                                    <Star size={16} className={job.isBookmarked ? "fill-yellow-400 text-yellow-400" : ""} />
                                  </button>
                                </div>
                                <p className="text-blue-400 font-medium text-sm truncate" title={job.role}>{job.role}</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 mb-3">
                              {job.location && (
                                <div className="flex items-center gap-1.5 text-slate-300 bg-slate-800/30 px-2 py-1 rounded text-xs border border-slate-700/30">
                                  <MapPin size={12} className="text-slate-400 shrink-0" />
                                  <span className="truncate" title={job.location}>{job.location}</span>
                                </div>
                              )}
                              {job.workMode && (
                                <div className="flex items-center gap-1.5 text-slate-300 bg-slate-800/30 px-2 py-1 rounded text-xs border border-slate-700/30">
                                  <Laptop size={12} className="text-slate-400 shrink-0" />
                                  <span className="truncate" title={job.workMode}>{job.workMode}</span>
                                </div>
                              )}
                              {job.salary && (
                                <div className="flex items-center gap-1.5 text-slate-300 bg-slate-800/30 px-2 py-1 rounded text-xs border border-slate-700/30">
                                  <DollarSign size={12} className="text-slate-400 shrink-0" />
                                  <span className="truncate" title={job.salary}>{job.salary}</span>
                                </div>
                              )}
                              {job.experience && (
                                <div className="flex items-center gap-1.5 text-slate-300 bg-slate-800/30 px-2 py-1 rounded text-xs border border-slate-700/30">
                                  <GraduationCap size={12} className="text-slate-400 shrink-0" />
                                  <span className="truncate" title={job.experience}>{job.experience}</span>
                                </div>
                              )}
                            </div>
                            
                            {/* Links */}
                            {(job.jobLink || job.companyWebsite || job.linkedinLink) && (
                              <div className="flex flex-wrap gap-1.5 mb-3">
                                {job.jobLink && (
                                  <a href={job.jobLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 px-2 py-1 rounded transition-colors border border-blue-500/20">
                                    <Link size={10} /> View Job
                                  </a>
                                )}
                                {job.companyWebsite && (
                                  <a href={job.companyWebsite} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] font-medium bg-slate-700/50 text-slate-300 hover:bg-slate-700 px-2 py-1 rounded transition-colors border border-slate-600/50">
                                    <Globe size={10} /> Company
                                  </a>
                                )}
                                {job.linkedinLink && (
                                  <a href={job.linkedinLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] font-medium bg-[#70b5f9]/10 text-[#70b5f9] hover:bg-[#70b5f9]/20 px-2 py-1 rounded transition-colors border border-[#70b5f9]/20">
                                    <ExternalLink size={10} /> LinkedIn
                                  </a>
                                )}
                              </div>
                            )}
                            
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700/50">
                              <div className="flex items-center gap-1 text-xs text-slate-400">
                                <Calendar size={12} />
                                <span>{new Date(job.dateApplied).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                              </div>
                              <div className="flex gap-1">
                                <button 
                                  onClick={() => openEditModal(job)}
                                  className="p-1.5 text-slate-400 hover:text-blue-400 bg-slate-800/50 hover:bg-blue-500/10 rounded transition-colors"
                                  title="Edit"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button 
                                  onClick={() => handleDelete(job._id)}
                                  className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800/50 hover:bg-red-500/10 rounded transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
};

export default KanbanBoard;
