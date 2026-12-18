import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/newsreader';
import '@fontsource/noto-sans-georgian/400.css';
import '@fontsource/noto-sans-georgian/700.css';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import './editorial.css';
import { DocumentLanguage } from '@/components/ui';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export const metadata: Metadata = {
  title: { default: 'Region 360 | News from Kvemo Kartli', template: '%s | Region 360' },
  description: 'An unofficial digital product concept for Region News, Georgia.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><DocumentLanguage/>{children}</body></html>;
}
