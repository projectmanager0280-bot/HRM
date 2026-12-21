import React, { useEffect, useState } from 'react';
import { GraduationCap, Plus, UserPlus } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

export const TrainingPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission('training:manage');

  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [courseOpen, setCourseOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: '',
    category: 'Compliance',
    instructor: '',
    durationHours: 2,
    description: '',
    isMandatory: false,
  });
  const [assignForm, setAssignForm] = useState({ courseId: '', employeeId: '', dueDate: '' });

  const loadData = async () => {
    try {
      const [c, e] = await Promise.all([api.get('/training/courses'), api.get('/training/enrollments')]);
      const courseList = c.data.data || [];
      setCourses(courseList);
      setEnrollments(e.data.data || []);
      if (!assignForm.courseId && courseList.length > 0) {
        setAssignForm((prev) => ({ ...prev, courseId: courseList[0].id }));
      }
      if (canManage) {
        const emps = await api.get('/employees?limit=100');
        setEmployees(emps.data.data || []);
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/training/courses', courseForm);
      showToast('Training course created');
      setCourseOpen(false);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const assignCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/training/enrollments', {
        courseId: assignForm.courseId,
        employeeIds: [assignForm.employeeId],
        dueDate: assignForm.dueDate || null,
      });
      showToast('Training assigned');
      setAssignOpen(false);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const updateProgress = async (id: string, progressPercent: number) => {
    try {
      await api.patch(`/training/enrollments/${id}/progress`, { progressPercent });
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Training & Learning Management"
        description="Assign compliance & skill courses, track completion progress, and certify teams."
        actions={
          canManage && (
            <div className="flex gap-2">
              <Button variant="outline" icon={<UserPlus className="w-4 h-4" />} onClick={() => setAssignOpen(true)}>
                Assign Training
              </Button>
              <Button icon={<Plus className="w-4 h-4" />} onClick={() => setCourseOpen(true)}>
                Add Course
              </Button>
            </div>
          )
        }
      />

      <h3 className="text-sm font-bold text-[#0B223D] mb-3">Course Catalog</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {courses.map((c) => (
          <Card key={c.id}>
            <div className="flex justify-between items-start">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#155DFC]">{c.category}</span>
              {c.isMandatory && <StatusBadge status="MANDATORY" variant="danger" />}
            </div>
            <h4 className="text-sm font-bold text-[#0B223D] mt-2">{c.title}</h4>
            <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{c.description}</p>
            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex justify-between text-xs text-[#64748B]">
              <span>{c.durationHours} hrs &bull; {c.instructor || 'HR Academy'}</span>
              <span className="font-semibold text-[#155DFC]">{c._count?.enrollments ?? 0} enrolled</span>
            </div>
          </Card>
        ))}
      </div>

      <h3 className="text-sm font-bold text-[#0B223D] mb-3">Enrollments &amp; Progress</h3>
      <Card padding={false}>
        <div className="divide-y divide-[#E2E8F0]">
          {enrollments.map((en) => (
            <div key={en.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#155DFC]" />
                  <span className="text-sm font-semibold text-[#1E293B]">{en.course.title}</span>
                  <StatusBadge status={en.status} />
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {en.employee.firstName} {en.employee.lastName} ({en.employee.department?.name || '-'})
                </p>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-64">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={10}
                  value={en.progressPercent}
                  onChange={(e) => updateProgress(en.id, Number(e.target.value))}
                  className="flex-1 accent-[#155DFC]"
                />
                <span className="text-xs font-bold text-[#0B223D] w-10 text-right">{en.progressPercent}%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={courseOpen} onClose={() => setCourseOpen(false)} title="Create Training Course">
        <form onSubmit={createCourse} className="space-y-3">
          <input required placeholder="Course Title" value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input required placeholder="Category (e.g. Compliance, Technical)" value={courseForm.category} onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input placeholder="Instructor" value={courseForm.instructor} onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <textarea placeholder="Description" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={courseForm.isMandatory} onChange={(e) => setCourseForm({ ...courseForm, isMandatory: e.target.checked })} />
            Mandatory Training
          </label>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setCourseOpen(false)}>Cancel</Button><Button type="submit">Create</Button></div>
        </form>
      </Modal>

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="Assign Training to Employee">
        <form onSubmit={assignCourse} className="space-y-3">
          <select required value={assignForm.courseId} onChange={(e) => setAssignForm({ ...assignForm, courseId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <select required value={assignForm.employeeId} onChange={(e) => setAssignForm({ ...assignForm, employeeId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="">Select Employee</option>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
          </select>
          <input type="date" value={assignForm.dueDate} onChange={(e) => setAssignForm({ ...assignForm, dueDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setAssignOpen(false)}>Cancel</Button><Button type="submit">Assign</Button></div>
        </form>
      </Modal>
    </div>
  );
};
