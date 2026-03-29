import React, { useState } from 'react';
import { LogInIcon } from 'lucide-react';
interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<void>;
  isLoading: boolean;
  error?: string;
}
export function LoginPage({ onLogin, isLoading, error: serverError }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    try {
      await onLogin(email.toLowerCase(), password);
    } catch {
      // Parent handles auth state and message; this avoids duplicate request errors.
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-8 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <LogInIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Consultant Feedback
          </h1>
          <p className="text-blue-100 text-sm">
            Sign in to access your dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          {(error || serverError) &&
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-r-lg">
              {error || serverError}
            </div>
          }

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
              placeholder="e.g. manager.gtm@company.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }} />
            
            <p className="mt-2 text-xs text-gray-500">
              Demo users: gtm@nexer.com / 123 and cu@nexer.com / 123
            </p>
          </div>

          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }} />
            
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 disabled:bg-blue-400 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md flex justify-center items-center gap-2">
            
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>);

}