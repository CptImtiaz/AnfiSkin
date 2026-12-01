import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { byId } from './data';

const CartCtx = createContext(null);
const KEY = 'anfiskin_cart_v1';

const load = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v.filter((l) => byId(l.id)) : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [lines, setLines] = useState(load);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [bump, setBump] = useState(0);
  const t = useRef();

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* storage unavailable */ }
  }, [lines]);

  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(t.current);
    t.current = setTimeout(() => setToast(''), 2400);
  }, []);

  const add = useCallback((id, { openCart = false, qty = 1 } = {}) => {
    setLines((ls) => {
      const found = ls.find((l) => l.id === id);
      return found ? ls.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...ls, { id, qty }];
    });
    setBump((b) => b + 1);
    notify(`${qty > 1 ? `${qty} × ` : ''}${byId(id).name} added to your bag`);
    if (openCart) setOpen(true);
  }, [notify]);

  const setQty = useCallback((id, qty) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty } : l))));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + l.qty * byId(l.id).price, 0);
    return { lines, count, subtotal, add, setQty, clear, open, setOpen, toast, notify, bump };
  }, [lines, add, setQty, clear, open, toast, notify, bump]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
