// components/NotificationBell.tsx - Bell icon with unread badge and dropdown panel.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import type { AppNotification } from '../types';
import { formatDate } from '../utils/format';

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  const loadCount = () => {
    api
      .get('/notifications/unread-count')
      .then((res) => setCount(res.data.count ?? 0))
      .catch(() => {});
  };

  const loadItems = () => {
    setLoading(true);
    api
      .get('/notifications')
      .then((res) => setItems(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCount();
    const t = setInterval(loadCount, 15000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const toggle = () => {
    if (!open) loadItems();
    setOpen(!open);
  };

  const handleItem = async (n: AppNotification) => {
    try {
      await api.patch(`/notifications/${n.id}/read`);
    } catch {}
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
    setCount((c) => Math.max(0, c - (n.isRead ? 0 : 1)));
    setOpen(false);
    if (n.link) navigate(n.link);
  };

  const markAll = async () => {
    try {
      await api.patch('/notifications/read-all');
    } catch {}
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    setCount(0);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        className="relative rounded-lg border border-slate-200 bg-white px-3 py-2 text-lg shadow-sm hover:bg-slate-50"
        aria-label="Notifications"
      >
        🔔
        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-slate-900">Notifications</p>
            <button onClick={markAll} className="text-xs font-semibold text-brand-700 hover:underline">
              Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {loading && <p className="px-4 py-3 text-sm text-slate-500">Loading...</p>}
            {!loading && items.length === 0 && (
              <p className="px-4 py-3 text-sm text-slate-500">No notifications.</p>
            )}
            {items.map((n) => (
              <button
                key={n.id}
                onClick={() => handleItem(n)}
                className={`block w-full px-4 py-3 text-left hover:bg-slate-50 ${!n.isRead ? 'bg-brand-50/60' : ''}`}
              >
                <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">{formatDate(n.createdAt)}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
