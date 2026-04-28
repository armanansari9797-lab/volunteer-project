import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import { db } from '../../lib/firebase';
import { where, doc, updateDoc } from 'firebase/firestore';
import { 
  Plus, 
  Search, 
  MapPin, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp,
  MessageSquare,
  FileText,
  BarChart3,
  X,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { RequirementForm } from './RequirementForm';
import { ChatWindow } from '../chat/ChatWindow';

export function OrganizerDashboard() {
  const { user, profile } = useAuth();
  const [showPostForm, setShowPostForm] = useState(false);
  const [activeChat, setActiveChat] = useState<{ id: string, title: string } | null>(null);
  const [viewingFeedbackRequirement, setViewingFeedbackRequirement] = useState<{ id: string, title: string } | null>(null);
  
  const { data: myRequirements, loading } = useCollection('requirements', 
    user ? [where('organizerId', '==', user.uid)] : []
  );

  const stats = [
    { label: 'Active Missions', value: myRequirements.filter(r => r.status === 'active').length, icon: TrendingUp, color: 'text-blue-500' },
    { label: 'Volunteers Matched', value: 0, icon: Users, color: 'text-green-500' },
    { label: 'Completion Rate', value: '0%', icon: CheckCircle2, color: 'text-purple-500' },
  ];

  if (showPostForm) {
    return <RequirementForm onComplete={() => setShowPostForm(false)} />;
  }

  return (
    <div className="space-y-12 pb-20">
      {!profile?.verified && (
        <div className="bg-yellow-400 border-4 border-black p-6 shadow-[8px_8px_0px_black] flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <AlertTriangle className="w-12 h-12 text-black animate-pulse" />
            <div>
              <h3 className="text-xl font-black uppercase italic tracking-tight">UNVERIFIED STATUS</h3>
              <p className="text-sm font-bold opacity-80 uppercase tracking-widest">Postings restricted until NGO registration is validated.</p>
            </div>
          </div>
          <button 
            className="w-full md:w-auto bg-black text-white px-8 py-3 font-black uppercase text-xs tracking-[0.2em] hover:bg-gray-800 transition-all shadow-[4px_4px_0px_rgba(0,0,0,0.2)]"
          >
            Upload Credentials
          </button>
        </div>
      )}

      <header className="flex justify-between items-end border-b-4 border-black pb-8">
        <div>
          <h1 className="text-6xl font-black tracking-tighter italic uppercase underline">MISSION CONTROL</h1>
          <p className="text-gray-400 font-mono text-sm uppercase tracking-widest mt-2">
            Sector: {profile?.organizerData?.orgName || 'Independent Organization'} // {user?.email}
          </p>
          {profile?.verified && (
            <div className="mt-4 flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1 border border-green-200 w-fit">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">Verified NGO</span>
            </div>
          )}
        </div>
        <button 
          onClick={() => setShowPostForm(true)}
          disabled={!profile?.verified}
          className="bg-black text-white px-8 py-4 font-black uppercase text-lg shadow-[8px_8px_0px_rgba(0,0,0,0.1)] hover:shadow-none translate-x-[-2px] translate-y-[-2px] transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          POST REQUIREMENT <Plus className="w-6 h-6" />
        </button>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white border-2 border-black p-6 shadow-[4px_4px_0px_black]">
            <div className="flex justify-between items-start">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
              <span className="text-4xl font-black">{stat.value}</span>
            </div>
            <p className="text-xs font-mono font-bold uppercase text-gray-500 mt-4 tracking-tighter">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_350px] gap-12">
        {/* Main Feed */}
        <section className="space-y-8">
          <div className="flex justify-between items-center bg-[#F9FAFB] p-4 border-2 border-black">
            <h2 className="text-xl font-black uppercase italic">Deployment Feed</h2>
            <div className="flex gap-2">
              <button className="px-4 py-1 bg-black text-white text-[10px] font-bold uppercase">All</button>
              <button className="px-4 py-1 text-[10px] font-bold uppercase hover:bg-gray-200">Active</button>
              <button className="px-4 py-1 text-[10px] font-bold uppercase hover:bg-gray-200">Completed</button>
            </div>
          </div>

          <div className="space-y-6">
            {myRequirements.length === 0 ? (
              <div className="p-20 text-center border-4 border-dashed border-gray-200">
                <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-400 font-mono uppercase text-xs">No missions deployed to local grid yet.</p>
              </div>
            ) : (
              myRequirements.map(requirement => (
                <motion.div 
                  layout
                  key={requirement.id}
                  className="bg-white border-4 border-black p-8 group hover:shadow-[12px_12px_0px_black] transition-all"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 text-[10px] font-black uppercase text-white 
                          ${requirement.urgency === 'critical' ? 'bg-red-600' : 'bg-black'}`}>
                          {requirement.urgency}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400 uppercase">Deployed {new Date(requirement.createdAt?.seconds * 1000).toLocaleDateString()}</span>
                      </div>
                      <h3 className="text-3xl font-black uppercase tracking-tighter leading-none">{requirement.needType} Mission</h3>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-mono font-bold text-gray-400 uppercase">Priority Index</div>
                      <div className="text-3xl font-black italic">{requirement.priorityScore || '??'}</div>
                    </div>
                  </div>

                  <p className="text-gray-600 line-clamp-2 font-medium mb-6 italic leading-relaxed">
                    "{requirement.description}"
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t-2 border-black pt-6">
                    <div className="space-y-1">
                      <span className="text-[8px] font-mono font-bold text-gray-400 uppercase flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Target
                      </span>
                      <p className="text-[10px] font-bold uppercase truncate">{requirement.location.address}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[8px] font-mono font-bold text-gray-400 uppercase flex items-center gap-1">
                        <Users className="w-3 h-3" /> Operatives
                      </span>
                      <p className="text-[10px] font-bold uppercase">{requirement.volunteersNeeded} Required</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[8px] font-mono font-bold text-gray-400 uppercase flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Window
                      </span>
                      <p className="text-[10px] font-bold uppercase">{requirement.preferredTime || 'Anytime'}</p>
                    </div>
                    <div className="flex items-center justify-end gap-3">
                      {requirement.status === 'completed' && (
                        <button 
                          onClick={() => setViewingFeedbackRequirement({ id: requirement.id, title: `${requirement.needType} MISSION` })}
                          className="bg-purple-50 text-purple-600 border-2 border-purple-200 px-3 py-2 text-[10px] font-black uppercase hover:bg-purple-100 transition-colors flex items-center gap-2"
                        >
                          <BarChart3 className="w-4 h-4" /> FEEDBACK
                        </button>
                      )}
                      <button 
                        onClick={() => setActiveChat({ id: requirement.id, title: `${requirement.needType} MISSION` })}
                        className="bg-white text-black border-2 border-black p-2 hover:bg-gray-100 transition-colors"
                      >
                        <MessageSquare className="w-5 h-5" />
                      </button>
                      <button className="bg-black text-white p-2 hover:bg-gray-800 transition-colors">
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {requirement.aiReasoning && (
                    <div className="mt-6 bg-[#F3F4F6] p-4 text-[10px] font-mono uppercase text-gray-500 leading-tight border-l-4 border-black">
                      <TrendingUp className="w-3 h-3 inline mr-2 text-black" />
                      AI ANALYSIS: {requirement.aiReasoning}
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        </section>

        {/* Sidebar */}
        <aside className="space-y-8">
          <div className="bg-black text-white p-6 shadow-[8px_8px_0px_rgba(0,0,0,0.1)]">
            <h3 className="text-lg font-black italic uppercase mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" /> Local Grid Analysis
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-gray-900 border border-gray-800">
                <p className="text-[10px] font-mono uppercase text-blue-400 mb-1">AI Recommendation</p>
                <p className="text-xs font-medium leading-relaxed">
                  Based on recent reports, sector 4G may require medical volunteers within 24 hours. Suggest deploying medical kits now.
                </p>
              </div>
              <div className="p-4 bg-gray-900 border border-gray-800">
                <p className="text-[10px] font-mono uppercase text-yellow-400 mb-1">Duplication Guard</p>
                <p className="text-xs font-medium">
                  Scanning for resource wastage... 0 overlaps detected.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border-2 border-black p-6">
            <h3 className="text-xs font-mono font-bold uppercase text-gray-400 mb-4 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" /> Active Channels
            </h3>
            <div className="space-y-4">
              <p className="text-[10px] text-gray-400 uppercase italic">No active volunteer communications in this grid segment.</p>
            </div>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {activeChat && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full max-w-md p-6 z-50 pointer-events-none"
          >
            <div className="h-full pointer-events-auto">
              <ChatWindow 
                collectionPath={`requirements/${activeChat.id}/messages`}
                title={activeChat.title}
                onClose={() => setActiveChat(null)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewingFeedbackRequirement && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white border-4 border-black shadow-[12px_12px_0px_black] max-w-2xl w-full max-h-[80vh] flex flex-col"
            >
              <header className="p-8 border-b-4 border-black flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-black uppercase italic tracking-tighter leading-none mb-2">Volunteer Feedback</h2>
                  <p className="text-gray-400 font-mono text-[10px] uppercase tracking-widest">{viewingFeedbackRequirement.title}</p>
                </div>
                <button onClick={() => setViewingFeedbackRequirement(null)} className="hover:text-red-500">
                  <X className="w-8 h-8" />
                </button>
              </header>
              <div className="flex-1 overflow-y-auto p-8">
                <FeedbackList requirementId={viewingFeedbackRequirement.id} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FeedbackList({ requirementId }: { requirementId: string }) {
  const { data: tasks, loading } = useCollection('tasks', [where('requirementId', '==', requirementId), where('status', '==', 'completed')]);

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-gray-200" /></div>;

  const tasksWithFeedback = tasks.filter((t: any) => t.feedback);

  if (tasksWithFeedback.length === 0) {
    return (
      <div className="text-center py-20 border-2 border-dashed border-gray-100">
        <p className="text-gray-400 font-mono text-xs uppercase">No feedback submitted for this mission yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {tasksWithFeedback.map((task: any) => (
        <div key={task.id} className="p-6 bg-[#F9FAFB] border-2 border-black">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-xs uppercase">
                {task.volunteerId.slice(0, 2)}
              </div>
              <span className="text-[10px] font-mono font-bold uppercase text-gray-400">ID: {task.volunteerId.slice(0, 8)}</span>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <div 
                  key={s} 
                  className={`w-3 h-3 border border-black ${task.feedback.rating >= s ? 'bg-yellow-400' : 'bg-white'}`}
                />
              ))}
            </div>
          </div>
          <p className="text-sm font-medium italic text-gray-700 leading-relaxed mb-4">
            "{task.feedback.comment || 'No comment provided.'}"
          </p>
          <div className="text-[8px] font-mono font-bold text-gray-300 uppercase">
            SUBMITTED: {new Date(task.feedback.submittedAt).toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}
