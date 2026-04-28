import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  limit
} from 'firebase/firestore';
import { Send, X, MessageSquare, Loader2, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: any;
  type: 'text' | 'system';
}

interface ChatWindowProps {
  collectionPath: string;
  title: string;
  onClose: () => void;
}

export function ChatWindow({ collectionPath, title, onClose }: ChatWindowProps) {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(
      collection(db, collectionPath),
      orderBy('timestamp', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs);
      setLoading(false);
    }, (error) => {
      console.error("Chat Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [collectionPath]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const messageData = {
      senderId: user.uid,
      senderName: profile?.name || user.email || 'Anonymous',
      content: newMessage.trim(),
      timestamp: serverTimestamp(),
      type: 'text'
    };

    setNewMessage('');
    try {
      await addDoc(collection(db, collectionPath), messageData);
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-4 border-black shadow-[8px_8px_0px_black] overflow-hidden">
      <header className="bg-black text-white p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          <h3 className="font-black uppercase italic text-sm tracking-tight">{title}</h3>
        </div>
        <button onClick={onClose} className="hover:text-red-500 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F9FAFB]"
      >
        {loading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-300" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-20">
            <MessageSquare className="w-12 h-12 text-gray-200 mx-auto mb-2" />
            <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Secure channel initialized. No messages yet.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div 
              key={msg.id}
              className={`flex flex-col ${msg.senderId === user?.uid ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[8px] font-mono font-bold uppercase text-gray-400">
                  {msg.senderName}
                </span>
              </div>
              <div className={`px-4 py-2 text-sm font-medium border-2 border-black ${
                msg.senderId === user?.uid 
                  ? 'bg-black text-white shadow-[-4px_4px_0px_rgba(0,0,0,0.1)]' 
                  : 'bg-white text-black shadow-[4px_4px_0px_rgba(0,0,0,0.1)]'
              }`}>
                {msg.content}
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 border-t-4 border-black bg-white">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="TYPE MESSAGE..."
            className="flex-1 px-4 py-2 border-2 border-black font-mono text-xs uppercase outline-none focus:bg-yellow-50"
          />
          <button 
            type="submit"
            className="bg-black text-white p-2 hover:bg-gray-800 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
