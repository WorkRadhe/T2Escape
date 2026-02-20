'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface AuthGateModalProps {
  isOpen: boolean;
  action?: string;
  onClose: () => void;
}

export default function AuthGateModal({
  isOpen,
  action = 'continue',
  onClose,
}: AuthGateModalProps) {
  const router = useRouter();

  if (!isOpen) return null;

  const handleLogin = () => {
    router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
  };

  const handleSignUp = () => {
    router.push(`/signup?redirect=${encodeURIComponent(window.location.pathname)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-700"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Content */}
        <div className="text-center space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Sign In Required</h3>
          
          <p className="text-slate-600">
            Sign in to {action}. Manage your trips, save itineraries, and share with friends easily!
          </p>

          {/* Buttons */}
          <div className="space-y-3 pt-4">
            <button
              onClick={handleLogin}
              className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Login
            </button>
            
            <button
              onClick={handleSignUp}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Sign Up
            </button>

            <button
              onClick={onClose}
              className="w-full text-slate-600 hover:text-slate-900 font-semibold py-2 px-4"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
