import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Leaf } from 'lucide-react';

export function Login() {
  const { signIn } = useAuth();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-140px)] p-6">
      <div className="w-full max-w-sm glass-card p-8 rounded-3xl flex flex-col items-center text-center">
        <div className="w-20 h-20 bg-emerald-light rounded-full flex items-center justify-center mb-6 shadow-xl">
          <Leaf className="w-10 h-10 text-forest" />
        </div>
        <h1 className="text-3xl font-serif text-white mb-2">EcoLens</h1>
        <p className="text-sand/80 mb-8">Scan, learn, and recycle smarter with AI.</p>
        
        <button
          onClick={signIn}
          className="w-full bg-white text-forest font-semibold py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-sand transition-colors"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
