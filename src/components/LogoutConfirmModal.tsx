import React from 'react';
import { LogOut, X } from 'lucide-react';
import { motion } from 'motion/react';

interface LogoutConfirmModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function LogoutConfirmModal({
  isOpen,
  onCancel,
  onConfirm
}: LogoutConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl border-4 border-rose-100 p-6 max-w-sm w-full relative shadow-2xl text-center"
      >
        {/* Close Button */}
        <button
          onClick={onCancel}
          id="logout-confirm-cancel-x"
          className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-full text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
        >
          <X className="w-5.5 h-5.5" />
        </button>

        {/* Warn Icon */}
        <div className="mx-auto w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mb-4 select-none">
          <LogOut className="w-6 h-6 stroke-[3]" />
        </div>

        {/* Title */}
        <h3 className="text-xl font-black text-slate-800 tracking-tight leading-none">
          Log Out?
        </h3>
        
        <p className="text-slate-500 text-xs font-semibold leading-relaxed mt-2.5 px-2">
          Are you sure you want to log out of your family profile? You will need to re-verify credentials to access the parental guard, stats, and saved books!
        </p>

        {/* Actions */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            id="logout-btn-cancel"
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold py-3 rounded-xl text-xs transition-colors cursor-pointer border border-slate-250/60"
          >
            Cancel
          </button>
          
          <button
            onClick={onConfirm}
            id="logout-btn-confirm"
            className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-black py-3 rounded-xl text-xs shadow-md transition-all active:translate-y-0.5 cursor-pointer border-b-4 border-rose-800"
          >
            Log Out
          </button>
        </div>
      </motion.div>
    </div>
  );
}
