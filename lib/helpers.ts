import { Property, Touch } from './supabase';

export const CHANNELS = ['Email', 'LinkedIn', 'Phone', 'Text', 'In-person', 'Drive-by'] as const;
export type Channel = typeof CHANNELS[number];

export const CHANNEL_ICONS: Record<string, string> = {
  Email: '✉️',
  LinkedIn: '💼',
  Phone: '📞',
  Text: '💬',
  'In-person': '📍',
  'Drive-by': '🚗',
};

export const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Discovered: { bg: '#E6F1FB', text: '#0C447C' },
  Researching: { bg: '#FAEEDA', text: '#633806' },
  'Outreach Started': { bg: '#EEEDFE', text: '#3C3489' },
  'In Conversation': { bg: '#E1F5EE', text: '#085041' },
  'In Pipeline': { bg: '#FAC775', text: '#412402' },
  Closed: { bg: '#C0DD97', text: '#27500A' },
  Dead: { bg: '#D3D1C7', text: '#444441' },
};

export function statusStyle(status: string) {
  return STATUS_COLORS[status] || { bg: '#E6F1FB', text: '#0C447C' };
}

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function fmtFullDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function daysSince(iso: string | null | undefined): number | null {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

export function daysUntil(iso: string | null | undefined): number | null {
  if (!iso) return null;
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}

export function lastTouch(touches: Touch[]): Touch | null {
  if (!touches.length) return null;
  return [...touches].sort((a, b) =>
    new Date(b.touch_date).getTime() - new Date(a.touch_date).getTime()
  )[0];
}

export type FollowupItem = {
  property: Property;
  type: 'overdue' | 'due' | 'cold14' | 'cold30';
  days: number;
};

export function computeFollowups(
  properties: Property[],
  touchesByProp: Record<string, Touch[]>
): FollowupItem[] {
  const out: FollowupItem[] = [];
  for (const p of properties) {
    if (p.status === 'Closed' || p.status === 'Dead') continue;
    if (p.next_followup) {
      const days = daysUntil(p.next_followup);
      if (days !== null) {
        out.push({ property: p, type: days < 0 ? 'overdue' : 'due', days });
      }
    }
    const lt = lastTouch(touchesByProp[p.id] || []);
    if (lt) {
      const ds = daysSince(lt.touch_date);
      if (ds !== null) {
        if (ds >= 30) out.push({ property: p, type: 'cold30', days: ds });
        else if (ds >= 14) out.push({ property: p, type: 'cold14', days: ds });
      }
    }
  }
  return out.sort((a, b) => a.days - b.days);
}
