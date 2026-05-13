'use client';

import { supabase, Property, Builder, Touch, SiteVisit } from '@/lib/supabase';
import { Modal, Pill, btnGhost, btnDanger } from './ui';
import { CHANNEL_ICONS, fmtDate, fmtFullDate } from '@/lib/helpers';

export function PropertyDetail({
  property,
  builder,
  touches,
  visits,
  onClose,
  onEdit,
  onLogTouch,
  onAddVisit,
  onLinkBuilder,
  onViewBuilder,
  onDelete,
}: {
  property: Property;
  builder: Builder | null;
  touches: Touch[];
  visits: SiteVisit[];
  onClose: () => void;
  onEdit: () => void;
  onLogTouch: () => void;
  onAddVisit: () => void;
  onLinkBuilder: () => void;
  onViewBuilder: (id: string) => void;
  onDelete: () => void;
}) {
  const sortedTouches = [...touches].sort(
    (a, b) => new Date(b.touch_date).getTime() - new Date(a.touch_date).getTime()
  );
  const sortedVisits = [...visits].sort(
    (a, b) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime()
  );

  const handleDelete = async () => {
    if (!confirm('Delete this site? This will also delete all touches and visits.')) return;
    await supabase.from('properties').delete().eq('id', property.id);
    onDelete();
  };

  return (
    <Modal title={property.address} onClose={onClose}>
      <div className="flex items-center gap-2 flex-wrap mb-3">
        <Pill status={property.status} />
        {property.town && <span className="text-sm text-gray-500">{property.town}</span>}
        {property.next_followup && (
          <span className="text-xs text-lima-gold">
            🔔 Follow-up {fmtDate(property.next_followup)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <button onClick={onEdit} className={btnGhost}>
          ✏️ Edit
        </button>
        <button onClick={onLogTouch} className={btnGhost}>
          ➕ Log touch
        </button>
      </div>

      {builder ? (
        <div className="bg-gray-50 rounded-lg p-3 mb-4">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Builder</div>
          <div className="font-medium text-lima-navy">{builder.name}</div>
          {builder.company && (
            <div className="text-sm text-gray-600">{builder.company}</div>
          )}
          <div className="text-sm text-gray-600 mt-1 space-x-2">
            {builder.phone && (
              <a href={`tel:${builder.phone}`} className="text-lima-navy underline">
                {builder.phone}
              </a>
            )}
            {builder.email && (
              <a href={`mailto:${builder.email}`} className="text-lima-navy underline">
                {builder.email}
              </a>
            )}
          </div>
          <button
            onClick={() => onViewBuilder(builder.id)}
            className={`${btnGhost} mt-2 text-xs`}
          >
            View profile →
          </button>
        </div>
      ) : (
        <button onClick={onLinkBuilder} className={`${btnGhost} w-full mb-4`}>
          + Link a builder
        </button>
      )}

      {property.notes && (
        <div className="mb-4">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Notes</div>
          <div className="text-sm whitespace-pre-wrap text-gray-700">{property.notes}</div>
        </div>
      )}

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs text-gray-500 uppercase tracking-wide">
            Site visits · {sortedVisits.length}
          </div>
          <button onClick={onAddVisit} className={`${btnGhost} text-xs py-1`}>
            📷 Add visit
          </button>
        </div>
        {sortedVisits.length === 0 ? (
          <div className="text-xs text-gray-400 py-2">No visits yet.</div>
        ) : (
          <div className="space-y-2">
            {sortedVisits.map((v) => (
              <div key={v.id} className="border border-gray-100 rounded-lg p-2">
                <div className="text-xs text-gray-500">{fmtFullDate(v.visit_date)}</div>
                {v.note && <div className="text-sm whitespace-pre-wrap mt-1">{v.note}</div>}
                {v.photo_url && (
                  <img
                    src={v.photo_url}
                    alt="Site visit"
                    className="mt-2 rounded-lg max-h-64 w-auto border border-gray-100"
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mb-4">
        <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">
          Outreach log · {sortedTouches.length}
        </div>
        {sortedTouches.length === 0 ? (
          <div className="text-xs text-gray-400 py-2">No touches logged yet.</div>
        ) : (
          <div className="space-y-1">
            {sortedTouches.map((t) => (
              <div
                key={t.id}
                className="flex gap-2 py-2 border-b border-gray-100 last:border-0 text-sm"
              >
                <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs flex-shrink-0">
                  {CHANNEL_ICONS[t.channel] || '•'}
                </div>
                <div className="flex-1 min-w-0">
                  <div>
                    <span className="font-medium">{t.channel}</span>
                    <span className="text-xs text-gray-500 ml-2">{fmtDate(t.touch_date)}</span>
                  </div>
                  {t.note && (
                    <div className="text-sm text-gray-600 mt-0.5 whitespace-pre-wrap">
                      {t.note}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button onClick={handleDelete} className={`${btnDanger} w-full mt-4`}>
        🗑 Delete site
      </button>
    </Modal>
  );
}
