// pages/admin/AuditLog.tsx - System audit trail.
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { AuditLog as AuditLogType } from '../../types';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';

export default function AuditLog() {
  const [logs, setLogs] = useState<AuditLogType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/audit')
      .then((res) => setLogs(res.data))
      .catch(() => setError('Failed to load audit log.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Audit Log</h1>
      <p className="mt-1 text-sm text-slate-500">Who did what, and when</p>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? <p className="mt-8 text-slate-500">Loading audit log...</p> : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead><tr className="table-head">
              <th className="table-cell">Time</th><th className="table-cell">User</th>
              <th className="table-cell">Role</th><th className="table-cell">Action</th>
              <th className="table-cell">Entity</th><th className="table-cell">Details</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="table-cell whitespace-nowrap">{formatDate(l.createdAt)}</td>
                  <td className="table-cell font-medium text-slate-900">{l.userName}</td>
                  <td className="table-cell"><StatusBadge status={l.role} /></td>
                  <td className="table-cell font-medium">{l.action}</td>
                  <td className="table-cell">{l.entity}{l.entityId ? ` #${l.entityId}` : ''}</td>
                  <td className="table-cell text-xs">{l.details ?? '-'}</td>
                </tr>
              ))}
              {logs.length === 0 && <tr><td className="table-cell text-slate-500" colSpan={6}>No audit entries yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
