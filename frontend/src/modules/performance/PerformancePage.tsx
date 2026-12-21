import React, { useEffect, useState } from 'react';
import { Plus, Star } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

export const PerformancePage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canInitiateReview = hasPermission('performance:manage', 'performance:read_team');

  const [tab, setTab] = useState<'goals' | 'reviews'>('goals');
  const [goals, setGoals] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [goalOpen, setGoalOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [activeReview, setActiveReview] = useState<any | null>(null);

  const [goalForm, setGoalForm] = useState({ title: '', kpiMetric: '', targetValue: '', progressPercent: 0 });
  const [reviewForm, setReviewForm] = useState({ employeeId: '', cycleType: 'QUARTERLY', reviewPeriod: 'Q4 2026' });
  const [evalForm, setEvalForm] = useState({
    technicalRating: 4,
    communicationRating: 4,
    teamworkRating: 4,
    productivityRating: 4,
    leadershipRating: 4,
    selfAssessment: '',
    managerFeedback: '',
  });

  const loadData = async () => {
    try {
      const [g, r] = await Promise.all([api.get('/performance/goals'), api.get('/performance/reviews')]);
      setGoals(g.data.data || []);
      setReviews(r.data.data || []);
      if (canInitiateReview) {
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

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/performance/goals', goalForm);
      showToast('Goal added');
      setGoalOpen(false);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/performance/reviews', reviewForm);
      showToast('Performance review cycle created');
      setReviewOpen(false);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleUpdateGoalProgress = async (id: string, progressPercent: number) => {
    try {
      await api.put(`/performance/goals/${id}`, {
        progressPercent,
        status: progressPercent >= 100 ? 'COMPLETED' : 'IN_PROGRESS',
      });
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
      loadData();
    }
  };

  const handleSubmitEval = async (stage: 'SELF' | 'MANAGER' | 'HR') => {
    if (!activeReview) return;
    try {
      await api.put(`/performance/reviews/${activeReview.id}`, { ...evalForm, submitStage: stage });
      showToast('Evaluation submitted');
      setActiveReview(null);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Performance Management"
        description="Set measurable KPIs/goals, conduct self-assessments, and run quarterly & annual reviews."
        actions={
          <div className="flex gap-2">
            {canInitiateReview && (
              <Button variant="outline" icon={<Plus className="w-4 h-4" />} onClick={() => setReviewOpen(true)}>
                Start Review Cycle
              </Button>
            )}
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => setGoalOpen(true)}>
              Add Goal
            </Button>
          </div>
        }
      />

      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setTab('goals')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
            tab === 'goals' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
          }`}
        >
          Goals &amp; KPIs ({goals.length})
        </button>
        <button
          onClick={() => setTab('reviews')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
            tab === 'reviews' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
          }`}
        >
          Performance Reviews ({reviews.length})
        </button>
      </div>

      {tab === 'goals' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((g) => (
            <Card key={g.id}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="text-sm font-bold text-[#0B223D]">{g.title}</h4>
                  <p className="text-xs text-[#64748B]">
                    {g.employee?.firstName} {g.employee?.lastName} &bull; KPI: {g.kpiMetric || 'Milestone'} ({g.targetValue || '100%'})
                  </p>
                </div>
                <StatusBadge status={g.status} />
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#64748B]">Progress</span>
                  <span className="font-bold text-[#155DFC]">{g.progressPercent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={g.progressPercent}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setGoals((prev) =>
                      prev.map((item) =>
                        item.id === g.id
                          ? { ...item, progressPercent: val, status: val >= 100 ? 'COMPLETED' : 'IN_PROGRESS' }
                          : item
                      )
                    );
                  }}
                  onMouseUp={(e) => handleUpdateGoalProgress(g.id, Number((e.target as HTMLInputElement).value))}
                  onTouchEnd={(e) => handleUpdateGoalProgress(g.id, Number((e.target as HTMLInputElement).value))}
                  onKeyUp={(e) => handleUpdateGoalProgress(g.id, Number((e.target as HTMLInputElement).value))}
                  className="w-full accent-[#155DFC] cursor-pointer"
                />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.length === 0 ? (
            <Card className="col-span-full text-center py-10 text-xs text-[#64748B]">No performance reviews scheduled yet.</Card>
          ) : (
            reviews.map((r) => (
              <Card key={r.id}>
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-[#0B223D]">
                      {r.employee.firstName} {r.employee.lastName}
                    </h4>
                    <p className="text-xs text-[#64748B]">
                      {r.reviewPeriod} ({r.cycleType}) &bull; {r.employee.department?.name || '-'}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1E293B] flex items-center gap-1">
                    <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" /> Rating: {r.overallRating ?? 'Pending'}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setActiveReview(r);
                      setEvalForm({
                        technicalRating: r.technicalRating || 4,
                        communicationRating: r.communicationRating || 4,
                        teamworkRating: r.teamworkRating || 4,
                        productivityRating: r.productivityRating || 4,
                        leadershipRating: r.leadershipRating || 4,
                        selfAssessment: r.selfAssessment || '',
                        managerFeedback: r.managerFeedback || '',
                      });
                    }}
                  >
                    Evaluate / View
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      <Modal open={goalOpen} onClose={() => setGoalOpen(false)} title="Create Goal / KPI">
        <form onSubmit={handleCreateGoal} className="space-y-3">
          <input required placeholder="Goal Title" value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input placeholder="KPI Metric (e.g. Delivery Velocity)" value={goalForm.kpiMetric} onChange={(e) => setGoalForm({ ...goalForm, kpiMetric: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input placeholder="Target Value (e.g. 95%)" value={goalForm.targetValue} onChange={(e) => setGoalForm({ ...goalForm, targetValue: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setGoalOpen(false)}>Cancel</Button><Button type="submit">Save Goal</Button></div>
        </form>
      </Modal>

      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title="Initiate Performance Review">
        <form onSubmit={handleCreateReview} className="space-y-3">
          <select required value={reviewForm.employeeId} onChange={(e) => setReviewForm({ ...reviewForm, employeeId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="">Select Employee</option>
            {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName} ({emp.employeeId})</option>)}
          </select>
          <select value={reviewForm.cycleType} onChange={(e) => setReviewForm({ ...reviewForm, cycleType: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="QUARTERLY">Quarterly Review</option>
            <option value="HALF_YEARLY">Half-Yearly Review</option>
            <option value="ANNUAL">Annual Review</option>
          </select>
          <input required placeholder="Review Period (e.g. Q4 2026)" value={reviewForm.reviewPeriod} onChange={(e) => setReviewForm({ ...reviewForm, reviewPeriod: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setReviewOpen(false)}>Cancel</Button><Button type="submit">Create Review</Button></div>
        </form>
      </Modal>

      <Modal open={Boolean(activeReview)} onClose={() => setActiveReview(null)} title="Performance Evaluation">
        {activeReview && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-xs">
              {(['technicalRating', 'communicationRating', 'teamworkRating', 'productivityRating', 'leadershipRating'] as const).map((field) => (
                <div key={field}>
                  <label className="block capitalize text-[#64748B] mb-1">{field.replace('Rating', '')} (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={evalForm[field]}
                    onChange={(e) => setEvalForm({ ...evalForm, [field]: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-[#E2E8F0] rounded-lg"
                  />
                </div>
              ))}
            </div>
            <textarea placeholder="Self-Assessment" value={evalForm.selfAssessment} onChange={(e) => setEvalForm({ ...evalForm, selfAssessment: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            <textarea placeholder="Manager Feedback" value={evalForm.managerFeedback} onChange={(e) => setEvalForm({ ...evalForm, managerFeedback: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            <div className="flex flex-wrap justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => handleSubmitEval('SELF')}>Submit Self Review</Button>
              {canInitiateReview && <Button size="sm" onClick={() => handleSubmitEval('MANAGER')}>Submit Manager Review</Button>}
              {hasPermission('performance:manage') && <Button size="sm" variant="secondary" onClick={() => handleSubmitEval('HR')}>Finalize (HR)</Button>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
