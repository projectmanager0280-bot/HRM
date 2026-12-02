import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

export const CalendarPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission('calendar:manage', 'settings:manage');

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [view, setView] = useState<'month' | 'agenda'>('month');
  const [events, setEvents] = useState<any[]>([]);

  const [holidayModal, setHolidayModal] = useState(false);
  const [hForm, setHForm] = useState({ name: '', date: '', type: 'PUBLIC' });

  const loadEvents = async () => {
    try {
      const res = await api.get(`/calendar/events?month=${month}&year=${year}`);
      setEvents(res.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadEvents();
  }, [month, year]);

  const changeMonth = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m > 12) {
      m = 1;
      y += 1;
    } else if (m < 1) {
      m = 12;
      y -= 1;
    }
    setMonth(m);
    setYear(y);
  };

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOffset = new Date(year, month - 1, 1).getDay();

  const createHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/calendar/holidays', hForm);
      showToast('Holiday added');
      setHolidayModal(false);
      loadEvents();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Calendar & Company Holidays"
        description="Unified schedule of holidays, approved leaves, birthdays, anniversaries, and interviews."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setView(view === 'month' ? 'agenda' : 'month')}>
              {view === 'month' ? 'Agenda View' : 'Month Grid'}
            </Button>
            {canManage && (
              <Button icon={<Plus className="w-4 h-4" />} onClick={() => setHolidayModal(true)}>
                Add Holiday
              </Button>
            )}
          </div>
        }
      />

      <Card className="mb-5">
        <div className="flex items-center justify-between">
          <button onClick={() => changeMonth(-1)} className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-bold text-[#0B223D]">
            {new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <button onClick={() => changeMonth(1)} className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </Card>

      {view === 'month' ? (
        <Card padding={false} className="overflow-hidden">
          <div className="grid grid-cols-7 bg-slate-50 border-b border-[#E2E8F0] text-center text-xs font-semibold text-[#64748B] py-2.5">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-[#E2E8F0]">
            {Array.from({ length: firstDayOffset }).map((_, idx) => (
              <div key={`empty-${idx}`} className="min-h-[100px] bg-slate-50/40" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = events.filter((e) => e.date === iso);
              return (
                <div key={day} className="min-h-[100px] p-2 bg-white">
                  <span className="text-xs font-semibold text-[#1E293B]">{day}</span>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        className="text-[10px] px-1.5 py-0.5 rounded text-white truncate font-medium"
                        style={{ backgroundColor: ev.color }}
                        title={ev.title}
                      >
                        {ev.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        <Card padding={false}>
          <div className="divide-y divide-[#E2E8F0]">
            {events.length === 0 ? (
              <p className="p-10 text-center text-xs text-[#64748B]">No events this month.</p>
            ) : (
              events.map((ev) => (
                <div key={ev.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: ev.color }} />
                    <div>
                      <p className="text-sm font-semibold text-[#1E293B]">{ev.title}</p>
                      <p className="text-xs text-[#64748B]">{ev.type}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#0B223D]">{ev.date}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      <Modal open={holidayModal} onClose={() => setHolidayModal(false)} title="Add Company Holiday">
        <form onSubmit={createHoliday} className="space-y-3">
          <input required placeholder="Holiday Name" value={hForm.name} onChange={(e) => setHForm({ ...hForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input type="date" required value={hForm.date} onChange={(e) => setHForm({ ...hForm, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <select value={hForm.type} onChange={(e) => setHForm({ ...hForm, type: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="PUBLIC">Public Holiday</option>
            <option value="COMPANY">Company Holiday</option>
            <option value="OPTIONAL">Optional Holiday</option>
          </select>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setHolidayModal(false)}>Cancel</Button><Button type="submit">Add Holiday</Button></div>
        </form>
      </Modal>
    </div>
  );
};
