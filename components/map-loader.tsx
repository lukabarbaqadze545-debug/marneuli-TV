'use client';
import dynamic from 'next/dynamic';
import { useCopy } from './ui';
function MapLoading() {
  const tx = useCopy();
  return <div className="wrap empty">{tx('Loading the regional map…')}</div>;
}
export const MapPage = dynamic(() => import('./regional-map').then(mod => mod.RegionalMap), { ssr: false, loading: MapLoading });
export const StudioMap = dynamic(() => import('./regional-map').then(mod => mod.GeoMap), { ssr: false });
