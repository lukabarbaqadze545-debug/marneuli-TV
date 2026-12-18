'use client';
import dynamic from 'next/dynamic';
export const MapPage = dynamic(() => import('./regional-map').then(mod => mod.RegionalMap), { ssr: false, loading: () => <div className="wrap empty">Loading the regional map…</div> });
export const StudioMap = dynamic(() => import('./regional-map').then(mod => mod.GeoMap), { ssr: false });
