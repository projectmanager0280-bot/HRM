import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { Button } from '../../components/ui/Button';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setSent(true);
      if (res.data.data?.devResetToken) {
        setDevToken(res.data.data.devResetToken);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-8">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#155DFC] mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Sign In
        </Link>

        {sent ? (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-[#16A34A] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#0B223D]">Reset Instructions Sent</h2>
            <p className="text-xs text-[#64748B] leading-relaxed">
              If an account exists for <strong>{email}</strong>, a password reset link has been generated.
            </p>
            {devToken && (
              <div className="p-3 rounded-xl bg-[#EFF6FF] border border-blue-200 text-left text-xs">
                <p className="font-semibold text-[#0B223D] mb-1">Development Reset Token:</p>
                <code className="break-all text-[#155DFC]">{devToken}</code>
                <div className="mt-2">
                  <Link
                    to={`/reset-password?token=${devToken}`}
                    className="text-[#155DFC] font-semibold underline"
                  >
                    Proceed to Reset Password &rarr;
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold text-[#0B223D]">Forgot Password</h2>
            <p className="text-xs text-[#64748B] mt-1 mb-6">
              Enter your registered work email to receive a secure password reset token.
            </p>
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626]">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">Work Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@pulsehr.io"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#155DFC]"
                  />
                </div>
              </div>
              <Button type="submit" loading={loading} className="w-full py-2.5 rounded-xl">
                Send Reset Link
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
