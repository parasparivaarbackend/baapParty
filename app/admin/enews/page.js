'use client';

import { useEffect, useState } from 'react';
import { FileText, Images, Pencil, Plus, Trash2 } from 'lucide-react';
import { Modal, ConfirmDialog, PageHeader, Button, EmptyState, Field, inputClass } from '@/components/admin/ui';
import ImageListField from '@/components/admin/ImageListField';
import { useBulkSelect, useBulkDelete, BulkBar, BulkCheckbox } from '@/components/admin/bulk';

const emptyForm = { title: '', date: '', source: '', image: '', clippings: [] };

export default function AdminENewsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    fetch('/api/enews')
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const bulk = useBulkSelect(items);
  const bulkDel = useBulkDelete({ basePath: '/api/enews', bulk, onDone: load, noun: 'eNews card' });

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      date: item.date || '',
      source: item.source || '',
      image: item.image || '',
      clippings: item.clippings || [],
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.image && form.clippings.length === 0) e.clippings = 'Add at least one photo / cutting';
    return e;
  };

  const handleSave = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const res = await fetch(editing ? `/api/enews/${editing.id}` : '/api/enews', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed');
      setModalOpen(false);
      load();
    } catch {
      setErrors((e) => ({ ...e, form: 'Something went wrong. Please try again.' }));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/enews/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      load();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="eNews"
        subtitle="Newspaper cuttings & press photos. Each card (photo + title) opens a page with all its cuttings on the Explore → eNews page."
        action={
          <Button onClick={openAdd}>
            <Plus size={16} /> Add eNews
          </Button>
        }
      />

      {loading ? (
        <p className="text-sm text-ink-soft">Loading...</p>
      ) : items.length === 0 ? (
        <EmptyState icon={FileText} title="No eNews yet" description="Add a card with its newspaper cuttings to publish it." />
      ) : (
        <>
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-soft">
            <BulkCheckbox header checked={bulk.allSelected} indeterminate={bulk.someSelected} onChange={bulk.toggleAll} />
            Select all
          </div>
          <BulkBar bulk={bulk} onDelete={bulkDel.ask} />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className={`overflow-hidden rounded-2xl border bg-white shadow-card ${
                  bulk.isSelected(item.id) ? 'border-saffron ring-2 ring-saffron/30' : 'border-ink/8'
                }`}
              >
                <div className="relative h-44 bg-ink/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image || '/placeholders/landscape.svg'} alt={item.title} className="h-full w-full object-cover object-top" />
                  <span className="absolute left-3 top-3 rounded-md bg-white/90 p-1.5 shadow">
                    <BulkCheckbox checked={bulk.isSelected(item.id)} onChange={() => bulk.toggle(item.id)} />
                  </span>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-bold text-white">
                    <Images size={13} /> {(item.clippings || []).length}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-semibold text-ink">{item.title}</p>
                    {(item.date || item.source) && (
                      <p className="mt-1 text-xs text-ink-soft/80">{[item.date, item.source].filter(Boolean).join(' · ')}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button onClick={() => openEdit(item)} className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink" aria-label="Edit">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => setDeleteTarget(item)} className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-saffron/10 hover:text-saffron-dark" aria-label="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit eNews' : 'Add eNews'} maxWidth="max-w-2xl">
        <form onSubmit={handleSave} className="space-y-5">
          <Field label="Title" error={errors.title}>
            <input
              className={inputClass(errors.title)}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="BAAP Party Press Conference, Delhi"
            />
          </Field>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Date (optional)">
              <input type="date" className={inputClass()} value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
            </Field>
            <Field label="Newspaper / source (optional)">
              <input
                className={inputClass()}
                value={form.source}
                onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                placeholder="Dainik Jagran"
              />
            </Field>
          </div>

          <ImageListField
            label="Newspaper cuttings / photos"
            images={form.clippings}
            onChange={(clippings) => setForm((f) => ({ ...f, clippings }))}
            folder="enews"
            error={errors.clippings}
            hint="Everything added here is shown when a visitor opens the card. Order = display order."
          />

          <ImageListField
            label="Card photo (optional)"
            images={form.image ? [form.image] : []}
            onChange={(arr) => setForm((f) => ({ ...f, image: arr[arr.length - 1] || '' }))}
            folder="enews"
            hint="Shown on the card. If you skip this, the first cutting above is used."
          />

          {errors.form && <p className="text-sm font-semibold text-saffron-dark">{errors.form}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add eNews'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this eNews card?"
        description={deleteTarget ? `"${deleteTarget.title}" and its cuttings will be removed from the site immediately.` : ''}
      />
      {bulkDel.dialog}
    </>
  );
}
