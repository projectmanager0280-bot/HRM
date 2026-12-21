import React, { useEffect, useState } from 'react';
import { Printer, Download } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { api, getErrorMessage, getStoredTokens } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, KpiCard } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';

export const ReportsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [departmentId, setDepartmentId] = useState('');
  const canExportCsv = hasPermission('employees:read_all', 'reports:hr', 'reports:all');

  const loadReports = async () => {
    try {
      const [rep, deps] = await Promise.all([
        api.get(`/reports/overview${departmentId ? `?departmentId=${departmentId}` : ''}`),
        api.get('/departments'),
      ]);
      setData(rep.data.data);
      setDepartments(deps.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadReports();
  }, [departmentId]);

  const exportDirectory = async () => {
    try {
      const { accessToken } = getStoredTokens();
      const res = await fetch('/api/v1/employees/export/csv', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.message || 'Failed to export directory CSV');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'hrm-report-directory.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Directory exported as CSV');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        description="Cross-module workforce, attendance, leave, payroll, and recruitment analytics."
        actions={
          <div className="flex flex-wrap gap-2">
            {hasPermission('reports:hr', 'reports:all') && (
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg"
              >
                <option value="">All Departments</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            )}
            {canExportCsv && (
              <Button variant="outline" icon={<Download className="w-4 h-4" />} onClick={exportDirectory}>
                Export CSV
              </Button>
            )}
            <Button variant="outline" icon={<Printer className="w-4 h-4" />} onClick={() => window.print()}>
              Print Report
            </Button>
          </div>
        }
      />

      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard title="Total Employees" value={data.employeeReport.total} subtitle={`${data.employeeReport.active} active`} icon={<span className="font-bold">EMP</span>} accent="blue" />
            <KpiCard title="Attendance Logs" value={data.attendanceReport.totalRecords} subtitle={`${data.attendanceReport.late} late • ${data.attendanceReport.totalOvertimeHours}h OT`} icon={<span className="font-bold">ATT</span>} accent="green" />
            <KpiCard title="Leave Requests" value={data.leaveReport.totalRequests} subtitle={`${data.leaveReport.approved} approved`} icon={<span className="font-bold">LVE</span>} accent="amber" />
            {hasPermission('reports:hr', 'reports:all') && (
              <KpiCard title="Hiring Conversion" value={`${data.recruitmentReport.conversionRate}%`} subtitle={`${data.recruitmentReport.openPositions} open roles`} icon={<span className="font-bold">ATS</span>} accent="purple" />
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-sm font-bold text-[#0B223D] mb-4">Department Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.employeeReport.departmentDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#155DFC" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {hasPermission('reports:all', 'payroll:read') && (
              <Card>
                <h3 className="text-sm font-bold text-[#0B223D] mb-4">Monthly Payroll Cost Trend</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.payrollReport.trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="gross" name="Gross" fill="#0B223D" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="net" name="Net" fill="#16A34A" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
