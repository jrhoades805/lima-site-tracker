'use client';

import { useState } from 'react';
import { supabase, Property, Builder, Status } from '@/lib/supabase';
import { Modal, Field, inputCls, btnPrimary, btnGhost } from './ui';

export function PropertyForm({
  existing,
  builders,
  statuses,
  defaultBuilderId,
  onClose,
  onSaved,
  onAddBuilder,
}: {
  existing: Property | null;
  builders: Builder[];
  statuses: Status[];
  defaultBuilderId?: string | null;
  onClose: () => void;
  onSaved: (id: string) => void;
  onAddBuilder: () => void;
}) {
  const [address, setAddress] = useState(existing?.address || '');
  const [town, setTown] = useState(existing?.town || '');
  const [builderId, setBuilderId] = useState(existing?.builder_id || defaultBuilderId || '');
  const [status, setStatus] = useState(existing?.status || statuses[0]?.name || 'Discovered');
  const [notes, setNotes] = useState(existing?.notes || '');
  const [followup, setFollowup] = useState(existing?.next_followup || '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async () => {
    if (!address.trim()) {
      setErr('Address is required');
      return;
    }
    setSaving(true);
    setErr(null);
    const payload = {
      address: address.trim(),
      town: town.trim() || null,
      builder_id: builderId || null,
      status,
      notes: notes.trim() || null,
      next_followup: followup || null,
    };
    try {
      if (existing) {
        const { error } = await supabase.from('properties').update(payload).eq('id', existing.id);
        if (error) throw error;
        onSaved(existing.id);
      } else {
        const { data, error } = await supabase
          .from('properties')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        onSaved(data.id);
      }
    } catch (e: any) {
      setErr(e.message || 'Save failed');
      setSaving(false);
    }
  };

  return (
    <Modal
      title={existing ? 'Edit site' : 'New site'}
      onClose={onClose}
      footer={
        <button onClick={handleSave} disabled={saving} className={btnPrimary}>
          {saving ? 'Saving…' : existing ? 'Save changes' : 'Add site'}
        </button>
      }
    >
      <Field label="Address">
        <input
          className={inputCls}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="123 Main St"
          autoFocus={!existing}
        />
      </Field>

      <Field label="Town / city">
        <input
          className={inputCls}
          value={town}
          onChange={(e) => setTown(e.target.value)}
          placeholder="Hingham, MA"
        />
      </Field>

      <Field label="Builder">
        <select
          className={inputCls}
          value={builderId}
          onChange={(e) => setBuilderId(e.target.value)}
        >
          <option value="">— No builder —</option>
          {builders.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
              {b.company ? ` · ${b.company}` : ''}
            </option>
          ))}
        </select>
        <button onClick={onAddBuilder} className={`${btnGhost} mt-2 text-xs`}>
          + New builder
        </button>
      </Field>

      <Field label="Status">
        <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
          {statuses.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Notes">
        <textarea
          className={`${inputCls} min-h-[80px] resize-y`}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Permit details, project type, anything to remember"
        />
      </Field>

      <Field label="Next follow-up (optional)">
        <input
          type="date"
          className={inputCls}
          value={followup}
          onChange={(e) => setFollowup(e.target.value)}
        />
      </Field>

      {err && <div className="text-sm text-red-600 mt-2">{err}</div>}
    </Modal>
  );
}
