'use client';

import { useState } from 'react';
import { supabase, Status } from '@/lib/supabase';
import { Modal, inputCls, btnGhost } from './ui';
import { Pill } from './ui';

export function StatusManager({
  statuses,
  properties,
  onClose,
  onChanged,
}: {
  statuses: Status[];
  properties: { status: string }[];
  onClose: () => void;
  onChanged: () => void;
}) {
  const [list, setList] = useState<Status[]>(statuses);
  const [newName, setNewName] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const usageCount = (name: string) => properties.filter((p) => p.status === name).length;

  const persistOrder = async (next: Status[]) => {
    setList(next);
    await Promise.all(
      next.map((s, i) =>
        supabase.from('statuses').update({ sort_order: i + 1 }).eq('id', s.id)
      )
    );
    onChanged();
  };

  const moveUp = (i: number) => {
    if (i === 0) return;
    const next = [...list];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    persistOrder(next);
  };

  const moveDown = (i: number) => {
    if (i === list.length - 1) return;
    const next = [...list];
    [next[i + 1], next[i]] = [next[i], next[i + 1]];
    persistOrder(next);
  };

  const remove = async (s: Status) => {
    if (usageCount(s.name) > 0) {
      setErr(`${usageCount(s.name)} site(s) use this stage. Reassign first.`);
      return;
    }
    await supabase.from('statuses').delete().eq('id', s.id);
    setList(list.filter((x) => x.id !== s.id));
    setErr(null);
    onChanged();
  };

  const add = async () => {
    const v = newName.trim();
    if (!v) return;
    if (list.some((s) => s.name.toLowerCase() === v.toLowerCase())) {
      setErr('That stage already exists');
      return;
    }
    const { data, error } = await supabase
      .from('statuses')
      .insert({ name: v, sort_order: list.length + 1 })
      .select()
      .single();
    if (error) {
      setErr(error.message);
      return;
    }
    setList([...list, data]);
    setNewName('');
    setErr(null);
    onChanged();
  };

  return (
    <Modal title="Pipeline statuses" onClose={onClose}>
      <p className="text-xs text-gray-500 mb-3">
        Edit the stages you use. The first one is the default for new sites.
      </p>

      <div className="space-y-1">
        {list.map((s, i) => (
          <div
            key={s.id}
            className="flex items-center gap-2 py-2 px-1 border-b border-gray-100"
          >
            <div className="flex-1 min-w-0">
              <Pill status={s.name} />
              <span className="text-xs text-gray-400 ml-2">
                {usageCount(s.name)} site{usageCount(s.name) === 1 ? '' : 's'}
              </span>
            </div>
            <button
              onClick={() => moveUp(i)}
              disabled={i === 0}
              className="w-8 h-8 text-gray-400 disabled:opacity-20"
              aria-label="Move up"
            >
              ↑
            </button>
            <button
              onClick={() => moveDown(i)}
              disabled={i === list.length - 1}
              className="w-8 h-8 text-gray-400 disabled:opacity-20"
              aria-label="Move down"
            >
              ↓
            </button>
            <button
              onClick={() => remove(s)}
              className="w-8 h-8 text-red-500"
              aria-label="Delete"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-3">
        <input
          className={inputCls}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New stage name"
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button onClick={add} className={btnGhost}>
          Add
        </button>
      </div>

      {err && <div className="text-sm text-red-600 mt-3">{err}</div>}
    </Modal>
  );
}
