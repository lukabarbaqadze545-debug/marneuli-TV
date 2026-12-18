'use client';

import { Shell, useCopy } from '@/components/ui';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const tx = useCopy();
  return <Shell path=""><section className="wrap standard-page">
    <h1 className="page-status">{tx('Something went wrong.')}</h1>
    <button className="button" onClick={reset}>{tx('Try again')}</button>
  </section></Shell>;
}
