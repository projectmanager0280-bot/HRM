import React, { useEffect, useState } from 'react';
import { Upload, Download, CheckCircle, FileText, Trash2 } from 'lucide-react';
import { api, getErrorMessage, getStoredTokens } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

const CATEGORIES = [
  'IDENTITY',
  'ADDRESS_PROOF',
  'EDUCATION',
  'EXPERIENCE',
  'RESUME',
  'OFFER_LETTER',
  'APPOINTMENT_LETTER',
  'AGREEMENT',
  'COMPANY_POLICY',
  'OTHER',
];

export const DocumentsPage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission('documents:manage');

  const [docs, setDocs] = useState<any[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({ title: '', category: 'IDENTITY', expiryDate: '', isConfidential: 'true' });

  const loadDocs = async () => {
    try {
      const res = await api.get(`/documents${categoryFilter ? `?category=${categoryFilter}` : ''}`);
      setDocs(res.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadDocs();
  }, [categoryFilter]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', form.title || file.name);
      fd.append('category', form.category);
      if (form.expiryDate) fd.append('expiryDate', form.expiryDate);
      fd.append('isConfidential', form.isConfidential);
      await api.post('/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast('Document uploaded securely');
      setUploadOpen(false);
      setFile(null);
      setForm({ title: '', category: 'IDENTITY', expiryDate: '', isConfidential: 'true' });
      loadDocs();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDownload = async (doc: any) => {
    try {
      const { accessToken } = getStoredTokens();
      const res = await fetch(`/api/v1/documents/${doc.id}/download`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.fileName;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Employee Documents"
        description="Encrypted private storage for KYC, offer letters, certificates, and company policies."
        actions={
          <Button icon={<Upload className="w-4 h-4" />} onClick={() => setUploadOpen(true)}>
            Upload Document
          </Button>
        }
      />

      <Card className="mb-5">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryFilter('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              !categoryFilter ? 'bg-[#155DFC] text-white' : 'bg-slate-100 text-[#64748B]'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategoryFilter(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                categoryFilter === c ? 'bg-[#155DFC] text-white' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {c.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {docs.length === 0 ? (
          <Card className="col-span-full text-center py-10 text-xs text-[#64748B]">No documents found.</Card>
        ) : (
          docs.map((d) => (
            <Card key={d.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-[#EFF6FF] text-[#155DFC]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#1E293B]">{d.title}</h4>
                    <p className="text-xs text-[#64748B]">{d.category.replace(/_/g, ' ')} • {(d.fileSize / 1024).toFixed(1)} KB</p>
                    {d.employee && (
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        {d.employee.firstName} {d.employee.lastName}
                      </p>
                    )}
                  </div>
                </div>
                <StatusBadge status={d.isVerified ? 'VERIFIED' : 'PENDING'} />
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#E2E8F0]">
                <Button size="sm" variant="outline" icon={<Download className="w-3.5 h-3.5" />} onClick={() => handleDownload(d)}>
                  Download
                </Button>
                <div className="flex items-center gap-1.5">
                  {canManage && !d.isVerified && (
                    <Button
                      size="sm"
                      icon={<CheckCircle className="w-3.5 h-3.5" />}
                      onClick={async () => {
                        try {
                          await api.patch(`/documents/${d.id}/verify`);
                          showToast('Document verified');
                          loadDocs();
                        } catch (err) {
                          showToast(getErrorMessage(err), 'error');
                        }
                      }}
                    >
                      Verify
                    </Button>
                  )}
                  {(canManage || (d.employeeId && d.employeeId === user?.employee?.id)) && (
                    <button
                      onClick={async () => {
                        try {
                          await api.delete(`/documents/${d.id}`);
                          showToast('Document removed');
                          loadDocs();
                        } catch (err) {
                          showToast(getErrorMessage(err), 'error');
                        }
                      }}
                      className="p-1.5 text-[#DC2626] hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Delete document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload Secure Document">
        <form onSubmit={handleUpload} className="space-y-3">
          <input required placeholder="Document Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
          </select>
          <input type="date" placeholder="Expiry Date (Optional)" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input type="file" required onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-xs border border-[#E2E8F0] rounded-lg p-2" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>Cancel</Button><Button type="submit">Upload</Button></div>
        </form>
      </Modal>
    </div>
  );
};
