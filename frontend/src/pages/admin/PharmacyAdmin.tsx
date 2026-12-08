// pages/admin/PharmacyAdmin.tsx - Pharmacy stock, orders and oxygen management.
import { useEffect, useState, type FormEvent } from 'react';
import api from '../../api/client';
import type { Medicine, PharmacyOrder, OxygenCylinder } from '../../types';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatTaka } from '../../utils/format';

function parseItems(json: string): { name: string; qty: number; price: number }[] {
  try { return JSON.parse(json); } catch { return []; }
}

export default function PharmacyAdmin({ canEdit = true }: { canEdit?: boolean }) {
  const [tab, setTab] = useState<'stock' | 'orders' | 'oxygen'>('stock');
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [orders, setOrders] = useState<PharmacyOrder[]>([]);
  const [oxygen, setOxygen] = useState<OxygenCylinder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showMed, setShowMed] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [medForm, setMedForm] = useState({ name: '', category: '', stockQty: '', unit: 'pcs', price: '', expiryDate: '', reorderLevel: '' });
  const [oxyEdit, setOxyEdit] = useState<OxygenCylinder | null>(null);
  const [oxyForm, setOxyForm] = useState({ quantity: '', inUse: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/pharmacy/medicines'),
      api.get('/pharmacy/orders').catch(() => ({ data: [] })),
      api.get('/pharmacy/oxygen').catch(() => ({ data: [] })),
    ])
      .then(([m, o, ox]) => {
        setMedicines(m.data);
        setOrders(o.data);
        setOxygen(ox.data);
      })
      .catch(() => setError('Failed to load pharmacy data.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const updateMed = (f: string, v: string) => setMedForm((p) => ({ ...p, [f]: v }));

  const openAdd = () => {
    setEditingMed(null);
    setMedForm({ name: '', category: '', stockQty: '', unit: 'pcs', price: '', expiryDate: '', reorderLevel: '' });
    setShowMed(true);
  };

  const openEdit = (m: Medicine) => {
    setEditingMed(m);
    setMedForm({
      name: m.name, category: m.category, stockQty: String(m.stockQty), unit: m.unit,
      price: String(m.price), expiryDate: m.expiryDate?.slice(0, 10) ?? '', reorderLevel: String(m.reorderLevel),
    });
    setShowMed(true);
  };

  const handleSaveMed = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        name: medForm.name, category: medForm.category,
        stockQty: parseInt(medForm.stockQty, 10) || 0, unit: medForm.unit,
        price: parseFloat(medForm.price) || 0, expiryDate: medForm.expiryDate,
        reorderLevel: parseInt(medForm.reorderLevel, 10) || 0,
      };
      if (editingMed) await api.patch(`/pharmacy/medicines/${editingMed.id}`, payload);
      else await api.post('/pharmacy/medicines', payload);
      setShowMed(false);
      setSuccess(editingMed ? 'Medicine updated.' : 'Medicine added.');
      load();
    } catch {
      setError('Failed to save medicine.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (m: Medicine) => {
    if (!window.confirm(`Delete ${m.name}?`)) return;
    try { await api.delete(`/pharmacy/medicines/${m.id}`); load(); }
    catch { setError('Failed to delete medicine.'); }
  };

  const handleRestock = async (m: Medicine) => {
    try { await api.patch(`/pharmacy/medicines/${m.id}`, { stockQty: m.stockQty + 100 }); load(); }
    catch { setError('Failed to restock.'); }
  };

  const handleOrderStatus = async (o: PharmacyOrder, status: string) => {
    try { await api.patch(`/pharmacy/orders/${o.id}/status`, { status }); load(); }
    catch { setError('Failed to update order status.'); }
  };

  const handleSaveOxygen = async (e: FormEvent) => {
    e.preventDefault();
    if (!oxyEdit) return;
    setSaving(true);
    try {
      await api.patch(`/pharmacy/oxygen/${oxyEdit.id}`, {
        quantity: parseInt(oxyForm.quantity, 10) || 0,
        inUse: parseInt(oxyForm.inUse, 10) || 0,
      });
      setOxyEdit(null);
      load();
    } catch { setError('Failed to update oxygen.'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Pharmacy</h1>
      <p className="mt-1 text-sm text-slate-500">Medicine stock, patient orders and oxygen cylinders</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {(['stock', 'orders', 'oxygen'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === t ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 shadow-sm hover:bg-slate-50'}`}>
            {t === 'stock' ? 'Stock' : t === 'orders' ? 'Orders' : 'Oxygen'}
          </button>
        ))}
      </div>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}

      {loading ? <p className="mt-8 text-slate-500">Loading pharmacy...</p> : (
        <>
          {tab === 'stock' && (
            <div>
              {canEdit && (
                <div className="mt-4 flex justify-end">
                  <button onClick={openAdd} className="btn-primary">+ Add Medicine</button>
                </div>
              )}
              <div className="card mt-4 overflow-x-auto">
                <table className="w-full min-w-[760px]">
                  <thead><tr className="table-head">
                    <th className="table-cell">Medicine</th><th className="table-cell">Category</th>
                    <th className="table-cell">Stock</th><th className="table-cell text-right">Price</th>
                    <th className="table-cell">Expiry</th>
                    {canEdit && <th className="table-cell text-right">Actions</th>}
                  </tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {medicines.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50">
                        <td className="table-cell font-medium text-slate-900">{m.name}</td>
                        <td className="table-cell">{m.category}</td>
                        <td className="table-cell">
                          {m.stockQty} {m.unit}
                          {m.stockQty < m.reorderLevel && <span className="badge ml-2 bg-red-100 text-red-700">Low stock</span>}
                        </td>
                        <td className="table-cell text-right font-semibold">{formatTaka(m.price)}</td>
                        <td className="table-cell">{formatDate(m.expiryDate)}</td>
                        {canEdit && (
                          <td className="table-cell text-right">
                            <div className="flex flex-wrap justify-end gap-2">
                              <button onClick={() => handleRestock(m)} className="btn-secondary !px-3 !py-1.5 text-xs">Restock +100</button>
                              <button onClick={() => openEdit(m)} className="btn-secondary !px-3 !py-1.5 text-xs">Edit</button>
                              <button onClick={() => handleDelete(m)} className="btn-danger">Delete</button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                    {medicines.length === 0 && <tr><td className="table-cell text-slate-500" colSpan={6}>No medicines yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="card mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px]">
                <thead><tr className="table-head">
                  <th className="table-cell">Patient</th><th className="table-cell">Items</th>
                  <th className="table-cell text-right">Total</th><th className="table-cell">Status</th>
                  <th className="table-cell">Date</th>
                  {canEdit && <th className="table-cell text-right">Actions</th>}
                </tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="table-cell font-medium text-slate-900">{o.patient?.name ?? `#${o.patientId}`}</td>
                      <td className="table-cell text-xs">{parseItems(o.items).map((i) => `${i.name} × ${i.qty}`).join(', ') || '-'}</td>
                      <td className="table-cell text-right font-semibold">{formatTaka(o.totalAmount)}</td>
                      <td className="table-cell"><StatusBadge status={o.status} /></td>
                      <td className="table-cell">{formatDate(o.createdAt)}</td>
                      {canEdit && (
                        <td className="table-cell text-right">
                          <div className="flex flex-wrap justify-end gap-2">
                            {o.status === 'PENDING' && (<>
                              <button onClick={() => handleOrderStatus(o, 'CONFIRMED')} className="btn-primary !px-3 !py-1.5 text-xs">Confirm</button>
                              <button onClick={() => handleOrderStatus(o, 'CANCELLED')} className="btn-danger">Cancel</button>
                            </>)}
                            {o.status === 'CONFIRMED' && (<>
                              <button onClick={() => handleOrderStatus(o, 'DELIVERED')} className="btn-primary !px-3 !py-1.5 text-xs">Deliver</button>
                              <button onClick={() => handleOrderStatus(o, 'CANCELLED')} className="btn-danger">Cancel</button>
                            </>)}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {orders.length === 0 && <tr><td className="table-cell text-slate-500" colSpan={6}>No orders yet.</td></tr>}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'oxygen' && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {oxygen.map((o) => (
                <div key={o.id} className="card p-5">
                  <p className="font-bold text-slate-900">{o.cylinderType}</p>
                  <p className="mt-2 text-sm text-slate-600">Total: <span className="font-semibold">{o.quantity}</span></p>
                  <p className="text-sm text-slate-600">In use: <span className="font-semibold">{o.inUse}</span></p>
                  <p className="text-sm text-slate-600">Available: <span className="font-semibold">{o.quantity - o.inUse}</span></p>
                  {canEdit && (
                    <button onClick={() => { setOxyEdit(o); setOxyForm({ quantity: String(o.quantity), inUse: String(o.inUse) }); }}
                      className="btn-secondary mt-3 !px-3 !py-1.5 text-xs">Edit</button>
                  )}
                </div>
              ))}
              {oxygen.length === 0 && <p className="text-slate-500">No oxygen data.</p>}
            </div>
          )}
        </>
      )}

      {showMed && (
        <Modal title={editingMed ? `Edit — ${editingMed.name}` : 'Add Medicine'} onClose={() => setShowMed(false)}>
          <form onSubmit={handleSaveMed} className="space-y-4">
            <div><label className="label">Name *</label><input className="input" value={medForm.name} onChange={(e) => updateMed('name', e.target.value)} required /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label">Category</label><input className="input" value={medForm.category} onChange={(e) => updateMed('category', e.target.value)} /></div>
              <div><label className="label">Unit</label><input className="input" value={medForm.unit} onChange={(e) => updateMed('unit', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><label className="label">Stock qty</label><input type="number" min={0} className="input" value={medForm.stockQty} onChange={(e) => updateMed('stockQty', e.target.value)} /></div>
              <div><label className="label">Price (৳)</label><input type="number" min={0} step="0.01" className="input" value={medForm.price} onChange={(e) => updateMed('price', e.target.value)} /></div>
              <div><label className="label">Reorder level</label><input type="number" min={0} className="input" value={medForm.reorderLevel} onChange={(e) => updateMed('reorderLevel', e.target.value)} /></div>
            </div>
            <div><label className="label">Expiry date</label><input type="date" className="input" value={medForm.expiryDate} onChange={(e) => updateMed('expiryDate', e.target.value)} /></div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              <button type="button" onClick={() => setShowMed(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {oxyEdit && (
        <Modal title={`Oxygen — ${oxyEdit.cylinderType}`} onClose={() => setOxyEdit(null)}>
          <form onSubmit={handleSaveOxygen} className="space-y-4">
            <div><label className="label">Total quantity</label><input type="number" min={0} className="input" value={oxyForm.quantity} onChange={(e) => setOxyForm((p) => ({ ...p, quantity: e.target.value }))} /></div>
            <div><label className="label">In use</label><input type="number" min={0} className="input" value={oxyForm.inUse} onChange={(e) => setOxyForm((p) => ({ ...p, inUse: e.target.value }))} /></div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              <button type="button" onClick={() => setOxyEdit(null)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
