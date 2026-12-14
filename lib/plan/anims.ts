// Rafa yerleştirme animasyonları (K-32): adlar ve açıklamalar. Çizim `components/plan/assignAnim.ts`'de
// (three.js yalnız 3D açılınca yüklensin diye bu dosya ayrı).
export const ASSIGN_ANIMS = [
  { key: 'isaret', label: 'Kırmızı işaret', desc: 'Önce geniş açıdan kitabın gideceği göz kırmızı yanar; kamera yavaşça oraya yaklaşır, kitap yerine girer.' },
  { key: 'suzulus', label: 'Süzülüş', desc: 'Kamera rafa yaklaşır; kitap havada dönerek gözüne süzülür ve yerine oturur.' },
  { key: 'kandil', label: 'Kandil ışığı', desc: 'Oda kararır, göze yukarıdan bir ışık düşer; kitap ışığın içinden inip rafa girer.' },
  { key: 'iz', label: 'Altın iz', desc: 'Kapıdan rafa yerde altın bir yol çizilir; ışık topu yolu izler, kitap rafta belirir.' },
  { key: 'nabiz', label: 'Nabız', desc: 'Göz parlar, halkalar yayılır; kitap yerinde canlanır, raf kodu yükselir.' },
  { key: 'el', label: 'Elden rafa', desc: 'Kitap önce elindeymiş gibi yakında, kapağı sana dönük; sonra rafa götürülüp itilir, dolap hafifçe sallanır.' },
] as const;

export type AssignAnim = (typeof ASSIGN_ANIMS)[number]['key'];
