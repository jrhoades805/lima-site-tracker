'use client';

import { useState, useMemo } from 'react';
import { useAppData, groupTouchesByProperty, groupVisitsByProperty } from '@/lib/hooks';
import {
  computeFollowups,
  fmtDate,
  lastTouch,
  daysUntil,
  CHANNEL_ICONS,
} from '@/lib/helpers';
import { Pill } from '@/components/ui';
import { PropertyForm } from '@/components/PropertyForm';
import { BuilderForm } from '@/components/BuilderForm';
import { TouchForm } from '@/components/TouchForm';
import { SiteVisitForm } from '@/components/SiteVisitForm';
import { PropertyDetail } from '@/components/PropertyDetail';
import { BuilderDetail } from '@/components/BuilderDetail';
import { StatusManager } from '@/components/StatusManager';

type Tab = 'dashboard' | 'sites' | 'builders' | 'tasks';
type ModalState =
  | { kind: 'none' }
  | { kind: 'property-form'; existing: any; defaultBuilderId?: string | null }
  | { kind: 'builder-form'; existing: any; returnToPropertyForm?: boolean }
  | { kind: 'property-detail'; id: string }
  | { kind: 'builder-detail'; id: string }
  | { kind: 'touch'; propertyId: string }
  | { kind: 'visit'; propertyId: string }
  | { kind: 'status-manager' };

export default function HomePage() {
  const { properties, builders, touches, siteVisits, statuses, loading, error, refresh } =
    useAppData();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [modal, setModal] = useState<ModalState>({ kind: 'none' });
  const [propSearch, setPropSearch] = useState('');
  const [builderSearch, setBuilderSearch] = useState('');

  const touchesByProp = useMemo(() => groupTouchesByProperty(touches), [touches]);
  const visitsByProp = useMemo(() => groupVisitsByProperty(siteVisits), [siteVisits]);
  const followups = useMemo(
    () => computeFollowups(properties, touchesByProp),
    [properties, touchesByProp]
  );

  const builderById = (id: string | null | undefined) =>
    id ? builders.find((b) => b.id === id) || null : null;

  const propertyById = (id: string) => properties.find((p) => p.id === id) || null;

  const closeModal = () => setModal({ kind: 'none' });

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">Loading…</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <div className="text-red-600 font-medium mb-2">Couldn't load data</div>
          <div className="text-sm text-gray-500 mb-4">{error}</div>
          <button
            onClick={refresh}
            className="px-4 py-2 bg-lima-navy text-white rounded-lg text-sm"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  // Stats for dashboard
  const activeCount = properties.filter(
    (p) => !['Closed', 'Dead'].includes(p.status)
  ).length;
  const inConvCount = properties.filter((p) =>
    ['In Conversation', 'In Pipeline'].includes(p.status)
  ).length;

  // Recent activity for dashboard
  const recentTouches = [...touches]
    .sort((a, b) => new Date(b.touch_date).getTime() - new Date(a.touch_date).getTime())
    .slice(0, 6);

  // Filtered lists
  const filteredProps = properties.filter((p) => {
    const q = propSearch.toLowerCase().trim();
    if (!q) return true;
    const b = builderById(p.builder_id);
    return (
      p.address.toLowerCase().includes(q) ||
      (p.town || '').toLowerCase().includes(q) ||
      (b?.name || '').toLowerCase().includes(q)
    );
  });

  const filteredBuilders = builders.filter((b) => {
    const q = builderSearch.toLowerCase().trim();
    if (!q) return true;
    return b.name.toLowerCase().includes(q) || (b.company || '').toLowerCase().includes(q);
  });

  return (
    <main className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-lima-navy text-white safe-top">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] tracking-widest text-lima-blue uppercase">Lima One</div>
            <div className="text-base font-medium">Site Tracker</div>
          </div>
          <button
            onClick={() =>
              setModal({ kind: 'property-form', existing: null, defaultBuilderId: null })
            }
            className="px-3 py-2 bg-lima-gold text-lima-navy rounded-lg text-sm font-medium"
          >
            + New
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex">
          {(
            [
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'sites', label: `Sites${properties.length ? ` · ${properties.length}` : ''}` },
              { id: 'builders', label: `Builders${builders.length ? ` · ${builders.length}` : ''}` },
              { id: 'tasks', label: `Tasks${followups.length ? ` · ${followups.length}` : ''}` },
            ] as { id: Tab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-3 text-xs font-medium border-b-2 transition ${
                tab === t.id
                  ? 'text-lima-navy border-lima-navy'
                  : 'text-gray-500 border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <>
            <div className="grid grid-cols-2 gap-2 mb-5">
              <Stat label="Active sites" value={activeCount} />
              <Stat label="Builders" value={builders.length} />
              <Stat label="In convo" value={inConvCount} />
              <Stat
                label="Tasks due"
                value={followups.length}
                accent={followups.length > 0}
              />
            </div>

            <SectionHeading>Recent activity</SectionHeading>
            {recentTouches.length === 0 ? (
              <EmptyState>No outreach yet. Add a site to start.</EmptyState>
            ) : (
              <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-100">
                {recentTouches.map((t) => {
                  const p = propertyById(t.property_id);
                  if (!p) return null;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setModal({ kind: 'property-detail', id: p.id })}
                      className="w-full text-left px-3 py-2.5 hover:bg-gray-50 transition flex gap-2"
                    >
                      <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs flex-shrink-0">
                        {CHANNEL_ICONS[t.channel] || '•'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-lima-navy truncate">
                          {p.address}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {t.channel} · {fmtDate(t.touch_date)}
                          {t.note ? ` · ${t.note}` : ''}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <SectionHeading className="mt-5">Pipeline</SectionHeading>
            <div className="bg-white border border-gray-100 rounded-xl">
              {statuses.map((s, i) => {
                const count = properties.filter((p) => p.status === s.name).length;
                return (
                  <div
                    key={s.id}
                    className={`flex justify-between items-center px-3 py-2.5 ${
                      i < statuses.length - 1 ? 'border-b border-gray-100' : ''
                    }`}
                  >
                    <Pill status={s.name} />
                    <span className="text-sm font-medium">{count}</span>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* SITES */}
        {tab === 'sites' && (
          <>
            <input
              className="w-full px-3 py-2.5 mb-3 text-base rounded-lg border border-gray-200 bg-white focus:outline-none focus:border-lima-navy"
              placeholder="Search address, town, builder…"
              value={propSearch}
              onChange={(e) => setPropSearch(e.target.value)}
            />
            {filteredProps.length === 0 ? (
              <EmptyState>
                {propSearch ? 'No matches.' : 'No sites yet.'}
                {!propSearch && (
                  <button
                    onClick={() =>
                      setModal({
                        kind: 'property-form',
                        existing: null,
                        defaultBuilderId: null,
                      })
                    }
                    className="block mx-auto mt-3 px-4 py-2 bg-lima-navy text-white rounded-lg text-sm"
                  >
                    Add your first site
                  </button>
                )}
              </EmptyState>
            ) : (
              <div className="space-y-2">
                {filteredProps.map((p) => {
                  const b = builderById(p.builder_id);
                  const lt = lastTouch(touchesByProp[p.id] || []);
                  const tc = (touchesByProp[p.id] || []).length;
                  const fu = p.next_followup ? daysUntil(p.next_followup) : null;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setModal({ kind: 'property-detail', id: p.id })}
                      className="w-full text-left bg-white border border-gray-100 rounded-xl p-3 hover:border-gray-300 transition"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm text-lima-navy truncate">
                            {p.address}
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            {p.town}
                            {p.town && b ? ' · ' : ''}
                            {b ? b.name : !p.builder_id ? 'No builder' : ''}
                          </div>
                        </div>
                        <Pill status={p.status} />
                      </div>
                      <div className="flex gap-3 mt-2 text-xs text-gray-500">
                        {lt ? (
                          <span>🕒 {fmtDate(lt.touch_date)}</span>
                        ) : (
                          <span className="text-gray-400">No touches</span>
                        )}
                        {tc > 0 && <span>{tc} touch{tc === 1 ? '' : 'es'}</span>}
                        {p.next_followup && (
                          <span style={{ color: fu !== null && fu < 0 ? '#dc2626' : '#C9A227' }}>
                            🔔 {fmtDate(p.next_followup)}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* BUILDERS */}
        {tab === 'builders' && (
          <>
            <div className="flex gap-2 mb-3">
              <input
                className="flex-1 px-3 py-2.5 text-base rounded-lg border border-gray-200 bg-white focus:outline-none focus:border-lima-navy"
                placeholder="Search builder name…"
                value={builderSearch}
                onChange={(e) => setBuilderSearch(e.target.value)}
              />
              <button
                onClick={() => setModal({ kind: 'builder-form', existing: null })}
                className="px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm"
              >
                + Add
              </button>
            </div>
            {filteredBuilders.length === 0 ? (
              <EmptyState>{builderSearch ? 'No matches.' : 'No builders yet.'}</EmptyState>
            ) : (
              <div className="space-y-2">
                {filteredBuilders.map((b) => {
                  const props = properties.filter((p) => p.builder_id === b.id);
                  const active = props.filter(
                    (p) => !['Closed', 'Dead'].includes(p.status)
                  ).length;
                  return (
                    <button
                      key={b.id}
                      onClick={() => setModal({ kind: 'builder-detail', id: b.id })}
                      className="w-full text-left bg-white border border-gray-100 rounded-xl p-3 hover:border-gray-300 transition"
                    >
                      <div className="font-medium text-sm text-lima-navy">{b.name}</div>
                      <div className="text-xs text-gray-500">
                        {b.company ? `${b.company} · ` : ''}
                        {props.length} site{props.length === 1 ? '' : 's'}
                        {active > 0 ? ` · ${active} active` : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* TASKS */}
        {tab === 'tasks' && (
          <>
            {followups.length === 0 ? (
              <EmptyState>✓ All caught up. No pending follow-ups.</EmptyState>
            ) : (
              <>
                {(['overdue', 'due'] as const).map((kind) => {
                  const items = followups.filter((f) => f.type === kind);
                  if (!items.length) return null;
                  const color = kind === 'overdue' ? '#dc2626' : '#C9A227';
                  const label = kind === 'overdue' ? 'Overdue' : 'Due';
                  return (
                    <div key={kind}>
                      <div
                        className="text-xs font-medium uppercase tracking-wide mb-2"
                        style={{ color }}
                      >
                        {label} · {items.length}
                      </div>
                      <div className="space-y-2 mb-4">
                        {items.map((f) => (
                          <FollowupCard
                            key={`${f.property.id}-${f.type}`}
                            item={f}
                            builder={builderById(f.property.builder_id)}
                            onClick={() =>
                              setModal({ kind: 'property-detail', id: f.property.id })
                            }
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
                {(() => {
                  const cold = followups.filter(
                    (f) => f.type === 'cold14' || f.type === 'cold30'
                  );
                  if (!cold.length) return null;
                  return (
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide mb-2 text-blue-700">
                        Cold leads · {cold.length}
                      </div>
                      <div className="space-y-2">
                        {cold.map((f) => (
                          <FollowupCard
                            key={`${f.property.id}-${f.type}`}
                            item={f}
                            builder={builderById(f.property.builder_id)}
                            onClick={() =>
                              setModal({ kind: 'property-detail', id: f.property.id })
                            }
                          />
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </>
            )}
          </>
        )}
      </div>

      {/* MODALS */}
      {modal.kind === 'property-form' && (
        <PropertyForm
          existing={modal.existing}
          builders={builders}
          statuses={statuses}
          defaultBuilderId={modal.defaultBuilderId}
          onClose={closeModal}
          onSaved={async (id) => {
            await refresh();
            setModal({ kind: 'property-detail', id });
          }}
          onAddBuilder={() =>
            setModal({ kind: 'builder-form', existing: null, returnToPropertyForm: true })
          }
        />
      )}

      {modal.kind === 'builder-form' && (
        <BuilderForm
          existing={modal.existing}
          onClose={closeModal}
          onSaved={async (id) => {
            await refresh();
            if (modal.kind === 'builder-form' && modal.returnToPropertyForm) {
              setModal({
                kind: 'property-form',
                existing: null,
                defaultBuilderId: id,
              });
            } else {
              setModal({ kind: 'builder-detail', id });
            }
          }}
        />
      )}

      {modal.kind === 'property-detail' &&
        (() => {
          const p = propertyById(modal.id);
          if (!p) return null;
          return (
            <PropertyDetail
              property={p}
              builder={builderById(p.builder_id)}
              touches={touchesByProp[p.id] || []}
              visits={visitsByProp[p.id] || []}
              onClose={closeModal}
              onEdit={() => setModal({ kind: 'property-form', existing: p })}
              onLogTouch={() => setModal({ kind: 'touch', propertyId: p.id })}
              onAddVisit={() => setModal({ kind: 'visit', propertyId: p.id })}
              onLinkBuilder={() => setModal({ kind: 'property-form', existing: p })}
              onViewBuilder={(id) => setModal({ kind: 'builder-detail', id })}
              onDelete={async () => {
                await refresh();
                closeModal();
              }}
            />
          );
        })()}

      {modal.kind === 'builder-detail' &&
        (() => {
          const b = builderById(modal.id);
          if (!b) return null;
          const linkedProps = properties.filter((p) => p.builder_id === b.id);
          return (
            <BuilderDetail
              builder={b}
              properties={linkedProps}
              onClose={closeModal}
              onEdit={() => setModal({ kind: 'builder-form', existing: b })}
              onAddSite={() =>
                setModal({
                  kind: 'property-form',
                  existing: null,
                  defaultBuilderId: b.id,
                })
              }
              onViewProperty={(id) => setModal({ kind: 'property-detail', id })}
              onDeleted={async () => {
                await refresh();
                closeModal();
              }}
            />
          );
        })()}

      {modal.kind === 'touch' &&
        (() => {
          const p = propertyById(modal.propertyId);
          if (!p) return null;
          return (
            <TouchForm
              property={p}
              statuses={statuses}
              onClose={closeModal}
              onSaved={async () => {
                await refresh();
                setModal({ kind: 'property-detail', id: p.id });
              }}
            />
          );
        })()}

      {modal.kind === 'visit' &&
        (() => {
          const p = propertyById(modal.propertyId);
          if (!p) return null;
          return (
            <SiteVisitForm
              property={p}
              onClose={closeModal}
              onSaved={async () => {
                await refresh();
                setModal({ kind: 'property-detail', id: p.id });
              }}
            />
          );
        })()}

      {modal.kind === 'status-manager' && (
        <StatusManager
          statuses={statuses}
          properties={properties}
          onClose={closeModal}
          onChanged={refresh}
        />
      )}

      {/* Floating action button on mobile */}
      <button
        onClick={() =>
          setModal({ kind: 'property-form', existing: null, defaultBuilderId: null })
        }
        className="fixed bottom-5 right-5 w-14 h-14 bg-lima-gold text-lima-navy rounded-full shadow-lg flex items-center justify-center text-3xl font-light hover:scale-105 active:scale-95 transition safe-bottom"
        aria-label="New site"
      >
        +
      </button>
    </main>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-3">
      <div className="text-[10px] uppercase tracking-wide text-gray-500 font-medium">
        {label}
      </div>
      <div
        className="text-2xl font-semibold mt-0.5"
        style={{ color: accent ? '#C9A227' : '#0B2545' }}
      >
        {value}
      </div>
    </div>
  );
}

function SectionHeading({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`text-xs uppercase tracking-wide text-gray-500 font-medium mb-2 ${className}`}
    >
      {children}
    </div>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl py-10 px-4 text-center text-sm text-gray-500">
      {children}
    </div>
  );
}

function FollowupCard({
  item,
  builder,
  onClick,
}: {
  item: ReturnType<typeof computeFollowups>[number];
  builder: any;
  onClick: () => void;
}) {
  const { property: p, type, days } = item;
  let label = '';
  let bg = '#FAEEDA';
  let border = '#C9A227';
  if (type === 'overdue') {
    label = `${Math.abs(days)}d overdue`;
    bg = '#FCEBEB';
    border = '#dc2626';
  } else if (type === 'due') {
    label = days === 0 ? 'Due today' : `Due in ${days}d`;
  } else if (type === 'cold14' || type === 'cold30') {
    label = `Cold · ${days}d`;
    bg = '#E6F1FB';
    border = '#5BA4D9';
  }
  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-xl p-3 transition hover:opacity-90"
      style={{ background: bg, borderLeft: `3px solid ${border}` }}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm text-lima-navy truncate">{p.address}</div>
          <div className="text-xs text-gray-600 truncate">
            {builder ? builder.name : 'No builder'} · {p.status}
          </div>
        </div>
        <div className="text-xs text-gray-700 whitespace-nowrap">{label}</div>
      </div>
    </button>
  );
}
