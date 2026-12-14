'use client';
// Planın kaydı (K-30): salon belgesinde `plan` alanı (JSON metni). Salonlar herkese okunur, yalnız sahip yazar;
// kural değişikliği gerekmez. Salon yoksa "Kütüphane" adıyla açılır.
import { getBackend } from '@/lib/backend';
import { SERVER_TIME } from '@/lib/backend/types';
import { hallsStore } from '@/lib/books/store';
import { serializePlan, type Plan } from './model';

export async function savePlan(hallId: string | null, plan: Plan): Promise<string> {
  const backend = await getBackend();
  const id = hallId ?? backend.newId('halls');
  const data: Record<string, unknown> = { plan: serializePlan(plan), updatedAt: SERVER_TIME };
  if (!hallId) Object.assign(data, { name: 'Kütüphane', floor: '', description: '', order: hallsStore.all().length });
  await backend.commit([{ kind: 'set', col: 'halls', id, data, merge: true }]);
  return id;
}
