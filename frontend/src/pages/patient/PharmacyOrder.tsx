// pages/patient/PharmacyOrder.tsx - Patient medicine catalog, cart and my orders.
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { Medicine, PharmacyOrder } from '../../types';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatTaka } from '../../utils/format';

function parseItems(json: string): { name: string; qty: number; price: number }[] {
  try { return JSON.parse(json); } catch { return []; }
}

export default function PharmacyOrder() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [myOrders, setMyOrders] = useState<PharmacyOrder[]>([]);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [search, setSearch] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [placing, setPlacing] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/pharmacy/medicines'),
      api.get('/pharmacy/orders/mine').catch(() => ({ data: [] })),
    ])
      .then(([m, o]) => { setMedicines(m.data); setMyOrders(o.data); })
      .catch(() => setError('Failed to load pharmacy.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = medicines.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.category.toLowerCase().includes(search.toLowerCase()),
  );

  const setQty = (id: number, qty: number) =>
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id]; else next[id] = qty;
      return next;
    });

  const cartItems = Object.entries(cart).map(([id, qty]) => {
    const med = medicines.find((m) => m.id === parseInt(id, 10));
    return { med, qty };
  }).filter((x) => x.med);

  const total = cartItems.reduce((s, x) => s + (x.med?.price ?? 0) * x.qty, 0);

  const placeOrder = async () => {
    if (cartItems.length === 0) return;
    setPlacing(true);
    setError(''); setSuccess('');
    try {
      await api.post('/pharmacy/orders', {
        items: cartItems.map((x) => ({ medicineId: x.med!.id, qty: x.qty })),
        note: note || undefined,
      });
      setCart({}); setNote('');
      setSuccess('Order placed successfully. The pharmacy will confirm shortly.');
      load();
    } catch {
      setError('Failed to place order. Please try again.');
    } finally { setPlacing(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Pharmacy</h1>
      <p className="mt-1 text-sm text-slate-500">Order medicines from the hospital pharmacy</p>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}

      {loading ? <p className="mt-8 text-slate-500">Loading medicines...</p> : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <input className="input" placeholder="Search medicines..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {filtered.map((m) => {
                const qty = cart[m.id] ?? 0;
                return (
                  <div key={m.id} className="card p-4">
                    <p className="font-bold text-slate-900">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.category} · {m.stockQty} {m.unit} in stock</p>
                    <p className="mt-2 font-semibold text-brand-700">{formatTaka(m.price)} / {m.unit}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button onClick={() => setQty(m.id, qty - 1)} className="btn-secondary !px-3 !py-1">−</button>
                      <span className="w-8 text-center font-semibold">{qty}</span>
                      <button onClick={() => setQty(m.id, qty + 1)} className="btn-secondary !px-3 !py-1">+</button>
                      {m.stockQty <= 0 && <span className="badge bg-red-100 text-red-700">Out of stock</span>}
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && <p className="text-slate-500">No medicines found.</p>}
            </div>
          </div>

          <div className="card h-fit p-5">
            <h2 className="text-lg font-bold text-slate-900">Your Cart</h2>
            {cartItems.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Cart is empty. Use + to add medicines.</p>
            ) : (
              <>
                <div className="mt-3 space-y-2 text-sm">
                  {cartItems.map((x) => (
                    <div key={x.med!.id} className="flex justify-between">
                      <span>{x.med!.name} × {x.qty}</span>
                      <span className="font-semibold">{formatTaka(x.med!.price * x.qty)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 font-bold">
                  <span>Total</span><span>{formatTaka(total)}</span>
                </div>
              </>
            )}
            <div className="mt-4">
              <label className="label">Note (optional)</label>
              <input className="input" placeholder="e.g. deliver to cabin 3" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <button onClick={placeOrder} disabled={cartItems.length === 0 || placing} className="btn-primary mt-4 w-full">
              {placing ? 'Placing order...' : 'Place Order'}
            </button>
          </div>
        </div>
      )}

      <h2 className="mt-10 text-lg font-bold text-slate-900">My Orders</h2>
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead><tr className="table-head">
            <th className="table-cell">Date</th><th className="table-cell">Items</th>
            <th className="table-cell text-right">Total</th><th className="table-cell">Status</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {myOrders.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50">
                <td className="table-cell">{formatDate(o.createdAt)}</td>
                <td className="table-cell text-xs">{parseItems(o.items).map((i) => `${i.name} × ${i.qty}`).join(', ') || '-'}</td>
                <td className="table-cell text-right font-semibold">{formatTaka(o.totalAmount)}</td>
                <td className="table-cell"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {myOrders.length === 0 && <tr><td className="table-cell text-slate-500" colSpan={4}>No orders yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
