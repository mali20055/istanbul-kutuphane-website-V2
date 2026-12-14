import type { Metadata } from 'next';
import { PlanDemo } from '@/components/plan/PlanDemo';

export const metadata: Metadata = { title: 'Yerleştirme animasyonu: demo' };

export default function PlanDemoPage() {
  return <PlanDemo />;
}
