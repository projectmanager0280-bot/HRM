import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api, getErrorMessage } from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';

export const NotificationsPage: React.FC = () => {
  const [items, setItems] = useState<Array<{ id: string; title: string; message: string; type: string; link?: string; isRead: boolean; createdAt: string }>>([]);
  const [prefs, setPrefs] = useState({
    emailEnabled: true,
    leaveUpdates: true,
    attendanceAlerts: true,
    payrollAlerts: true,
    taskAlerts: true,
    announcements: true,
  });
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const load = async () => {
    try {
      const [nRes, pRes] = await Promise.all([api.get('/notifications'), api.get('/notifications/preferences')]);
      setItems(nRes.data.data.notifications || []);
      if (pRes.data.data) setPrefs(pRes.data.data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await api.post('/notifications/read-all');
    showToast('All notifications marked as read');
    load();
  };

  const togglePref = async (key: keyof typeof prefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    await api.put('/notifications/preferences', next);
    showToast('Notification preference saved');
  };

  return (
    <div>
      <PageHeader
        title="Notifications & Preferences"
        description="Stay informed on approvals, payroll, tasks, and company updates."
        actions={
          <Button variant="outline" icon={<CheckCheck className="w-4 h-4" />} onClick={markAll}>
            Mark All as Read
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card padding={false}>
            <div className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <div className="p-8 text-center text-sm text-[#64748B]">Loading notifications...</div>
              ) : items.length === 0 ? (
                <div className="p-10 text-center">
                  <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-[#64748B]">You are all caught up!</p>
                </div>
              ) : (
                items.map((n) => (
                  <div
                    key={n.id}
                    onClick={async () => {
                      await api.patch(`/notifications/${n.id}/read`);
                      if (n.link) navigate(n.link);
                      else load();
                    }}
                    className={`p-4 flex items-start justify-between gap-4 cursor-pointer hover:bg-slate-50 ${
                      !n.isRead ? 'bg-[#EFF6FF]/50' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#155DFC]" />}
                        <h4 className="text-sm font-semibold text-[#1E293B]">{n.title}</h4>
                      </div>
                      <p className="text-xs text-[#64748B] mt-1">{n.message}</p>
                    </div>
                    <span className="text-[11px] text-[#64748B] whitespace-nowrap">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="text-sm font-semibold text-[#0B223D] mb-4">Alert Preferences</h3>
          <div className="space-y-3">
            {[
              ['emailEnabled', 'Email Notifications'],
              ['leaveUpdates', 'Leave Request Updates'],
              ['attendanceAlerts', 'Attendance Corrections'],
              ['payrollAlerts', 'Payroll & Payslip Published'],
              ['taskAlerts', 'Task Assignments & Reminders'],
              ['announcements', 'Company Announcements'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between text-sm text-[#1E293B] cursor-pointer">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(prefs[key as keyof typeof prefs])}
                  onChange={() => togglePref(key as keyof typeof prefs)}
                  className="w-4 h-4 accent-[#155DFC]"
                />
              </label>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
