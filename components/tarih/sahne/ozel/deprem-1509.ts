// 11 Eylül 1509 sabahı: artçı sarsıntı. Düzen deprem-1766 ile ortak; burada kırık minareden ve caminin köşesinden taş düşer.
import type { SahneOrnek } from '../sahne';
import type { OzelSahne } from './index';
import { artci } from './deprem-1766';

export default (s: SahneOrnek): OzelSahne =>
  artci(s, {
    ilk: 8,
    tur: 28,
    siddet: 0.6,
    taslar: [
      [14.6, 11.6, -7.6, 14.0, 0.5, -3.0],
      [13.2, 5.6, -7.0, 12.6, 0.4, -3.6],
      [15.2, 11.0, -7.4, 16.2, 0.4, -2.6],
      [12.6, 7.2, -7.2, 11.6, 0.6, -2.4],
      [11.2, 11.4, -10, 10.4, 0.7, -3.2],
      [13.8, 10.6, -7.4, 13.0, 0.5, -1.4],
      [10.4, 12.4, -10, 9.4, 0.8, -4],
      [12.0, 6.4, -7.0, 13.4, 0.4, -4.4],
    ],
    kacan: [
      { ad: 'kazan', uzak: [13, -8], m: 3, is: 'vur' },
      { ad: 'kaldiran', uzak: [13, -8], m: 2.4, is: 'cek' },
      { ad: 'ayiklayan', uzak: [13, -8], m: 2.4, is: 'egil' },
      { ad: 'evkazan', uzak: [-22, -4], m: 2.4, is: 'egil' },
    ],
    comelen: [
      { ad: 'kadinlar', is: 'dur' },
      { ad: 'kadinlar2', is: 'is' },
      { ad: 'imam', is: 'dua' },
      { ad: 'seyreden', is: 'dur' },
      { ad: 'seyreden2', is: 'dur' },
      { ad: 'cadirci', is: 'cek' },
    ],
  });
