'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase, Property, Builder, Touch, SiteVisit, Status } from './supabase';

export function useAppData() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [builders, setBuilders] = useState<Builder[]>([]);
  const [touches, setTouches] = useState<Touch[]>([]);
  const [siteVisits, setSiteVisits] = useState<SiteVisit[]>([]);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      setError(null);
      const [propsRes, buildersRes, touchesRes, visitsRes, statusRes] = await Promise.all([
        supabase.from('properties').select('*').order('created_at', { ascending: false }),
        supabase.from('builders').select('*').order('name'),
        supabase.from('touches').select('*').order('touch_date', { ascending: false }),
        supabase.from('site_visits').select('*').order('visit_date', { ascending: false }),
        supabase.from('statuses').select('*').order('sort_order'),
      ]);
      if (propsRes.error) throw propsRes.error;
      if (buildersRes.error) throw buildersRes.error;
      if (touchesRes.error) throw touchesRes.error;
      if (visitsRes.error) throw visitsRes.error;
      if (statusRes.error) throw statusRes.error;
      setProperties(propsRes.data || []);
      setBuilders(buildersRes.data || []);
      setTouches(touchesRes.data || []);
      setSiteVisits(visitsRes.data || []);
      setStatuses(statusRes.data || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    properties,
    builders,
    touches,
    siteVisits,
    statuses,
    loading,
    error,
    refresh: fetchAll,
  };
}

// Group touches by property_id for fast lookup
export function groupTouchesByProperty(touches: Touch[]): Record<string, Touch[]> {
  const out: Record<string, Touch[]> = {};
  for (const t of touches) {
    if (!out[t.property_id]) out[t.property_id] = [];
    out[t.property_id].push(t);
  }
  return out;
}

export function groupVisitsByProperty(visits: SiteVisit[]): Record<string, SiteVisit[]> {
  const out: Record<string, SiteVisit[]> = {};
  for (const v of visits) {
    if (!out[v.property_id]) out[v.property_id] = [];
    out[v.property_id].push(v);
  }
  return out;
}
