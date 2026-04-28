import React, { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Tag, Calendar, Clock, Plus, X, Save, Loader2, Check, Upload, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function VolunteerProfileDetails() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [newSkill, setNewSkill] = useState('');
  const [skills, setSkills] = useState<string[]>(profile?.volunteerData?.skills || []);
  const [availability, setAvailability] = useState(profile?.volunteerData?.availability || 'anytime');
  const [location, setLocation] = useState(profile?.volunteerData?.location || '');
  const [idProofData, setIdProofData] = useState<string>(profile?.volunteerData?.idProofData || '');

  const addSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill && !skills.includes(newSkill)) {
      setSkills([...skills, newSkill]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Proof file too large (Max 2MB)');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setIdProofData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        volunteerData: {
          skills,
          availability,
          location,
          idProofData
        }
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-[#E5E7EB] p-6 space-y-8 shadow-sm">
      {/* Verification Status */}
      <section className="p-4 border-2 border-black flex items-center justify-between bg-gray-50">
        <div className="flex items-center gap-3">
          <ShieldCheck className={`w-5 h-5 ${profile?.verified ? 'text-green-500' : 'text-gray-300'}`} />
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-tight">Identity Status</h4>
            <p className="text-[8px] font-mono text-gray-400 uppercase">{profile?.verified ? 'Verified Operative' : 'Validation Pending'}</p>
          </div>
        </div>
        {!profile?.verified && (
          <span className="text-[8px] font-black uppercase text-orange-500 px-2 py-0.5 border border-orange-200 bg-orange-50 underline decoration-1 underline-offset-2 italic">Awaiting Clearance</span>
        )}
      </section>

      {/* Skills Section */}
      <section className="space-y-4">
        <header className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-gray-400" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-black">Skills & Expertise</h3>
        </header>
        
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {skills.map(skill => (
              <motion.span 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                key={skill} 
                className="px-3 py-1 bg-[#F3F4F6] border border-gray-200 text-[10px] font-bold uppercase tracking-tight flex items-center gap-2 text-black"
              >
                {skill}
                <button onClick={() => removeSkill(skill)} className="hover:text-red-500">
                  <X className="w-3 h-3" />
                </button>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        <form onSubmit={addSkill} className="flex gap-2">
          <input 
            type="text" 
            value={newSkill}
            onChange={e => setNewSkill(e.target.value)}
            placeholder="Add skill (e.g. Medical)"
            className="flex-1 p-2 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-[10px] font-mono uppercase font-bold text-black"
          />
          <button type="submit" className="p-2 bg-black text-white hover:bg-gray-800">
            <Plus className="w-4 h-4" />
          </button>
        </form>
      </section>

      {/* Availability Section */}
      <section className="space-y-4">
        <header className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-black">Deployment Status</h3>
        </header>

        <div className="space-y-4">
          <div>
            <label className="block text-[8px] font-mono font-bold uppercase text-gray-400 mb-1">Operational Area</label>
            <input 
              type="text" 
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full p-2 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-[10px] font-mono uppercase font-bold text-black"
              placeholder="E.g. Sector 7G"
            />
          </div>

          <div>
            <label className="block text-[8px] font-mono font-bold uppercase text-gray-400 mb-1">Window (Availability)</label>
            <input 
              type="text" 
              value={availability}
              onChange={e => setAvailability(e.target.value)}
              className="w-full p-2 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-[10px] font-mono uppercase font-bold text-black"
              placeholder="Weekends, 9-5, etc."
            />
          </div>

          <div>
            <label className="block text-[8px] font-mono font-bold uppercase text-gray-400 mb-1">ID Proof (Image Upload)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`p-3 border border-dashed flex items-center justify-center gap-2 cursor-pointer transition-all ${idProofData ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-black'}`}
            >
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
              <Upload className={`w-3 h-3 ${idProofData ? 'text-green-500' : 'text-gray-400'}`} />
              <span className="text-[9px] font-bold uppercase text-gray-400 tracking-tight">
                {idProofData ? 'Proof Attached' : 'Upload Identity Proof'}
              </span>
            </div>
            {idProofData && (
              <div className="mt-2 max-h-20 overflow-hidden border border-black grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all cursor-zoom-in" onClick={(e) => {
                e.stopPropagation();
                const win = window.open();
                win?.document.write(`<img src="${idProofData}" style="max-width:100%"/>`);
              }}>
                <img src={idProofData} alt="Proof" className="w-full object-cover" />
              </div>
            )}
          </div>
        </div>
      </section>

      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full py-3 bg-black text-white font-bold uppercase text-xs tracking-widest flex items-center justify-center gap-2 hover:bg-gray-800 disabled:opacity-50 transition-all shadow-sm"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
          saved ? <Check className="w-4 h-4 text-green-400" /> : <Save className="w-4 h-4" />
        )}
        {saved ? 'DATA SYNCHRONIZED' : 'SAVE PROFILE DETAILS'}
      </button>
    </div>
  );
}
