// pages/LabReports.tsx - Shared lab reports page for all roles.
import { useEffect, useState, type FormEvent } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { LabOrder, LabTest, Patient } from '../types';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatTaka } from '../utils/format';

export default function LabReports() {
  const { user } = useAuth();
  const role = user?.role;
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [tests, setTests] = useState<LabTest[]>([]);
  const [myPatients, setMyPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [orderForm, setOrderForm] = useState({ patientId: '', testId: '' });
  const [resultOrder, setResultOrder] = useState<LabOrder | null>(null);
  const [resultForm, setResultForm] = useState({ result: '', resultNote: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    const listReq = role === 'PATIENT' ? api.get('/lab/orders/mine') : api.get('/lab/orders');
    const extra: Promise<any>[] = [];
    if (role === 'DOCTOR') {
      extra.push(api.get('/patients/mine').catch(() => ({ data: [] })));
      extra.push(api.get('/public/tests').catch(() => ({ data: [] })));
    }
    Promise.all([listReq, ...extra])
      .then(([o, p, t]) => {
        setOrders(o.data);
        if (p) setMyPatients(p.data);
        if (t) setTests(t.data);
      })
      .catch(() => setError('Failed to load lab reports.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [role]);

  const handleOrder = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await api.post('/lab/orders', {
        patientId: parseInt(orderForm.patientId, 10),
        testId: parseInt(orderForm.testId, 10),
      });
      setOrderForm({ patientId: '', testId: '' });
      setSuccess('Lab test ordered.');
      load();
    } catch { setError('Failed to order test.'); }
    finally { setSaving(false); }
  };

  const handleStatus = async (o: LabOrder, status: string) => {
    try { await api.patch(`/lab/orders/${o.id}/status`, { status }); load(); }
    catch { setError('Failed to update status.'); }
  };

  const handleResult = async (e: FormEvent) => {
    e.preventDefault();
    if (!resultOrder) return;
    setSaving(true);
    try {
      await api.patch(`/lab/orders/${resultOrder.id}/result`, {
        result: resultForm.result,
        resultNote: resultForm.resultNote || undefined,
      });
      setResultOrder(null);
      setSuccess('Result saved. Patient notified.');
      load();
    } catch { setError('Failed to save result.'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Lab Reports</h1>
      <p className="mt-1 text-sm text-slate-500">
        {role === 'PATIENT' ? 'Your diagnostic test reports' : 'Diagnostic test orders and results'}
      </p>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}

      {role === 'DOCTOR' && (
        <div className="card mt-6 p-6">
          <h2 className="text-lg font-bold text-slate-900">Order a Test</h2>
          <form onSubmit={handleOrder} className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Patient *</label>
              <select className="input" value={orderForm.patientId} onChange={(e) => setOrderForm((p) => ({ ...p, patientId: e.target.value }))} required>
                <option value="">— Select patient —</option>
                {myPatients.map((p) => (<option key={p.id} value={p.id}>{p.name} ({p.status})</option>))}
              </select>
            </div>
            <div>
              <label className="label">Test *</label>
              <select className="input" value={orderForm.testId} onChange={(e) => setOrderForm((p) => ({ ...p, testId: e.target.value }))} required>
                <option value="">— Select test —</option>
                {tests.map((t) => (<option key={t.id} value={t.id}>{t.name} — {formatTaka(t.price)}</option>))}
              </select>
            </div>
            <div className="flex items-end">
              <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Ordering...' : 'Order Test'}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <p className="mt-8 text-slate-500">Loading lab reports...</p> : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead><tr className="table-head">
              {role !== 'PATIENT' && <th className="table-cell">Patient</th>}
              <th className="table-cell">Test</th>
              <th className="table-cell">Status</th>
              <th className="table-cell">Result</th>
              <th className="table-cell">Date</th>
              {role === 'ADMIN' && <th className="table-cell text-right">Actions</th>}
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  {role !== 'PATIENT' && <td className="table-cell font-medium text-slate-900">{o.patient?.name ?? `#${o.patientId}`}</td>}
                  <td className="table-cell">
                    <p className="font-medium text-slate-900">{o.test?.name ?? `Test #${o.testId}`}</p>
                    <p className="text-xs text-slate-500">{o.test?.sampleType ?? ''}{o.test ? ` · ${formatTaka(o.test.price)}` : ''}{o.doctor?.user?.name ? ` · ${o.doctor.user.name}` : ''}</p>
                  </td>
                  <td className="table-cell"><StatusBadge status={o.status} /></td>
                  <td className="table-cell">
                    {o.status === 'COMPLETED' && o.result ? (
                      <div className="rounded-lg bg-emerald-50 px-3 py-2">
                        <p className="font-semibold text-emerald-800">{o.result}</p>
                        {o.resultNote && <p className="text-xs text-emerald-600">{o.resultNote}</p>}
                      </div>
                    ) : (
                      <span className="text-slate-400">Pending</span>
                    )}
                  </td>
                  <td className="table-cell">{formatDate(o.createdAt)}</td>
                  {role === 'ADMIN' && (
                    <td className="table-cell text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <select
                          className="input !w-auto !px-2 !py-1 text-xs"
                          value={o.status}
                          onChange={(e) => handleStatus(o, e.target.value)}
                        >
                          <option value="ORDERED">ORDERED</option>
                          <option value="SAMPLE_COLLECTED">SAMPLE_COLLECTED</option>
                          <option value="COMPLETED">COMPLETED</option>
                        </select>
                        <button
                          onClick={() => { setResultOrder(o); setResultForm({ result: o.result ?? '', resultNote: o.resultNote ?? '' }); }}
                          className="btn-primary !px-3 !py-1.5 text-xs"
                        >
                          Enter Result
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {orders.length === 0 && <tr><td className="table-cell text-slate-500" colSpan={6}>No lab reports yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {resultOrder && (
        <Modal title={`Enter Result — ${resultOrder.test?.name ?? ''}`} onClose={() => setResultOrder(null)}>
          <form onSubmit={handleResult} className="space-y-4">
            <p className="text-sm text-slate-600">Patient: {resultOrder.patient?.name ?? `#${resultOrder.patientId}`}</p>
            <div><label className="label">Result *</label><input className="input" placeholder="e.g. Hemoglobin 12.5 g/dL" value={resultForm.result} onChange={(e) => setResultForm((p) => ({ ...p, result: e.target.value }))} required /></div>
            <div><label className="label">Note (optional)</label><input className="input" value={resultForm.resultNote} onChange={(e) => setResultForm((p) => ({ ...p, resultNote: e.target.value }))} /></div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Save Result'}</button>
              <button type="button" onClick={() => setResultOrder(null)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
