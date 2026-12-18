'use client';

import Link from 'next/link';
import { PageTitle, Shell, useCopy } from '@/components/ui';

export default function NotFound() {
  const tx = useCopy();
  return <Shell path="/not-found"><div className="wrap standard-page">
    <PageTitle eyebrow="404" title={tx('Page not found')} description={tx('The requested page is unavailable.')}/>
    <Link href="/" className="button">{tx('Back to news')}</Link>
  </div></Shell>;
}
