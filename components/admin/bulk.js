'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { ConfirmDialog, Button } from './ui';

/**
 * Multi-select for admin lists.
 *
 *   const bulk = useBulkSelect(items);               // items need an `id`
 *   <BulkCheckbox checked={bulk.isSelected(id)} onChange={() => bulk.toggle(id)} />
 *   <BulkCheckbox header checked={bulk.allSelected} indeterminate={bulk.someSelected} onChange={bulk.toggleAll} />
 *   <BulkBar bulk={bulk} onDelete={...} />
 */
export function useBulkSelect(items = []) {
  const [selected, setSelected] = useState(() => new Set());
  const ids = useMemo(() => items.map((i) => i.id).filter(Boolean), [items]);

  // Drop ids that no longer exist (after a delete / filter change).
  useEffect(() => {
    setSelected((prev) => {
      const valid = new Set(ids);
      const next = new Set([...prev].filter((id) => valid.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [ids]);

  const toggle = useCallback(
    (id) =>
      setSelected((prev) => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
      }),
    []
  );
  const allSelected = ids.length > 0 && ids.every((id) => selected.has(id));
  const toggleAll = useCallback(() => setSelected(allSelected ? new Set() : new Set(ids)), [allSelected, ids]);
  const clear = useCallback(() => setSelected(new Set()), []);

  return {
    selected,
    ids: [...selected],
    count: selected.size,
    total: ids.length,
    isSelected: (id) => selected.has(id),
    toggle,
    toggleAll,
    clear,
    allSelected,
    someSelected: selected.size > 0 && !allSelected,
  };
}

export function BulkCheckbox({ checked, indeterminate = false, onChange, header = false, className = '' }) {
  return (
    <input
      type="checkbox"
      aria-label={header ? 'Select all' : 'Select row'}
      checked={!!checked}
      ref={(el) => {
        if (el) el.indeterminate = !!indeterminate;
      }}
      onChange={onChange}
      onClick={(e) => e.stopPropagation()}
      className={`h-4 w-4 cursor-pointer rounded border-ink/30 accent-[#E85D2C] ${className}`}
    />
  );
}

/** Deletes `ids` through the existing per-item DELETE routes (so every route keeps its own auth + clean-up). */
export async function bulkDelete(basePath, ids, concurrency = 5) {
  const failed = [];
  let i = 0;
  const worker = async () => {
    while (i < ids.length) {
      const id = ids[i++];
      try {
        const res = await fetch(`${basePath}/${id}`, { method: 'DELETE' });
        if (!res.ok) failed.push(id);
      } catch {
        failed.push(id);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, ids.length) }, worker));
  return { deleted: ids.length - failed.length, failed };
}

/**
 * Wires the confirm dialog + request together:
 *   const del = useBulkDelete({ basePath: '/api/events', bulk, onDone: load, noun: 'event' });
 *   <BulkBar bulk={bulk} onDelete={del.ask} />
 *   {del.dialog}
 */
export function useBulkDelete({ basePath, bulk, onDone, noun = 'item' }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    setBusy(true);
    setError('');
    const { deleted, failed } = await bulkDelete(basePath, bulk.ids);
    setBusy(false);
    if (failed.length) {
      setError(`${deleted} deleted, ${failed.length} could not be deleted. They stay selected - try again.`);
      bulk.clear();
      failed.forEach((id) => bulk.toggle(id));
    } else {
      bulk.clear();
      setOpen(false);
    }
    onDone?.();
  };

  const plural = bulk.count === 1 ? noun : `${noun}s`;
  const dialog = (
    <ConfirmDialog
      open={open}
      onClose={() => !busy && (setOpen(false), setError(''))}
      onConfirm={run}
      loading={busy}
      title={`Delete ${bulk.count} ${plural}?`}
      description={
        error ||
        `${bulk.count} selected ${plural} will be permanently deleted. This cannot be undone.`
      }
    />
  );
  return { ask: () => (setError(''), setOpen(true)), dialog };
}

/** Sticky action bar - appears only when something is selected. */
export function BulkBar({ bulk, onDelete, label = 'selected' }) {
  if (!bulk.count) return null;
  return (
    <div className="sticky top-2 z-20 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-saffron/30 bg-white px-4 py-3 shadow-card-hover">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-bold text-ink">
          {bulk.count} {label}
        </span>
        {!bulk.allSelected && (
          <button type="button" onClick={bulk.toggleAll} className="font-semibold text-saffron hover:text-saffron-dark">
            Select all {bulk.total}
          </button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button type="button" variant="secondary" onClick={bulk.clear} className="!px-4 !py-2">
          <X size={14} /> Clear
        </Button>
        <Button type="button" variant="danger" onClick={onDelete} className="!px-4 !py-2">
          <Trash2 size={14} /> Delete selected
        </Button>
      </div>
    </div>
  );
}
