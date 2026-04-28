import React, { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Camera, Loader2, User as UserIcon, Check, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

export function ProfileUpload() {
  const { user, profile } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 300;
          const MAX_HEIGHT = 300;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Failed to get canvas context'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.6)); // Balanced quality/size
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Check size before processing (limit to 5MB for the source file)
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large (Max 5MB)');
      return;
    }

    setUploading(true);
    setSuccess(false);
    setError(null);

    try {
      // 1. Compress and convert to Base64
      const compressedBase64 = await compressImage(file);
      
      // 2. Update Firestore directly with Base64 data
      // This bypasses Firebase Storage which is prone to connectivity/CORS issues in this environment
      await updateDoc(doc(db, 'users', user.uid), {
        photoURL: compressedBase64
      });

      setSuccess(true);
    } catch (err: any) {
      console.error('Error uploading profile picture:', err);
      setError('Failed to process image');
    } finally {
      setUploading(false);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-white border border-[#E5E7EB] shadow-sm">
      <div className="relative group">
        <div className="w-24 h-24 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50">
          {profile?.photoURL ? (
            <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <UserIcon className="w-10 h-10 text-gray-300" />
          )}
        </div>
        
        <button
          onClick={triggerUpload}
          disabled={uploading}
          className="absolute bottom-0 right-0 p-2 bg-black text-white rounded-full hover:bg-gray-800 transition-all disabled:opacity-50 shadow-md"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
        </button>
      </div>

      <div className="text-center">
        <h3 className="text-sm font-bold uppercase tracking-widest">{profile?.name || 'User Profile'}</h3>
        <p className="text-[10px] font-mono text-gray-400 uppercase">{profile?.role?.replace('_', ' ')}</p>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
      />

      {success && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-1 text-[10px] font-bold text-green-600 uppercase"
        >
          <Check className="w-3 h-3" /> Updated successfully
        </motion.div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-1 text-[10px] font-bold text-red-500 uppercase"
        >
          <AlertTriangle className="w-3 h-3" /> {error}
        </motion.div>
      )}
    </div>
  );
}
