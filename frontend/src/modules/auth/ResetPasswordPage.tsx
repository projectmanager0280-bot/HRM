import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, getErrorMessage } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';

export const ResetPasswordPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [token, setToken] = useState(params.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/reset-password', { token, newPassword, confirmPassword });
      showToast('Password reset successfully. Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-8">
        <h2 className="text-xl font-bold text-[#0B223D]">Reset Your Password</h2>
        <p className="text-xs text-[#64748B] mt-1 mb-6">
          Choose a strong password (min 8 characters, uppercase, lowercase, number, special char).
        </p>
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626]">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1E293B] mb-1">Reset Token</label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#155DFC]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1E293B] mb-1">New Password</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#155DFC]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1E293B] mb-1">Confirm Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#155DFC]"
            />
          </div>
          <Button type="submit" loading={loading} className="w-full py-2.5 rounded-xl">
            Reset Password
          </Button>
          <div className="text-center">
            <Link to="/login" className="text-xs text-[#155DFC] hover:underline">
              Return to Sign In
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
