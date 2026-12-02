import React, { useEffect, useState } from 'react';
import { Briefcase, Plus, UserPlus, Calendar } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

const STAGES = [
  'APPLIED',
  'SCREENING',
  'SHORTLISTED',
  'INTERVIEW',
  'TECHNICAL_ROUND',
  'HR_ROUND',
  'SELECTED',
  'OFFER_SENT',
  'OFFER_ACCEPTED',
  'REJECTED',
];

export const RecruitmentPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission('recruitment:manage');

  const [tab, setTab] = useState<'jobs' | 'candidates' | 'interviews'>('jobs');
  const [jobs, setJobs] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);

  const [jobModal, setJobModal] = useState(false);
  const [candModal, setCandModal] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: '',
    departmentId: '',
    description: '',
    requirements: '',
    experienceMin: 2,
    experienceMax: 5,
    openingsCount: 1,
  });
  const [candForm, setCandForm] = useState({
    jobOpeningId: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    experienceYears: 3,
    source: 'LINKEDIN',
    skillsText: '',
  });

  const loadAll = async () => {
    try {
      const [j, c, i, d] = await Promise.all([
        api.get('/recruitment/jobs'),
        api.get('/recruitment/candidates?limit=50'),
        api.get('/recruitment/interviews'),
        api.get('/departments'),
      ]);
      const jobsList = j.data.data || [];
      setJobs(jobsList);
      setCandidates(c.data.data || []);
      setInterviews(i.data.data || []);
      setDepartments(d.data.data || []);
      if (!candForm.jobOpeningId && jobsList.length > 0) {
        setCandForm((prev) => ({ ...prev, jobOpeningId: jobsList[0].id }));
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/recruitment/jobs', { ...jobForm, departmentId: jobForm.departmentId || null });
      showToast('Job opening published');
      setJobModal(false);
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const createCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/recruitment/candidates', {
        ...candForm,
        skills: candForm.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      });
      showToast('Candidate added');
      setCandModal(false);
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const updateStage = async (candidateId: string, stage: string) => {
    try {
      await api.patch(`/recruitment/candidates/${candidateId}/stage`, { stage });
      showToast(`Moved to ${stage.replace(/_/g, ' ')}`);
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Recruitment & Applicant Tracking"
        description="Manage open requisitions, candidate pipelines, and interview schedules."
        actions={
          canManage && (
            <div className="flex gap-2">
              <Button variant="outline" icon={<UserPlus className="w-4 h-4" />} onClick={() => setCandModal(true)}>
                Add Candidate
              </Button>
              <Button icon={<Plus className="w-4 h-4" />} onClick={() => setJobModal(true)}>
                Post Job Opening
              </Button>
            </div>
          )
        }
      />

      <div className="flex gap-2 mb-5">
        {(['jobs', 'candidates', 'interviews'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg capitalize cursor-pointer ${
              tab === t ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'jobs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((j) => (
            <Card key={j.id}>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[11px] font-mono text-[#155DFC]">{j.code}</span>
                  <h3 className="text-base font-bold text-[#0B223D] mt-0.5">{j.title}</h3>
                </div>
                <StatusBadge status={j.status} />
              </div>
              <p className="text-xs text-[#64748B] mt-2 line-clamp-2">{j.description}</p>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex justify-between text-xs text-[#64748B]">
                <span>{j.department?.name || 'General'} &bull; {j.experienceMin}-{j.experienceMax} yrs</span>
                <span className="font-semibold text-[#155DFC]">{j._count?.candidates ?? 0} applicants</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'candidates' && (
        <Card padding={false}>
          <div className="divide-y divide-[#E2E8F0]">
            {candidates.map((c) => (
              <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#1E293B]">
                      {c.firstName} {c.lastName}
                    </span>
                    <StatusBadge status={c.stage} />
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {c.jobOpening?.title} &bull; {c.email} &bull; {c.experienceYears} yrs exp &bull; Source: {c.source}
                  </p>
                </div>
                {canManage && (
                  <select
                    value={c.stage}
                    onChange={(e) => updateStage(c.id, e.target.value)}
                    className="px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-lg bg-white"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'interviews' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {interviews.map((i) => (
            <Card key={i.id}>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-bold text-[#0B223D]">{i.roundName}</h4>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Candidate: {i.candidate.firstName} {i.candidate.lastName} ({i.jobOpening.title})
                  </p>
                </div>
                <StatusBadge status={i.status} />
              </div>
              <p className="text-xs text-[#1E293B] mt-3 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#155DFC]" /> {new Date(i.scheduledAt).toLocaleString()} ({i.durationMinutes} min)
              </p>
            </Card>
          ))}
        </div>
      )}

      <Modal open={jobModal} onClose={() => setJobModal(false)} title="Post New Job Opening">
        <form onSubmit={createJob} className="space-y-3">
          <input required placeholder="Job Title" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <select value={jobForm.departmentId} onChange={(e) => setJobForm({ ...jobForm, departmentId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="">Select Department</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <textarea required placeholder="Job Description" value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <textarea required placeholder="Requirements & Skills" value={jobForm.requirements} onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setJobModal(false)}>Cancel</Button><Button type="submit" icon={<Briefcase className="w-4 h-4" />}>Publish Job</Button></div>
        </form>
      </Modal>

      <Modal open={candModal} onClose={() => setCandModal(false)} title="Add Candidate">
        <form onSubmit={createCandidate} className="space-y-3">
          <select required value={candForm.jobOpeningId} onChange={(e) => setCandForm({ ...candForm, jobOpeningId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="First Name" value={candForm.firstName} onChange={(e) => setCandForm({ ...candForm, firstName: e.target.value })} className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            <input required placeholder="Last Name" value={candForm.lastName} onChange={(e) => setCandForm({ ...candForm, lastName: e.target.value })} className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          </div>
          <input required type="email" placeholder="Email" value={candForm.email} onChange={(e) => setCandForm({ ...candForm, email: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input placeholder="Skills (comma separated)" value={candForm.skillsText} onChange={(e) => setCandForm({ ...candForm, skillsText: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setCandModal(false)}>Cancel</Button><Button type="submit">Add Candidate</Button></div>
        </form>
      </Modal>
    </div>
  );
};
