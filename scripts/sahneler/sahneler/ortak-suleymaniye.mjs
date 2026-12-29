// Süleymaniye'nin içi: '#suleymaniye-ic/*' parçalarının hazır dizilimi. Kıble −Z (gerçekte ~138°, güneydoğu), giriş +Z; sahnenin +X'i yapının güneybatı yanı.
// Gerçek pusula yönü → sahne yönü: az = gerçek − 138. Kubbe merkezi (0, 0), döşeme 0.
const S = (m, o = {}) => ({ m: `#suleymaniye-ic/${m}`, x: 0, y: 0, z: 0, r: 0, modul: false, lod: 'yakin', ...o });
export const KURSU = [-11.7, -14.1, 1.58], MAHFIL = [9.4, -11.4], HALKA_Y = 3.6;
export const suleymaniyeIc = () => [
  S('yan'), S('yan', { r: 180 }), S('ceyrek-a'), S('ceyrek-a', { r: 180 }), S('ceyrek-b'), S('ceyrek-b', { r: 180 }),
  ...[0, 90, 180, 270].flatMap((r, i) => [S('kubbe', { r }), S(`pandantif-${i + 1}`, { r })]), S('tepe'),
  S('yarim'), S('yarim', { r: 180 }), S('kible'), S('giris'),
  ...[[0, 0], [-29, 0], [0, 28.3], [-29, 28.3]].map(([x, z]) => S('doseme', { x, z })),
  S('minber', { x: 8.9, z: -20.9 }), S('mahfil', { x: MAHFIL[0], z: MAHFIL[1] }), S('hunkar', { x: -21.6, z: -21.6 }), S('kursu', { x: KURSU[0], z: KURSU[1] }),
  S('zincir', { y: HALKA_Y + 3.4, sy: 1.21 }), ...[-19, 19].map((z) => S('zincir-kisa', { z, y: HALKA_Y + 3.4, sy: 2.2 })), ...[1, -1].flatMap((s) => [-21, 0, 21].map((z) => S('zincir-kisa', { x: 21.9 * s, z, y: HALKA_Y + 3.4, sy: 1.02 }))),
];
