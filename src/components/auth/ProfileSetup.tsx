import React, { useState, useRef } from 'react';
import { useAuth, UserRole } from '../../contexts/AuthContext';
import { Loader2, ArrowRight, User as UserIcon, Package, ShieldCheck, Upload, Check } from 'lucide-react';
import { motion } from 'motion/react';

export function ProfileSetup() {
  const { profile, updateUserProfile, logOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [idProofName, setIdProofName] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: profile?.name || '',
    phone: '',
    role: 'volunteer' as UserRole,
    // Volunteer fields
    skills: '',
    location: '',
    availability: '',
    idProofData: '' as string,
    // Organizer fields
    orgName: '',
    regNumber: '',
    officialEmail: '',
    address: '',
    website: ''
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError('Proof file too large (Max 2MB)');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({ ...formData, idProofData: reader.result as string });
      setIdProofName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const updates: any = {
        name: formData.name,
        phone: formData.phone,
        role: formData.role,
        isNew: false,
        verified: false
      };

      if (formData.role === 'volunteer') {
        updates.volunteerData = {
          skills: formData.skills.split(',').map(s => s.trim()),
          location: formData.location,
          availability: formData.availability,
          idProofData: formData.idProofData || null
        };
      } else if (formData.role === 'organizer') {
        updates.organizerData = {
          orgName: formData.orgName,
          regNumber: formData.regNumber,
          officialEmail: formData.officialEmail,
          address: formData.address,
          website: formData.website
        };
      }

      await updateUserProfile(updates);
    } catch (err: any) {
      setError(err.message || 'Profile update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-white text-black p-8 shadow-2xl"
      >
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter">Operative Profiling</h1>
            <p className="text-gray-400 text-xs font-mono uppercase tracking-widest mt-1">Select your role and complete your identity file.</p>
          </div>
          <button 
            onClick={() => logOut()}
            className="text-[10px] font-mono font-bold text-gray-400 hover:text-black uppercase"
          >
            Termination (Logout)
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex gap-4 p-1 bg-gray-100 mb-8">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'volunteer' })}
              className={`flex-1 py-3 text-xs font-black uppercase transition-all ${formData.role === 'volunteer' ? 'bg-black text-white shadow-[4px_4px_0px_rgba(0,0,0,0.2)]' : 'text-gray-400'}`}
            >
              Volunteer
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'organizer' })}
              className={`flex-1 py-3 text-xs font-black uppercase transition-all ${formData.role === 'organizer' ? 'bg-black text-white shadow-[4px_4px_0px_rgba(0,0,0,0.2)]' : 'text-gray-400'}`}
            >
              NGO / Organizer
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Full Identity Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black font-medium"
                  placeholder="Full Name"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Comms Channel (Phone)</label>
              <div className="relative">
                <Package className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black font-medium"
                  placeholder="+1 234 567 890"
                />
              </div>
            </div>
          </div>

          {formData.role === 'organizer' ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-6 pt-6 border-t-2 border-dashed border-gray-100"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Organization Designation</label>
                  <input
                    type="text"
                    required
                    value={formData.orgName}
                    onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                    className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black font-medium"
                    placeholder="NGO Name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Registration ID</label>
                  <input
                    type="text"
                    required
                    value={formData.regNumber}
                    onChange={(e) => setFormData({ ...formData, regNumber: e.target.value })}
                    className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black font-medium"
                    placeholder="ID-8829-X"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Official HQ Address</label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Official Cyber Endpoint (Website)</label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black font-medium"
                    placeholder="https://..."
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-6 pt-6 border-t-2 border-dashed border-gray-100"
            >
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Skill Specializations (Comma split)</label>
                <input
                  type="text"
                  required
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black font-medium"
                  placeholder="Medical, Logistics, Extraction, Intelligence..."
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Deployment Area (Location)</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">Temporal Window (Availability)</label>
                  <input
                    type="text"
                    required
                    value={formData.availability}
                    onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                    className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black font-medium"
                    placeholder="Weekends / 24-7 / Nights"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-2">ID Proof (Optional - Max 2MB)</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full p-6 border-2 border-dashed border-black flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${idProofName ? 'bg-green-50' : 'bg-gray-50 hover:bg-gray-100'}`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  {idProofName ? (
                    <>
                      <div className="flex items-center gap-2 text-green-600 font-black text-sm uppercase">
                        <Check className="w-5 h-5" /> {idProofName}
                      </div>
                      <span className="text-[10px] uppercase font-mono text-green-400">File attached to profile</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-gray-400" />
                      <span className="text-xs font-black uppercase text-gray-400">Upload Identity Proof</span>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border-l-4 border-red-500">
              <p className="text-red-500 text-[10px] font-mono uppercase font-bold">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-black text-white font-black uppercase tracking-widest hover:bg-gray-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-[8px_8px_0px_rgba(0,0,0,0.1)] active:translate-y-1 active:shadow-none"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>
              FINALIZE OPERATIVE PROFILE
              <ArrowRight className="w-5 h-5" />
            </>}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
