import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Statistics, StatisticsFallback, StatisticsHead } from '@/components/stats/Statistics';

export const metadata: Metadata = { title: 'İstatistik' };

export default function IstatistikPage() {
  return (
    <>
      <StatisticsHead />
      <Suspense fallback={<StatisticsFallback />}>
        <Statistics />
      </Suspense>
    </>
  );
}
