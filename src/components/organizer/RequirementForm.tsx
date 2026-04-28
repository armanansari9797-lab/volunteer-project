import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { calculatePriority } from '../../services/aiService';
import { 
  MapPin, 
  Users, 
  AlertTriangle, 
  ClipboardList, 
  Heart, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Loader2,
  Package,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function RequirementForm({ onComplete }: { onComplete: () => void }) {
  const { user, profile } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    orgName: profile?.organizerData?.orgName || '',
    contactPerson: profile?.name || '',
    contactInfo: profile?.email || '',
    location: {
      address: '',
      lat: 0,
      lng: 0
    },
    needType: 'food',
    description: '',
    populationAffected: 10,
    urgency: 'medium',
    requiredSkills: [] as string[],
    volunteersNeeded: 5,
    preferredTime: '',
    duration: '',
    resources: {
      medicines: false,
      foodKits: false,
      transport: false,
      clothes: false,
      shelter: false
    }
  });

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // Step 1: AI priority scoring
      const aiResponse = await calculatePriority(formData);

      // Step 2: Save to Firestore
      await addDoc(collection(db, 'requirements'), {
        ...formData,
        organizerId: user.uid,
        status: 'active',
        priorityScore: aiResponse.score,
        aiReasoning: aiResponse.reasoning,
        aiRecommendation: aiResponse.recommendation,
        createdAt: serverTimestamp()
      });

      onComplete();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  return (
    <div className="bg-white text-black min-h-screen p-8 font-sans">
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="space-y-2 border-b-4 border-black pb-4">
          <h1 className="text-4xl font-black italic tracking-tighter uppercase">MISSION REGISTRATION</h1>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`h-2 flex-1 ${step >= i ? 'bg-black' : 'bg-gray-100'}`} />
            ))}
          </div>
        </header>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-bold uppercase tracking-widest flex items-center gap-2">
                <Users className="w-5 h-5" /> 01. Organization Identity
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Organization Name</label>
                  <input 
                    type="text" 
                    value={formData.orgName}
                    onChange={e => setFormData({...formData, orgName: e.target.value})}
                    className="w-full p-4 bg-[#F9FAFB] border-2 border-black outline-none font-bold"
                    placeholder="E.g. Food For All NGO"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Contact Person</label>
                    <input 
                      type="text" 
                      value={formData.contactPerson}
                      onChange={e => setFormData({...formData, contactPerson: e.target.value})}
                      className="w-full p-4 bg-[#F9FAFB] border-2 border-black outline-none font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Location Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                      <input 
                        type="text" 
                        value={formData.location.address}
                        onChange={e => setFormData({...formData, location: {...formData.location, address: e.target.value}})}
                        className="w-full pl-12 pr-4 py-4 bg-[#F9FAFB] border-2 border-black outline-none font-bold"
                        placeholder="Street, City, Area"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-bold uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" /> 02. Requirement Scope
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Need Category</label>
                  <select 
                    value={formData.needType}
                    onChange={e => setFormData({...formData, needType: e.target.value})}
                    className="w-full p-4 bg-[#F9FAFB] border-2 border-black outline-none font-bold uppercase"
                  >
                    <option value="food">Food Distribution</option>
                    <option value="medical">Medical Support</option>
                    <option value="teaching">Teaching</option>
                    <option value="disaster">Disaster Relief</option>
                    <option value="elderly">Elderly Assistance</option>
                    <option value="logistics">Logistics</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Urgency Level</label>
                  <select 
                    value={formData.urgency}
                    onChange={e => setFormData({...formData, urgency: e.target.value})}
                    className="w-full p-4 bg-[#F9FAFB] border-2 border-black outline-none font-bold uppercase"
                  >
                    <option value="low" className="text-blue-500">Low Priority</option>
                    <option value="medium" className="text-yellow-600">Medium Priority</option>
                    <option value="high" className="text-orange-600">High Priority</option>
                    <option value="critical" className="text-red-600">Critical / Emergency</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Problem Description</label>
                <textarea 
                  rows={4}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full p-4 bg-[#F9FAFB] border-2 border-black outline-none font-bold"
                  placeholder="Explain the situation in detail..."
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Population Affected</label>
                <input 
                  type="number" 
                  value={formData.populationAffected}
                  onChange={e => setFormData({...formData, populationAffected: parseInt(e.target.value)})}
                  className="w-full p-4 bg-[#F9FAFB] border-2 border-black outline-none font-bold"
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-bold uppercase tracking-widest flex items-center gap-2">
                <Heart className="w-5 h-5" /> 03. Tactical Requirements
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Volunteers Needed</label>
                  <input 
                    type="number" 
                    value={formData.volunteersNeeded}
                    onChange={e => setFormData({...formData, volunteersNeeded: parseInt(e.target.value)})}
                    className="w-full p-4 bg-[#F9FAFB] border-2 border-black outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Preferred Time</label>
                  <input 
                    type="text" 
                    value={formData.preferredTime}
                    onChange={e => setFormData({...formData, preferredTime: e.target.value})}
                    className="w-full p-4 bg-[#F9FAFB] border-2 border-black outline-none font-bold"
                    placeholder="E.g. Mon-Fri 9AM"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Requested Resources</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.keys(formData.resources).map(key => (
                    <button
                      key={key}
                      onClick={() => setFormData({
                        ...formData, 
                        resources: {...formData.resources, [key]: !formData.resources[key as keyof typeof formData.resources]}
                      })}
                      className={`p-3 border-2 font-bold uppercase text-[10px] transition-all flex items-center justify-center gap-2
                        ${formData.resources[key as keyof typeof formData.resources] ? 'bg-black text-white border-black' : 'bg-gray-50 border-gray-200'}`}
                    >
                      {formData.resources[key as keyof typeof formData.resources] ? <CheckCircle2 className="w-3 h-3" /> : <Package className="w-3 h-3" />}
                      {key}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-bold uppercase tracking-widest flex items-center gap-2">
                <ClipboardList className="w-5 h-5" /> 04. Tactical Finalization
              </h2>
              <div className="bg-[#F9FAFB] p-6 border-2 border-black space-y-4">
                <div className="flex justify-between border-b border-black pb-2">
                  <span className="font-mono text-xs uppercase text-gray-400">Mission Lead</span>
                  <span className="font-bold">{formData.orgName}</span>
                </div>
                <div className="flex justify-between border-b border-black pb-2">
                  <span className="font-mono text-xs uppercase text-gray-400">Classification</span>
                  <span className="font-bold uppercase">{formData.needType} // {formData.urgency}</span>
                </div>
                <div className="flex justify-between border-b border-black pb-2">
                  <span className="font-mono text-xs uppercase text-gray-400">Impact Radius</span>
                  <span className="font-bold uppercase">{formData.populationAffected} Affected</span>
                </div>
                <div className="pt-4 text-xs font-mono text-gray-500 italic">
                  * System will automatically calculate priority scoring and alert nearby qualified operatives upon submission.
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-6 bg-black text-white font-black uppercase text-xl shadow-[8px_8px_0px_rgba(0,0,0,0.2)] hover:shadow-none translate-x-[-2px] translate-y-[-2px] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>
                  INITIALIZE PROTOCOL <CheckCircle2 className="w-6 h-6" />
                </>}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-between pt-8">
          {step > 1 && (
            <button onClick={prevStep} className="flex items-center gap-2 font-black uppercase text-sm hover:underline">
              <ArrowLeft className="w-4 h-4" /> PREV DATA
            </button>
          )}
          {step < 4 && (
            <button onClick={nextStep} className="ml-auto flex items-center gap-2 font-black uppercase text-sm hover:underline bg-black text-white p-4">
              NEXT PHASE <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
