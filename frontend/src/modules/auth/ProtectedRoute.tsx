import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  permissions?: string[];
}> = ({ children, permissions }) => {
  const { user, loading, hasPermission } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#155DFC] animate-pulse" />
          <p className="text-xs text-[#64748B]">Loading Zulu HRM workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (permissions && !hasPermission(...permissions)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
