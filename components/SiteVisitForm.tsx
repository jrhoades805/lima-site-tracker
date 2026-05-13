'use client';

import { useState } from 'react';
import { supabase, Property } from '@/lib/supabase';
import { Modal, Field, inputCls, btnPrimary } from './ui';

export function SiteVisitForm({
  property,
  onClose,
  onSaved,
}: {
  property: Property;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = (f: File | null) => {
    setFile(f);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(f ? URL.createObjectURL(f) : null);
  };

  const handleSave = async () => {
    if (!note.trim() && !file) {
      setErr('Add a note or photo');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      let photo_url: string | null = null;
      let photo_path: string | null = null;

      if (file) {
        const ext = file.name.split('.').pop() || 'jpg';
        const path = `${property.id}/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('site-photos')
          .upload(path, file, { contentType: file.type });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from('site-photos').getPublicUrl(path);
        photo_url = pub.publicUrl;
        photo_path = path;
      }

      const { error } = await supabase.from('site_visits').insert({
        property_id: property.id,
        visit_date: date,
        note: note.trim() || null,
        photo_url,
        photo_path,
      });
      if (error) throw error;
      onSaved();
    } catch (e: any) {
      setErr(e.message || 'Save failed');
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Site visit note"
      onClose={onClose}
      footer={
        <button onClick={handleSave} disabled={saving} className={btnPrimary}>
          {saving ? 'Saving…' : 'Save visit'}
        </button>
      }
    >
      <p className="text-xs text-gray-500 mb-3">{property.address}</p>

      <Field label="Date">
        <input
          type="date"
          className={inputCls}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </Field>

      <Field label="Observations">
        <textarea
          className={`${inputCls} min-h-[80px] resize-y`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Foundation poured, signage visible, crew on site"
        />
      </Field>

      <Field label="Photo (optional)">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className={inputCls}
          onChange={(e) => handleFile(e.target.files?.[0] || null)}
        />
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Preview"
            className="mt-2 rounded-lg max-h-64 w-auto border border-gray-200"
          />
        )}
      </Field>

      {err && <div className="text-sm text-red-600 mt-2">{err}</div>}
    </Modal>
  );
}
