'use client';

import { useState } from 'react';
import { supabase, Property, Status } from '@/lib/supabase';
import { Modal, Field, inputCls, btnPrimary } from './ui';
import { CHANNELS, CHANNEL_ICONS } from '@/lib/helpers';

export function TouchForm({
  property,
  statuses,
  onClose,
  onSaved,
}: {
  property: Property;
  statuses: Status[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [channel, setChannel] = useState<string>('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [nextFollowup, setNextFollowup] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async () => {
    if (!channel) {
      setErr('Pick a channel');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      const { error: tErr } = await supabase.from('touches').insert({
        property_id: property.id,
        channel,
        touch_date: date,
        note: note.trim() || null,
      });
      if (tErr) throw tErr;

      const updates: any = {};
      if (newStatus) updates.status = newStatus;
      if (nextFollowup) updates.next_followup = nextFollowup;
      if (Object.keys(updates).length > 0) {
        const { error: uErr } = await supabase
          .from('properties')
          .update(updates)
          .eq('id', property.id);
        if (uErr) throw uErr;
      }
      onSaved();
    } catch (e: any) {
      setErr(e.message || 'Save failed');
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Log outreach touch"
      onClose={onClose}
      footer={
        <button onClick={handleSave} disabled={saving} className={btnPrimary}>
          {saving ? 'Saving…' : 'Log touch'}
        </button>
      }
    >
      <p className="text-xs text-gray-500 mb-3">{property.address}</p>

      <Field label="Channel">
        <div className="grid grid-cols-2 gap-2">
          {CHANNELS.map((c) => (
            <button
              key={c}
              onClick={() => setChannel(c)}
              className={`px-3 py-2.5 rounded-lg border text-sm transition ${
                channel === c
                  ? 'bg-lima-navy text-white border-lima-navy'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="mr-1">{CHANNEL_ICONS[c]}</span>
              {c}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Date">
        <input
          type="date"
          className={inputCls}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </Field>

      <Field label="Note (optional)">
        <textarea
          className={`${inputCls} min-h-[60px] resize-y`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What was discussed? Next steps?"
        />
      </Field>

      <Field label="Update status?">
        <select
          className={inputCls}
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value)}
        >
          <option value="">— Keep as {property.status} —</option>
          {statuses.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Schedule next follow-up?">
        <input
          type="date"
          className={inputCls}
          value={nextFollowup}
          onChange={(e) => setNextFollowup(e.target.value)}
        />
      </Field>

      {err && <div className="text-sm text-red-600 mt-2">{err}</div>}
    </Modal>
  );
}
