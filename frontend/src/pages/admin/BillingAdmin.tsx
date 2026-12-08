// pages/admin/BillingAdmin.tsx - Bills list, create, generate and record payment.
import { useEffect, useState, type FormEvent } from 'react';
import api from '../../api/client';
import type { Bill, Patient } from '../../types';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatTaka } from '../../utils/format';

export default function BillingAdmin({ canEdit = true }: { canEdit?: boolean }) {
  const [bills, setBills] = useState<Bill[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showGenerate, setShowGenerate] = useState(false);
  const [payBill, setPayBill] = useState<Bill | null>(null);
  const [generated, setGenerated] = useState<Bill | null>(null);
  const [createForm, setCreateForm] = useState({ patientId: '', description: '', amount: '' });
  const [genPatientId, setGenPatientId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/bills'), api.get('/patients').catch(() => ({ data: [] }))])
      .then(([b, p]) => { setBills(b.data); setPatients(p.data); })
      .catch(() => setError('Failed to load bills.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await api.post('/bills', {
        patientId: parseInt(createForm.patientId, 10),
        description: createForm.description,
        amount: parseFloat(createForm.amount) || 0,
      });
      setShowCreate(false);
      setCreateForm({ patientId: '', description: '', amount: '' });
      setSuccess('Bill created.');
      load();
    } catch { setError('Failed to create bill.'); }
    finally { setSaving(false); }
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!genPatientId) return;
    setSaving(true); setError('');
    try {
      const res = await api.post(`/bills/generate/${genPatientId}`);
      setGenerated(res.data);
      setSuccess('Bill generated from bed charges, lab and pharmacy.');
      load();
    } catch { setError('Failed to generate bill.'); }
    finally { setSaving(false); }
  };

  const handlePay = async (e: FormEvent) => {
    e.preventDefault();
    if (!payBill) return;
    setSaving(true); setError('');
    try {
      await api.patch(`/bills/${payBill.id}/pay`, { amount: parseFloat(payAmount) || 0 });
      setPayBill(null); setPayAmount('');
      setSuccess('Payment recorded.');
      load();
    } catch { setError('Failed to record payment.'); }
    finally { setSaving(false); }
  };

  const admitted = patients.filter((p) => p.status === 'ADMITTED');

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Billing</h1>
          <p className="mt-1 text-sm text-slate-500">{bills.length} bills · {formatTaka(bills.reduce((s, b) => s + (b.amount - (b.paidAmount ?? 0)), 0))} outstanding</p>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <button onClick={() => { setGenerated(null); setShowGenerate(true); }} className="btn-secondary">Generate Bill</button>
            <button onClick={() => setShowCreate(true)} className="btn-primary">+ Create Bill</button>
          </div>
        )}
      </div>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}

      {loading ? <p className="mt-8 text-slate-500">Loading bills...</p> : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead><tr className="table-head">
              <th className="table-cell">Patient</th><th className="table-cell">Description</th>
              <th className="table-cell text-right">Amount</th><th className="table-cell text-right">Paid</th>
              <th className="table-cell text-right">Due</th><th className="table-cell">Status</th>
              <th className="table-cell">Date</th>
              {canEdit && <th className="table-cell text-right">Actions</th>}
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {bills.map((b) => {
                const due = b.amount - (b.paidAmount ?? 0);
                return (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="table-cell font-medium text-slate-900">{b.patient?.name ?? `#${b.patientId}`}</td>
                    <td className="table-cell">{b.description}</td>
                    <td className="table-cell text-right font-semibold">{formatTaka(b.amount)}</td>
                    <td className="table-cell text-right">{formatTaka(b.paidAmount ?? 0)}</td>
                    <td className="table-cell text-right font-semibold text-red-600">{formatTaka(due)}</td>
                    <td className="table-cell"><StatusBadge status={b.status} /></td>
                    <td className="table-cell">{formatDate(b.createdAt)}</td>
                    {canEdit && (
                      <td className="table-cell text-right">
                        {due > 0 && (
                          <button onClick={() => { setPayBill(b); setPayAmount(String(due)); }} className="btn-primary !px-3 !py-1.5 text-xs">Record Payment</button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
              {bills.length === 0 && <tr><td className="table-cell text-slate-500" colSpan={8}>No bills yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <Modal title="Create Bill" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="label">Patient *</label>
              <select className="input" value={createForm.patientId} onChange={(e) => setCreateForm((p) => ({ ...p, patientId: e.target.value }))} required>
                <option value="">— Select patient —</option>
                {patients.map((p) => (<option key={p.id} value={p.id}>{p.name} ({p.status})</option>))}
              </select>
            </div>
            <div><label className="label">Description *</label><input className="input" value={createForm.description} onChange={(e) => setCreateForm((p) => ({ ...p, description: e.target.value }))} required /></div>
            <div><label className="label">Amount (৳) *</label><input type="number" min={0} step="0.01" className="input" value={createForm.amount} onChange={(e) => setCreateForm((p) => ({ ...p, amount: e.target.value }))} required /></div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Creating...' : 'Create Bill'}</button>
              <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {showGenerate && (
        <Modal title="Generate Bill (Admitted Patient)" onClose={() => setShowGenerate(false)}>
          <form onSubmit={handleGenerate} className="space-y-4">
            <p className="text-sm text-slate-600">Automatically totals bed charges + unbilled lab reports + pharmacy orders.</p>
            <div>
              <label className="label">Admitted patient *</label>
              <select className="input" value={genPatientId} onChange={(e) => setGenPatientId(e.target.value)} required>
                <option value="">— Select patient —</option>
                {admitted.map((p) => (<option key={p.id} value={p.id}>{p.name}{p.bed ? ` (${p.bed.label})` : ''}</option>))}
              </select>
            </div>
            {generated && (
              <div className="rounded-lg bg-brand-50 p-4 text-sm">
                <p className="font-bold text-brand-800">Generated: {formatTaka(generated.amount)}</p>
                <p className="mt-1 text-slate-600">{generated.description}</p>
                {generated.items && (() => {
                  try {
                    const items = JSON.parse(generated.items) as { label: string; amount: number }[];
                    return <ul className="mt-2 space-y-1">{items.map((i, idx) => (<li key={idx} className="flex justify-between"><span>{i.label}</span><span className="font-semibold">{formatTaka(i.amount)}</span></li>))}</ul>;
                  } catch { return null; }
                })()}
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Generating...' : 'Generate'}</button>
              <button type="button" onClick={() => setShowGenerate(false)} className="btn-secondary">Close</button>
            </div>
          </form>
        </Modal>
      )}

      {payBill && (
        <Modal title={`Record Payment — ${payBill.patient?.name ?? ''}`} onClose={() => setPayBill(null)}>
          <form onSubmit={handlePay} className="space-y-4">
            <p className="text-sm text-slate-600">
              Bill total {formatTaka(payBill.amount)} · already paid {formatTaka(payBill.paidAmount ?? 0)} · due {formatTaka(payBill.amount - (payBill.paidAmount ?? 0))}
            </p>
            <div><label className="label">Payment amount (৳) *</label><input type="number" min={0} step="0.01" className="input" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} required /></div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Recording...' : 'Record Payment'}</button>
              <button type="button" onClick={() => setPayBill(null)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
