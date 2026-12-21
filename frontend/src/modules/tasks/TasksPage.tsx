import React, { useEffect, useState } from 'react';
import { Plus, MessageSquare } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED'] as const;

export const TasksPage: React.FC = () => {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', assignedToId: '', priority: 'MEDIUM', dueDate: '' });

  const loadTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadTasks();
    api.get('/employees?limit=100').then((r) => setEmployees(r.data.data || [])).catch(() => {});
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tasks', {
        ...form,
        assignedToId: form.assignedToId || null,
        dueDate: form.dueDate || null,
      });
      showToast('Task created');
      setCreateOpen(false);
      setForm({ title: '', description: '', assignedToId: '', priority: 'MEDIUM', dueDate: '' });
      loadTasks();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const updateStatus = async (taskId: string, status: string) => {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      loadTasks();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const addComment = async (taskId: string) => {
    const content = window.prompt('Add comment:');
    if (!content) return;
    try {
      await api.post(`/tasks/${taskId}/comments`, { content });
      showToast('Comment added');
      loadTasks();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Task & Workflow Board"
        description="Assign deliverables, track priorities, and collaborate across teams."
        actions={
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => setCreateOpen(true)}>
            New Task
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {TASK_STATUSES.map((colStatus) => {
          const colTasks = tasks.filter((t) => t.status === colStatus);
          return (
            <div key={colStatus} className="bg-slate-100/70 border border-[#E2E8F0] rounded-xl p-3">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B223D]">
                  {colStatus.replace('_', ' ')}
                </h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white text-[#64748B]">
                  {colTasks.length}
                </span>
              </div>
              <div className="space-y-3">
                {colTasks.map((t) => (
                  <Card key={t.id} className="p-3.5">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <StatusBadge status={t.priority} />
                      {t.dueDate && (
                        <span className="text-[11px] text-[#64748B]">{new Date(t.dueDate).toLocaleDateString()}</span>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-[#1E293B]">{t.title}</h4>
                    {t.description && <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{t.description}</p>}
                    <p className="text-[11px] text-[#64748B] mt-2">
                      Assignee: <strong>{t.assignedTo ? `${t.assignedTo.firstName} ${t.assignedTo.lastName}` : 'Self'}</strong>
                    </p>
                    <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                      <select
                        value={t.status}
                        onChange={(e) => updateStatus(t.id, e.target.value)}
                        className="text-[11px] px-2 py-1 border border-[#E2E8F0] rounded bg-white"
                      >
                        {TASK_STATUSES.map((s) => (
                          <option key={s} value={s}>{s.replace('_', ' ')}</option>
                        ))}
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                      <button
                        onClick={() => addComment(t.id)}
                        className="text-xs text-[#64748B] hover:text-[#155DFC] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> {t.comments?.length || 0}
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Task">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Task Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <select value={form.assignedToId} onChange={(e) => setForm({ ...form, assignedToId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="">Assign to Me</option>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
            <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          </div>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button><Button type="submit">Create Task</Button></div>
        </form>
      </Modal>
    </div>
  );
};
