'use client';

import { ReactNode, useEffect } from 'react';
import { statusStyle } from '@/lib/helpers';

export function Pill({ status, size = 'sm' }: { status: string; size?: 'xs' | 'sm' }) {
  const s = statusStyle(status);
  const sizeCls = size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5';
  return (
    <span
      className={`inline-block rounded-full font-medium ${sizeCls}`}
      style={{ background: s.bg, color: s.text }}
    >
      {status}
    </span>
  );
}

export function Modal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-lg sm:rounded-xl rounded-t-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h2 className="text-base font-semibold text-lima-navy">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-2xl leading-none w-8 h-8 flex items-center justify-center"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
        {footer && <div className="border-t border-gray-100 px-4 py-3 safe-bottom">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="mb-3">
      <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

export const inputCls =
  'w-full px-3 py-2.5 text-base rounded-lg border border-gray-200 bg-white focus:outline-none focus:border-lima-navy focus:ring-1 focus:ring-lima-navy';

export const btnPrimary =
  'w-full px-4 py-3 bg-lima-navy text-white rounded-lg font-medium text-sm hover:bg-lima-navy/90 active:scale-[0.99] transition disabled:opacity-50';

export const btnGhost =
  'px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 active:scale-[0.99] transition';

export const btnDanger =
  'px-3 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm hover:bg-red-50 active:scale-[0.99] transition';
