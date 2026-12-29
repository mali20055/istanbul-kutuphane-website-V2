import type * as T from 'three';
import type { Rig, V3, Yap } from './tipler';
export const BONES: number;
export function gait(r: Rig, kos?: boolean): { walks: boolean; speed: number; cycle: number };
export const HAREKET: Record<Yap, { sn: number; n: number; bir?: boolean }>;
export function poz(r: Rig, yap: Yap, t: number, B: T.Matrix4[]): void;
export function pisir(r: Rig, yap: Yap, veri: Uint16Array, satir: number): Generator<void>;
export function yerinde(r: Rig, p: V3): T.Vector3;
