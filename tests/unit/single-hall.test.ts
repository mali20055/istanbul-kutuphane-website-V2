import { describe, expect, it } from 'vitest';
import { flatShelves, mainHall } from '@/lib/shelves/single';
import type { Hall, Shelf } from '@/lib/shelves/schema';

const hall = (id: string, order: number, plan = ''): Hall => ({ id, name: id, floor: '', description: '', color: null, order, updatedAt: null, plan });
const shelf = (id: string, hallId: string, order: number): Shelf => ({ id, code: id, hallId, label: '', note: '', order, updatedAt: null, pending: [] });

describe('tek salon (K-58)', () => {
  it('asıl salon: planı olan, yoksa ilk; hiç salon yoksa null', () => {
    expect(mainHall([])).toBeNull();
    expect(mainHall([hall('a', 0), hall('b', 1)])?.id).toBe('a');
    expect(mainHall([hall('a', 0), hall('b', 1, '{"v":1}')])?.id).toBe('b');
  });

  it('raflar tek listede: önce asıl salonunkiler, sonra ötekiler, en sonda salonsuzlar; grup içi sıra korunur', () => {
    const halls = [hall('eski', 0), hall('plan', 1, '{"v":1}')];
    const shelves = [shelf('E1', 'eski', 0), shelf('P1', 'plan', 0), shelf('X1', 'silinmis', 0), shelf('E2', 'eski', 1), shelf('P2', 'plan', 1)];
    expect(flatShelves(halls, shelves).map((s) => s.id)).toEqual(['P1', 'P2', 'E1', 'E2', 'X1']);
    expect(flatShelves([], shelves).map((s) => s.id)).toEqual(['E1', 'P1', 'X1', 'E2', 'P2']);
  });
});
