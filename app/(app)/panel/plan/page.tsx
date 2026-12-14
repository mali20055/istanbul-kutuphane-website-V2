import type { Metadata } from 'next';
import { PlanEditor } from '@/components/plan/PlanEditor';

export const metadata: Metadata = { title: 'Kütüphane planı' };

export default function PlanPage() {
  return <PlanEditor />;
}
