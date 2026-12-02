import React, { useEffect, useState } from 'react';
import { Megaphone, Pin, CheckCircle2, Plus } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

export const AnnouncementsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission('announcements:manage');

  const [items, setItems] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'COMPANY',
    isPinned: false,
    targetDepartmentId: '',
  });

  const loadData = async () => {
    try {
      const [aRes, dRes] = await Promise.all([api.get('/announcements'), api.get('/departments')]);
      setItems(aRes.data.data || []);
      setDepartments(dRes.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/announcements', { ...form, targetDepartmentId: form.targetDepartmentId || null });
      showToast('Announcement published');
      setModalOpen(false);
      setForm({ title: '', content: '', category: 'COMPANY', isPinned: false, targetDepartmentId: '' });
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const acknowledge = async (id: string) => {
    await api.post(`/announcements/${id}/acknowledge`);
    showToast('Marked as acknowledged');
    loadData();
  };

  return (
    <div>
      <PageHeader
        title="Announcements & Communications"
        description="Company updates, HR policy notices, upcoming events, and urgent alerts."
        actions={
          canManage && (
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => setModalOpen(true)}>
              Publish Announcement
            </Button>
          )
        }
      />

      <div className="space-y-4">
        {items.map((a) => (
          <Card key={a.id} className={a.isPinned ? 'border-l-4 border-l-[#155DFC]' : ''}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  {a.isPinned && <Pin className="w-4 h-4 text-[#155DFC]" />}
                  <h3 className="text-base font-bold text-[#0B223D]">{a.title}</h3>
                  <StatusBadge status={a.category} variant={a.category === 'URGENT' ? 'danger' : 'info'} />
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  Published {new Date(a.publishedAt).toLocaleDateString()} &bull;{' '}
                  {a.author ? `${a.author.firstName} ${a.author.lastName}` : 'HR Team'} &bull;{' '}
                  {a.targetDepartment ? `Dept: ${a.targetDepartment.name}` : 'All Company'}
                </p>
                <p className="text-sm text-[#1E293B] mt-3 leading-relaxed whitespace-pre-line">{a.content}</p>
              </div>
              <div className="shrink-0 flex flex-col items-end gap-2">
                {a.acknowledged ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                    <CheckCircle2 className="w-4 h-4" /> Acknowledged
                  </span>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => acknowledge(a.id)}>
                    Mark Read &amp; Acknowledge
                  </Button>
                )}
                <span className="text-[11px] text-[#64748B]">{a.readCount} acknowledged</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Publish Announcement">
        <form onSubmit={createAnnouncement} className="space-y-3">
          <input required placeholder="Headline" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
              <option value="COMPANY">Company</option>
              <option value="HR_UPDATE">HR Update</option>
              <option value="POLICY">Policy</option>
              <option value="HOLIDAY">Holiday</option>
              <option value="EVENT">Event</option>
              <option value="URGENT">Urgent</option>
            </select>
            <select value={form.targetDepartmentId} onChange={(e) => setForm({ ...form, targetDepartmentId: e.target.value })} className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <textarea required rows={4} placeholder="Announcement message..." value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} />
            Pin to top
          </label>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" icon={<Megaphone className="w-4 h-4" />}>Publish</Button></div>
        </form>
      </Modal>
    </div>
  );
};
