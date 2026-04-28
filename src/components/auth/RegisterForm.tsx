import React, { useState, useRef } from 'react';
import { useAuth, UserRole } from '../../contexts/AuthContext';
import { Loader2, Mail, Lock, User as UserIcon, ArrowRight, ShieldCheck, Package, Upload, FileText, Check } from 'lucide-react';
import { motion } from 'motion/react';

export function RegisterForm({ onToggle }: { onToggle: () => void }) {
  const { signUpWithEmail } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [idProofName, setIdProofName] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'volunteer' as UserRole,
    phone: '',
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
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const extraData: any = {
        phone: formData.phone,
      };

      if (formData.role === 'volunteer') {
        extraData.volunteerData = {
          skills: formData.skills.split(',').map(s => s.trim()),
          location: formData.location,
          availability: formData.availability,
          idProofData: formData.idProofData || null
        };
      } else if (formData.role === 'organizer') {
        extraData.organizerData = {
          orgName: formData.orgName,
          regNumber: formData.regNumber,
          officialEmail: formData.officialEmail,
          address: formData.address,
          website: formData.website
        };
      }

      await signUpWithEmail(formData.email, formData.password, formData.name, formData.role, extraData);
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-2 p-1 bg-gray-100 mb-6">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, role: 'volunteer' })}
            className={`flex-1 py-1 text-[9px] font-bold uppercase transition-all ${formData.role === 'volunteer' ? 'bg-black text-white' : 'text-gray-400'}`}
          >
            Volunteer
          </button>
          <button
            type="button"
            onClick={() => setFormData({ ...formData, role: 'organizer' })}
            className={`flex-1 py-1 text-[9px] font-bold uppercase transition-all ${formData.role === 'organizer' ? 'bg-black text-white' : 'text-gray-400'}`}
          >
            NGO / Organizer
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">
              {formData.role === 'organizer' ? 'Representative Name' : 'Full Name'}
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                placeholder="John Doe"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Contact Phone</label>
            <div className="relative">
              <Package className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                placeholder="+1 234 567 890"
              />
            </div>
          </div>
        </div>

        {formData.role === 'organizer' ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Organization Name</label>
                <input
                  type="text"
                  required
                  value={formData.orgName}
                  onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                  className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Reg Number</label>
                <input
                  type="text"
                  required
                  value={formData.regNumber}
                  onChange={(e) => setFormData({ ...formData, regNumber: e.target.value })}
                  className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Office Address</label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-4"
          >
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Skills (Comma separated)</label>
              <input
                type="text"
                required
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                placeholder="Medical, Logistics, Teaching..."
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Location</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Availability</label>
                <input
                  type="text"
                  required
                  value={formData.availability}
                  onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                  className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                  placeholder="Weekends, 9-5, etc."
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">ID Proof (Optional - Image Max 2MB)</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`w-full p-4 border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${idProofName ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-black bg-[#F9FAFB]'}`}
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
                    <div className="flex items-center gap-2 text-green-600 font-bold text-xs">
                      <Check className="w-4 h-4" /> {idProofName}
                    </div>
                    <span className="text-[8px] uppercase font-mono text-green-400">Identity File Prepared</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-gray-400" />
                    <span className="text-[10px] font-bold uppercase text-gray-400">Click to upload Proof</span>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}

        <div>
          <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Email Identifier</label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
              placeholder="name@org.com"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                placeholder="••••••••"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Confirm</label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                placeholder="••••••••"
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-red-500 text-[10px] font-mono uppercase font-bold">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>
            CREATE ACCOUNT
            <ArrowRight className="w-4 h-4" />
          </>}
        </button>
      </form>

      <p className="text-center text-xs font-mono text-gray-500 uppercase">
        Already registered?{' '}
        <button 
          onClick={onToggle}
          className="text-black font-bold hover:underline"
        >
          Secure Login
        </button>
      </p>
    </div>
  );
}
