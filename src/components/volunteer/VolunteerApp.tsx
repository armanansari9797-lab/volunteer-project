import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import { db } from '../../lib/firebase';
import { doc, updateDoc, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { CheckCircle2, Clock, MapPin, Loader2, List, ClipboardCheck, User as UserIcon, Users, MessageSquare } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { ChatWindow } from '../chat/ChatWindow';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
import { motion, AnimatePresence } from 'motion/react';
import { ProfileUpload } from './ProfileUpload';
import { VolunteerProfileDetails } from './VolunteerProfileDetails';

export function VolunteerApp() {
  const { user } = useAuth();
  const [activeChat, setActiveChat] = useState<{ id: string, type: 'report' | 'requirement', title: string } | null>(null);
  const [completingTask, setCompletingTask] = useState<{ taskId: string, refId: string, type: 'report' | 'requirement' } | null>(null);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });

  const { data: reports, loading: reportsLoading } = useCollection<any>('reports', [where('status', '==', 'pending')]);
  const { data: requirements, loading: reqsLoading } = useCollection<any>('requirements', [where('status', '==', 'active')]);
  const { data: myTasks, loading: tasksLoading } = useCollection<any>('tasks', [where('volunteerId', '==', user?.uid), where('status', '==', 'active')]);

  const acceptTask = async (id: string, type: 'report' | 'requirement') => {
    if (!user) return;
    const taskId = `${id}_${user.uid}`;
    try {
      await setDoc(doc(db, 'tasks', taskId), {
        [type === 'report' ? 'reportId' : 'requirementId']: id,
        volunteerId: user.uid,
        status: 'active',
        assignedAt: serverTimestamp(),
        type
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `tasks/${taskId}`);
    }

    try {
      const collectionName = type === 'report' ? 'reports' : 'requirements';
      await updateDoc(doc(db, collectionName, id), {
        status: type === 'report' ? 'assigned' : 'active',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${type === 'report' ? 'reports' : 'requirements'}/${id}`);
    }
  };

  const completeTask = async (taskId: string, refId: string, type: 'report' | 'requirement', feedbackData: any) => {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        status: 'completed',
        completedAt: serverTimestamp(),
        feedback: {
          ...feedbackData,
          submittedAt: new Date().toISOString()
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
    }

    try {
      const collectionName = type === 'report' ? 'reports' : 'requirements';
      await updateDoc(doc(db, collectionName, refId), {
        status: 'completed',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${type === 'report' ? 'reports' : 'requirements'}/${refId}`);
    }
    setCompletingTask(null);
    setFeedback({ rating: 5, comment: '' });
  };

  if (reportsLoading || tasksLoading || reqsLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>;
  }

  return (
    <div className="grid lg:grid-cols-[300px_1fr] gap-12">
      <aside className="space-y-8">
        <ProfileUpload />
        <VolunteerProfileDetails />
        <div className="bg-white border border-[#E5E7EB] p-6 space-y-4 shadow-sm">
          <h3 className="text-xs font-mono font-bold uppercase text-gray-400">Volunteer Stats</h3>
          <div className="flex justify-between items-end border-b pb-2 border-dashed">
            <span className="text-[10px] uppercase font-bold text-gray-500">Tasks Active</span>
            <span className="font-mono text-lg">{myTasks.length}</span>
          </div>
          <div className="flex justify-between items-end border-b pb-2 border-dashed">
            <span className="text-[10px] uppercase font-bold text-gray-500">Missions Completed</span>
            <span className="font-mono text-lg">0</span>
          </div>
        </div>
      </aside>

      <div className="space-y-12">
      <section className="space-y-6">
        <header className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Active Assignments</h2>
            <p className="text-gray-500">Tasks you are currently working on.</p>
          </div>
          <span className="font-mono text-sm bg-black text-white px-3 py-1">{myTasks.length} ACTIVE</span>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          {myTasks.length === 0 && (
            <div className="sm:col-span-2 p-12 border-2 border-dashed border-gray-200 text-center text-gray-400">
              No active tasks. Check available needs below.
            </div>
          )}
          {myTasks.map((task: any) => (
            <div key={task.id} className="bg-white border border-black p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-gray-400 mb-2 uppercase tracking-widest">
                  {task.type === 'requirement' ? 'MISSION' : 'TASK'} ID: {task.id.slice(0,8)}
                </p>
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold truncate">
                    {task.type === 'requirement' ? 'NGO Mission Assignment' : 'Community Support Task'}
                  </h3>
                </div>
              </div>
              <div className="flex gap-2 mt-6">
                <button
                  onClick={() => setActiveChat({ 
                    id: task.reportId || task.requirementId, 
                    type: task.type || 'report', 
                    title: task.type === 'requirement' ? 'NGO MISSION' : 'FIELD TASK' 
                  })}
                  className="flex-shrink-0 p-3 bg-white border-2 border-black hover:bg-gray-100"
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCompletingTask({ taskId: task.id, refId: task.reportId || task.requirementId, type: task.type || 'report' })}
                  className="flex-1 py-3 bg-black text-white font-bold text-xs uppercase tracking-widest hover:bg-gray-800"
                >
                  COMPLETE
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <header>
          <h2 className="text-2xl font-bold tracking-tight">NGO Missions</h2>
          <p className="text-gray-500">Formal requirements posted by verified organizations.</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          {requirements.length === 0 && (
            <div className="sm:col-span-2 p-12 border-2 border-dashed border-gray-200 text-center text-gray-400">
              No active NGO missions available.
            </div>
          )}
          {requirements.map((req: any) => (
            <div key={req.id} className="bg-white border-2 border-black p-6 hover:shadow-[4px_4px_0px_black] transition-all">
              <div className="flex justify-between items-start mb-4">
                <span className="px-2 py-1 bg-black text-white text-[8px] font-bold uppercase">{req.needType}</span>
                <span className="font-mono text-[10px] font-bold text-red-500 italic">PRIORITY: {req.priorityScore || '??'}</span>
              </div>
              <h3 className="font-black uppercase text-lg leading-tight mb-2">{req.orgName}</h3>
              <p className="text-xs text-gray-500 line-clamp-2 mb-4 italic">"{req.description}"</p>
              <div className="flex justify-between items-center pt-4 border-t border-dashed">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase">
                  <Users className="w-3 h-3" /> {req.volunteersNeeded} Needed
                </div>
                <button 
                  onClick={() => acceptTask(req.id, 'requirement')}
                  className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase hover:bg-gray-800"
                >
                  ENLIST
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <header>
          <h2 className="text-2xl font-bold tracking-tight">Field Reports</h2>
          <p className="text-gray-500">Recently verified community needs from the field.</p>
        </header>

        <div className="data-grid-container shadow-sm overflow-hidden">
          <div className="bg-[#F9FAFB] border-b border-[#E5E7EB] p-4 grid grid-cols-[1fr_80px_100px_120px] gap-4">
            <span className="col-header">NEED DESCRIPTION</span>
            <span className="col-header">POP.</span>
            <span className="col-header">PRIORITY</span>
            <span className="col-header"></span>
          </div>
          {reports.length === 0 && (
            <div className="p-12 text-center text-gray-400 italic">No field reports available.</div>
          )}
          {reports.map((report: any) => (
            <div key={report.id} className="data-row grid grid-cols-[1fr_80px_100px_120px] gap-4 items-center">
              <div>
                <p className="font-medium text-sm line-clamp-1">{report.description}</p>
                <p className="text-[10px] font-mono text-gray-400 uppercase">{report.needType}</p>
              </div>
              <span className="data-value">{report.population}</span>
              <span className={`data-value font-bold ${report.priorityScore > 70 ? 'text-red-500' : report.priorityScore > 40 ? 'text-orange-500' : 'text-green-500'}`}>
                {report.priorityScore?.toFixed(0) || 'N/A'}
              </span>
              <button
                onClick={() => acceptTask(report.id, 'report')}
                className="py-2 bg-[#F3F4F6] hover:bg-black hover:text-white transition-all text-[10px] font-bold tracking-widest uppercase border border-gray-200"
              >
                ACCEPT
              </button>
            </div>
          ))}
        </div>
      </section>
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
                collectionPath={`${activeChat.type === 'report' ? 'reports' : 'requirements'}/${activeChat.id}/messages`}
                title={activeChat.title}
                onClose={() => setActiveChat(null)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {completingTask && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white border-4 border-black shadow-[12px_12px_0px_black] max-w-md w-full p-8"
            >
              <h2 className="text-2xl font-black uppercase italic mb-2 tracking-tight line-through decoration-red-500 decoration-4">Mission Debrief</h2>
              <p className="text-gray-500 text-sm mb-6 uppercase font-bold tracking-widest">Rate your experience and leave a comment below.</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Rating (1-5)</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setFeedback({ ...feedback, rating: star })}
                        className={`w-10 h-10 border-2 border-black flex items-center justify-center font-black text-xl transition-all ${
                          feedback.rating >= star ? 'bg-yellow-400 shadow-[2px_2px_0px_black]' : 'bg-white hover:bg-gray-50'
                        }`}
                      >
                        {star}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Internal Comment / Feedback</label>
                  <textarea
                    value={feedback.comment}
                    onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                    className="w-full h-32 border-2 border-black p-4 outline-none focus:bg-yellow-50 font-medium text-sm"
                    placeholder="Describe your experience or report any issues..."
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setCompletingTask(null)}
                    className="flex-1 py-3 border-2 border-black font-black uppercase text-xs hover:bg-gray-50 tracking-widest"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => completeTask(completingTask.taskId, completingTask.refId, completingTask.type, feedback)}
                    className="flex-1 py-3 bg-black text-white font-black uppercase text-xs hover:bg-gray-800 tracking-widest shadow-[4px_4px_0px_rgba(0,0,0,0.2)] active:shadow-none translate-y-[-2px] active:translate-y-0 transition-all"
                  >
                    Submit & Complete
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
