import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { calculatePriority } from '../../services/aiService';
import { MapPin, Send, AlertTriangle, Users, Clock, Info, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export function FieldWorkerApp() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    needType: 'food',
    severity: 3,
    population: 10,
    urgency: 3,
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      // 1. Calculate Priority using AI
      const aiResult = await calculatePriority(formData);

      // 2. Save to Firestore
      await addDoc(collection(db, 'reports'), {
        ...formData,
        ...aiResult,
        fieldWorkerId: user.uid,
        status: 'pending',
        location: { lat: 0, lng: 0 }, // Placeholder for geo-tagging
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setFormData({
        needType: 'food',
        severity: 3,
        population: 10,
        urgency: 3,
        description: '',
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">New Field Report</h1>
        <p className="text-gray-500">Provide detailed information about the community need.</p>
      </header>

      {success && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 text-green-700"
        >
          <CheckCircle2 className="w-5 h-5" />
          Report submitted and prioritized successfully.
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-[#E5E7EB] p-8 space-y-6 shadow-sm">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono font-bold uppercase text-gray-500 mb-2">Need Type</label>
            <select 
              value={formData.needType}
              onChange={e => setFormData({...formData, needType: e.target.value})}
              className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] focus:ring-0 focus:border-black transition-all outline-none"
            >
              <option value="food">Food & Nutrition</option>
              <option value="health">Healthcare/Medical</option>
              <option value="education">Education</option>
              <option value="infrastructure">Infrastructure</option>
              <option value="disaster">Disaster Relief</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold uppercase text-gray-500 mb-2 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Severity (1-5)
              </label>
              <input 
                type="number" min="1" max="5"
                value={formData.severity}
                onChange={e => setFormData({...formData, severity: parseInt(e.target.value)})}
                className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-mono font-bold uppercase text-gray-500 mb-2 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Urgency (1-5)
              </label>
              <input 
                type="number" min="1" max="5"
                value={formData.urgency}
                onChange={e => setFormData({...formData, urgency: parseInt(e.target.value)})}
                className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase text-gray-500 mb-2 flex items-center gap-1">
              <Users className="w-3 h-3" /> Affected Population
            </label>
            <input 
              type="number" min="1"
              value={formData.population}
              onChange={e => setFormData({...formData, population: parseInt(e.target.value)})}
              className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase text-gray-500 mb-2 flex items-center gap-1">
              <Info className="w-3 h-3" /> Description
            </label>
            <textarea 
              rows={4}
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              placeholder="Describe the situation in detail..."
              className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          SUBMIT REPORT
        </button>
      </form>
    </div>
  );
}

function Loader2({ className }: { className?: string }) {
  return <div className={className} />;
}
