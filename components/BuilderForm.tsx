'use client';

import { useState } from 'react';
import { supabase, Builder } from '@/lib/supabase';
import { Modal, Field, inputCls, btnPrimary } from './ui';

export function BuilderForm({
  existing,
  onClose,
  onSaved,
}: {
  existing: Builder | null;
  onClose: () => void;
  onSaved: (id: string) => void;
}) {
  const [name, setName] = useState(existing?.name || '');
  const [company, setCompany] = useState(existing?.company || '');
  const [phone, setPhone] = useState(existing?.phone || '');
  const [email, setEmail] = useState(existing?.email || '');
  const [linkedin, setLinkedin] = useState(existing?.linkedin || '');
  const [notes, setNotes] = useState(existing?.notes || '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async () => {
    if (!name.trim()) {
      setErr('Name is required');
      return;
    }
    setSaving(true);
    setErr(null);
    const payload = {
      name: name.trim(),
      company: company.trim() || null,
      phone: phone.trim() || null,
      email: email.trim() || null,
      linkedin: linkedin.trim() || null,
      notes: notes.trim() || null,
    };
    try {
      if (existing) {
        const { error } = await supabase.from('builders').update(payload).eq('id', existing.id);
        if (error) throw error;
        onSaved(existing.id);
      } else {
        const { data, error } = await supabase
          .from('builders')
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
      title={existing ? 'Edit builder' : 'New builder'}
      onClose={onClose}
      footer={
        <button onClick={handleSave} disabled={saving} className={btnPrimary}>
          {saving ? 'Saving…' : existing ? 'Save changes' : 'Add builder'}
        </button>
      }
    >
      <Field label="Name">
        <input
          className={inputCls}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="John Smith"
          autoFocus={!existing}
        />
      </Field>

      <Field label="Company">
        <input
          className={inputCls}
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Smith Builders LLC"
        />
      </Field>

      <Field label="Phone">
        <input
          type="tel"
          className={inputCls}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="(555) 123-4567"
        />
      </Field>

      <Field label="Email">
        <input
          type="email"
          className={inputCls}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="j.smith@example.com"
        />
      </Field>

      <Field label="LinkedIn URL">
        <input
          type="url"
          className={inputCls}
          value={linkedin}
          onChange={(e) => setLinkedin(e.target.value)}
          placeholder="https://linkedin.com/in/..."
        />
      </Field>

      <Field label="Notes">
        <textarea
          className={`${inputCls} min-h-[60px] resize-y`}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Field>

      {err && <div className="text-sm text-red-600 mt-2">{err}</div>}
    </Modal>
  );
}
