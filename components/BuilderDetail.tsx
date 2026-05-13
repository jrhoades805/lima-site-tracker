'use client';

import { supabase, Builder, Property } from '@/lib/supabase';
import { Modal, Pill, btnGhost, btnDanger } from './ui';

export function BuilderDetail({
  builder,
  properties,
  onClose,
  onEdit,
  onAddSite,
  onViewProperty,
  onDeleted,
}: {
  builder: Builder;
  properties: Property[];
  onClose: () => void;
  onEdit: () => void;
  onAddSite: () => void;
  onViewProperty: (id: string) => void;
  onDeleted: () => void;
}) {
  const handleDelete = async () => {
    const msg =
      properties.length > 0
        ? `Delete this builder? ${properties.length} site(s) will be unlinked but kept.`
        : 'Delete this builder?';
    if (!confirm(msg)) return;
    await supabase.from('builders').delete().eq('id', builder.id);
    onDeleted();
  };

  return (
    <Modal title={builder.name} onClose={onClose}>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button onClick={onEdit} className={btnGhost}>
          ✏️ Edit
        </button>
        <button onClick={onAddSite} className={btnGhost}>
          🏠 Add site
        </button>
      </div>

      <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm space-y-1">
        {builder.company && (
          <div>
            <span className="text-gray-500">Company:</span> {builder.company}
          </div>
        )}
        {builder.phone && (
          <div>
            <span className="text-gray-500">Phone:</span>{' '}
            <a href={`tel:${builder.phone}`} className="text-lima-navy underline">
              {builder.phone}
            </a>
          </div>
        )}
        {builder.email && (
          <div>
            <span className="text-gray-500">Email:</span>{' '}
            <a href={`mailto:${builder.email}`} className="text-lima-navy underline">
              {builder.email}
            </a>
          </div>
        )}
        {builder.linkedin && (
          <div>
            <span className="text-gray-500">LinkedIn:</span>{' '}
            <a
              href={builder.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lima-navy underline"
            >
              Profile ↗
            </a>
          </div>
        )}
        {builder.notes && (
          <div className="pt-2 mt-2 border-t border-gray-200 whitespace-pre-wrap text-gray-700">
            {builder.notes}
          </div>
        )}
      </div>

      <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">
        Sites · {properties.length}
      </div>
      {properties.length === 0 ? (
        <div className="text-xs text-gray-400 py-2">No sites linked.</div>
      ) : (
        <div className="space-y-2">
          {properties.map((p) => (
            <button
              key={p.id}
              onClick={() => onViewProperty(p.id)}
              className="w-full text-left bg-white border border-gray-100 rounded-lg p-3 hover:border-gray-300 transition"
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-lima-navy truncate">{p.address}</div>
                  {p.town && <div className="text-xs text-gray-500">{p.town}</div>}
                </div>
                <Pill status={p.status} />
              </div>
            </button>
          ))}
        </div>
      )}

      <button onClick={handleDelete} className={`${btnDanger} w-full mt-4`}>
        🗑 Delete builder
      </button>
    </Modal>
  );
}
