"""Melez giysi: özgün modelin kumaşı kalır, eski baş ve eller kesilir, giysi ortak iskelete bağlanır.

Sıra (ad: isaret/<ad>.json; g- giysi, h- başlık, o- oturan kişi):
  node coz.mjs <kaynak ...>                        özgün GLB → INSAN_ARA/ham (depoya girmez)
  python melez.py kes|bagla|yayinla|hepsi <ad ...>  kesik/ → son/ (20-160 bin üçgen) → pişmiş 7 bin üçgen + doku/<ad>-*.png
  node lod.mjs [--dokusuz] <ad ...>                public/tarih/sahne/insan/{giysi,baslik,oturan,esya}/ ve doku/*.ktx2

İşaret dosyası: uzunluklar kaynak çatısında (boy 1,75 m, taban 0, ön +z, kişinin solu +x).
  zorunlu  kaynak, sinif (erkek|kadin|...), goz, cene, boyun [x,z], yaka [[z,y] ön, [z,y] arka], omuz [x,y,z], kol uzun|kisa, etekAlt (bunun altı bacak),
           bolge [{ad, no 0-3, ornek [[x,y] | [x,y,"arka"]], rol "ten"|"pelerin", ust, alt, dikme [[x,z,yarıçap]]}]  (no 1-3: boyanabilen kumaş bölgesi)
  kesim    dirsek_l/r, bilek_l/r (bulucu şaşırırsa), yen_l/r, yenT, yenSon, yenR, kolR, elIc, elR, elRenk (el kumaşa değiyor: kesimi renk yapar),
           govde (kol ekseninden bu uzaklığın ötesindeki gövde kumaşı yenin içi sayılmaz), icSil (kısa yende içe bakan kat artıkları), bilekIc (bol yenin içindeki bilek teni), ense, cizgi, kalsin/serbest/atBas/sil (elle kutu: [x0,y0,z0,x1,y1,z1]), delik (kapanacak çevrim boyu),
           kucak [[x0,x1,z0,z1,y0,y1] | [x0,x1,y0,y1,-z0,-z1,"arka"]] (eşya kalkınca açılan kucağa serilecek örtü; eski artıkları atBas siler)
  boya     lekeR, lekeEsik, leke [[x,y,z,r]] (ten lekesini kumaşla örter), burun [[x,y,z,r]] (çizmede görünen parmakları deriye çevirir), puruzAlt
  bağlama  etekPay (arkada sarkan etek ucu ayağa takılmasın), pelerinOn, kat (kolun giysiden ayrıldığı kat), yay, omuzYay, itPay, ustEnCok (pişmiş ağda tene giren kirişi dışarı alma sınırı, 0 kapatır), ikiKat (ince iki katlı levha ya da yen: itme iki yüzü birlikte taşır)
  yenCizgi [[x,y] alt, [x,y] üst]: sarkan geniş yeni gövdeden ayıran çizgi (dışı kola bağlanır)
  kolSabit eller ve tuttukları giyside kalır, kol gövdeyle gider (elYok: ortak el çizilmez); şimdilik g-papaz
  başlık   halka, halkaDerin, halkaAlt, uzat, ayna (yarısından öbür yarı), tenSil, elle [dx,dy,dz ölçek], sac, yuzAcik
  oturan   on (ön ölçek), olcek, oturma {eklem: [x,y,z]}, oturus, oturak, elSabit, esya [{ad, kutu, ornek, disi, ...}]
"""
import sys
import time

import boya
import kenar
from ag import *
from uydur import Beden, agirlik, ters, uydur, yay, yum, NO

DONUS = {'4-alim': 0}


def duz(k, z):
    (a, ya), (b, yb) = k
    return ya + (yb - ya) * (np.clip(z, min(a, b) - 0.02, max(a, b) + 0.02) - a) / (b - a)


def bilek_bul(P, A, sg):
    """Parmak ucundan geriye 16,5 cm'deki kesitin ortası: kol yenin içinde kaybolsa da bileği tutar."""
    Q = P * [sg, 1, 1]
    q = (Q[:, 0] > 0.26) & (Q[:, 1] > 0.7) & (Q[:, 1] < 1.25)
    uc = Q[q][np.argmax(Q[q, 0] * 0.6 - Q[q, 1] * 0.8)]
    d = np.array(A['omuz']) - uc
    W = uc
    for _ in range(4):
        y = d / np.linalg.norm(d)
        x = (Q - uc) @ y
        r = np.linalg.norm(Q - uc - x[:, None] * y, axis=1)
        k = (np.abs(x - A.get('elBoy', 0.165)) < 0.018) & (r < 0.075) & (Q[:, 0] > 0.15)
        W = (Q[k].max(0) + Q[k].min(0)) / 2
        d = W - uc
    return W * [sg, 1, 1], uc * [sg, 1, 1]


def eklemler(P, A):
    """Kaynak duruşundaki omuz, dirsek, bilek (sol, sağ)."""
    K = {}
    for y, sg in (('l', 1), ('r', -1)) if A.get('ayna') != 'l' else (('r', -1), ('l', 1)):
        S = np.array(A.get('omuz_' + y, A['omuz']), float) * [sg, 1, 1]
        if A.get('ayna') == y:  # pelerin eli örtüyorsa öbür elin aynası, kendi kesitine kaydırılarak
            W, uc = (K['l' if y == 'r' else 'r'][q] * [-1, 1, 1] for q in ('W', 'uc'))
        else:
            W, uc = bilek_bul(P, A, sg)
        if 'bilek_' + y in A:
            W = np.array(A['bilek_' + y], float)
        if A.get('ayna') == y:
            E = K['l' if y == 'r' else 'r']['E'] * [-1, 1, 1]
        else:  # kolun ortasındaki kesitlerden
            d = W - S
            E = S + d * 0.5
            for _ in range(5):
                t = (P - S) @ d / (d @ d)
                k = (np.abs(t - 0.5) < 0.04) & (np.linalg.norm(P - E - (t - 0.5)[:, None] * d, axis=1) < 0.085) & (P[:, 0] * sg > 0.17)
                if k.sum() < 8:
                    break
                E = E * 0.4 + 0.6 * (np.quantile(P[k], 0.04, axis=0) + np.quantile(P[k], 0.96, axis=0)) / 2
            E = S + d * 0.505 + (lambda v: v - v @ d * d / (d @ d))(E - S)
        K[y] = dict(S=S, W=W, E=np.array(A['dirsek_' + y], float) if 'dirsek_' + y in A else E, uc=uc)
    return K


def kutuda(c, L):
    k = np.zeros(len(c), bool)
    for b in L:
        k |= (c >= np.array(b[:3])).all(1) & (c <= np.array(b[3:])).all(1)
    return k


def kes_giysi(ad):
    A = isaretler(ad)
    P, N, U, T = kaynak(A['kaynak'], A.get('don', -90))
    P = P * A.get('on', 1.0)  # bağdaş kuran kaynak 1,75'e büyütülmüş gelir; işaretler gerçek metreyle yazılır
    im = doku(A['kaynak'], 'renk')
    esya = {}
    if 'oturma' in A:
        from oturan import esya_ayir

        P, N, U, T, esya = esya_ayir(ad, A, P, N, U, T)
        O_ = A['oturma']
        K = {y: dict(S=np.array(O_['omuz_' + y], float), E=np.array(O_['dirsek_' + y], float), W=np.array(O_['bilek_' + y], float), uc=None) for y in 'lr'}
        P, N, U, T = sadele(P, N, U, T[~kutuda(P[T].mean(1), A.get('at', []))])[:4]
    elif A.get('kolSabit'):  # eller ve tuttuğu eşya giyside kalır: kol kemikleri dinlenme yerinde
        B_ = Beden(A['sinif'])
        K = {y: {k: B_.J[NO[q + y]] * A['goz'] / B_.goz for k, q in (('S', 'upperarm_'), ('E', 'lowerarm_'), ('W', 'hand_'))} for y in 'lr'}
        P, N, U, T = sadele(P, N, U, T[~kutuda(P[T].mean(1), A.get('at', []))])[:4]
    else:
        K = eklemler(P, A)
    bx, bz = A['boyun']
    cene, yaka = A['cene'], A['yaka']
    alt = min(yaka[0][1], yaka[1][1])

    def yakin(P, T):
        c = P[T].mean(1)
        q = (np.hypot(c[:, 0] - bx, c[:, 2] - bz) < 0.2) & (c[:, 1] > alt - A.get('acik', 0.07)) & (c[:, 1] < cene + 0.05)
        for k in K.values():
            if A['kol'] == 'uzun':
                q |= np.linalg.norm(c - k['W'], axis=1) < 0.085
            else:
                t = np.einsum('ij,j->i', c - k['S'], birim(k['W'] - k['S'])) / np.linalg.norm(k['W'] - k['S'])
                q |= (np.abs(c[:, 0]) > 0.15) & (t > 0.05) & (t < 0.62) & (np.linalg.norm(c - k['S'] - t[:, None] * (k['W'] - k['S']), axis=1) < 0.16)
        return q

    P, N, U, T = bol(P, N, U, T, yakin(P, T), 0.0075)
    w = kaynakla(P)
    c = P[T].mean(1)
    L = lab(yuz_rengi(im, U, T))
    al = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
    f1, f2, e = komsuluk(T, w)
    kon = np.zeros((w.max() + 1, 3))
    kon[w] = P
    uz = np.linalg.norm(kon[e[:, 0]] - kon[e[:, 1]], axis=1)
    fark = np.linalg.norm((L[f1] - L[f2]) * [0.6, 1.2, 1.2], axis=1)
    agir = uz * (0.06 + np.exp(-((fark / 7) ** 2)))
    if A.get('kat'):  # kesim içbükey kıvrımı (sakalın, elin kumaşa değdiği yeri) izlesin
        from baslik import kat_agirligi

        agir = agir * (1 - A['kat']) + kat_agirligi(P, T, f1, f2, uz) * A['kat']

    yn = birim(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
    # --- kesin yerler
    r = np.hypot(c[:, 0] - bx, c[:, 2] - bz)
    yk = duz(yaka, c[:, 2] - bz)
    bas = ((np.abs(c[:, 0]) < 0.3) & (c[:, 1] > A.get('ust', cene + 0.012))) | ((r < 0.07) & (c[:, 1] > yk + 0.02) & (c[:, 1] > A.get('alt', 0)))
    serbest_bas = (r < A.get('boyunR', 0.17)) & (c[:, 1] > yk - A.get('acik', 0.07)) & ~bas
    el, serbest_el, kolda, kolYani, ic_ten = (np.zeros(len(T), bool) for _ in range(5))
    kol_oncul, yenler = np.zeros(len(T)), []
    for y, k in {}.items() if A.get('kolSabit') else K.items():
        sg = 1 if y == 'l' else -1
        dw = birim(k['W'] - k['E'])
        x = (c - k['W']) @ dw
        yan = np.linalg.norm(c - k['W'] - x[:, None] * dw, axis=1)
        dis = (c[:, 0] * sg > A.get('elIc', 0.2)) & (c[:, 1] > A.get('elAlt', 0.6))
        elde = dis & (x > -0.02) & (np.linalg.norm(c - k['W'], axis=1) < 0.26) & (yan < A.get('elR', 0.1))
        if A['kol'] == 'uzun':
            s = A.get('yen_' + y, A.get('yen', 0.0))
            el |= elde & (x > 0.055 + s)
            serbest_el |= dis & (x > -0.06 + s) & (x <= 0.055 + s) & (yan < 0.13)
            if 'bilekIc' in A:  # bol yenin içinde kalan bilek teni: dışa doğru bakınca üstünde bir kumaş katı daha vardır
                v = birim(c - k['W'] - x[:, None] * dw)
                m = np.where(dis & (x > -0.22) & (x < 0.055 + s) & (yan < 0.14))[0]
                ten_ = m[((yn[m] * v[m]).sum(1) > 0.2) & (L[m, 1] > A['bilekIc'])]
                ic_ten[ten_] = kenar.ustunde(c[ten_], v[ten_], P[T[m]], yn[m], 0.004, 0.09)
        else:  # çıplak kol: eksene yakın ve tene benzeyen; kumaş kenarı kolu çepeçevre sarar
            d = k['W'] - k['S']
            ust = k['E'] - k['S']
            t = np.clip((c - k['S']) @ ust / (ust @ ust), 0, 1)
            yan = np.linalg.norm(c - k['S'] - t[:, None] * ust, axis=1)
            alt_ = k['W'] - k['E']
            u = np.clip((c - k['E']) @ alt_ / (alt_ @ alt_), 0, 1)
            yan2 = np.linalg.norm(c - k['E'] - u[:, None] * alt_, axis=1)
            dis = c[:, 0] * sg > 0.16
            kolR = A.get('kolR', 0.085)
            y_ = np.where(u > 0.001, yan2, yan)
            boyun_ = np.where(u > 0.001, 1 + u, t)  # omuzdan 0, dirsekte 1, bilekte 2
            el |= elde | (dis & (boyun_ > A.get('yenSon', 1.3)) & (y_ < A.get('yenR', 0.055)))
            serbest_el |= dis & (boyun_ > 0.12) & (y_ < kolR) & ~el
            # yenin iç yüzü (eksene bakan) de gider: kesim kıvrımın ucuna, yen ağzına oturur
            eks = np.where((u > 0.001)[:, None], k['E'] + u[:, None] * alt_, k['S'] + t[:, None] * ust)
            icb = (yn * birim(c - eks)).sum(1) < -0.1
            icte = dis & (boyun_ > A.get('yenT', 0.55) - 0.3)
            if 'icSil' in A:  # yenin içine bakan her yüz gider (kola ve gövdeye kaynamış kat artıkları)
                ic_ten |= dis & ((yn * birim(c - eks)).sum(1) < A.get('icYon', -0.15)) & (y_ < A['icSil']) & (boyun_ > 0.3) & (boyun_ < 1.4)
            kolda_ = [(icte, dis & (y_ < 0.13) & (boyun_ > 0.1) & (boyun_ < 1.6), y_, boyun_, birim(c - eks), (yn * birim(c - eks)).sum(1) > 0.35)]
            yenler += kolda_
            kolYani |= dis & (y_ < 0.17) & (boyun_ > 0.25) & (boyun_ < 2.2)
            kol_oncul += np.where(dis & icb & (boyun_ > A.get('yenT', 0.55) - 0.2), A.get('icYuz', 1.0), 0)
            kol_oncul += np.where(dis, np.clip((boyun_ - A.get('yenT', 0.55)) * 2.0, -0.6, 0.9) - np.clip((y_ - A.get('kolIc', 0.072)) / 0.02, 0, 1.2), 0)
        kolda |= elde & (x > 0.04) if A['kol'] == 'uzun' or not A.get('elRenk') else dis & (y_ < 0.05) & (boyun_ > 0.9) & (boyun_ < 2.05) & (L[:, 1] > 6)
    kesin = np.zeros(len(T), int)
    if A.get('elRenk'):  # el dizin, kumaşın ya da eşyanın üstünde durur: kesimi renk yapar
        serbest_el |= el
        kol_oncul[el] += 0.25
        el = np.zeros(len(T), bool)
    kesin[bas | el] = 1
    kesin[(serbest_bas | serbest_el) & ~(bas | el)] = -1
    kesin[ic_ten] = 1
    if 'ortu' in A:  # başörtüsü ayrı parça: kat çizgisinin üstü bütünüyle gider
        from baslik import dikis

        ust_ = dikis(P, T, dict(isaretler(A['ortu']), boyun=A['boyun'])) == 1
        # örtünün dibi 4-5 cm giyside kalır: başörtüsü bu yakanın içine girer, baş dönünce arada boşluk açılmaz
        d = cKDTree(c[~ust_ & (r < 0.25) & (r > 0.07)]).query(c)[0]
        kesin = np.where(r < 0.2, np.where(c[:, 1] > yk - 0.1, -1, kesin), kesin)
        kesin[ust_ & (d > A.get('dip', 0.05))] = 1
        kesin[ust_ & (d < A.get('dip', 0.05) - 0.014) & (r > 0.09)] = 0
        kesin[(r < 0.075) & (c[:, 1] > yk - 0.02)] = 1
        bas = kesin == 1
        bas &= r < 0.3
        serbest_bas = (kesin == -1) & (r < 0.2)
    # --- renk örnekleri: ten (boyun, el, yüz) ve kumaş (gövde, kol)
    yuz = (c[:, 1] > cene - 0.02) & (c[:, 1] < A['goz'] - 0.02) & (r < 0.13) & (c[:, 2] > bz + 0.03)
    ten = kolda | ((r < 0.07) & (c[:, 1] > yk + 0.02) & (c[:, 1] < cene + 0.02)) | (yuz & (L[:, 1] > 6) & (L[:, 0] > 35))
    if A['kol'] != 'uzun':
        ten |= el
    kumas = ~ten & (c[:, 1] > A.get('kumasAlt', 0.75)) & (c[:, 1] < alt - 0.03) & (kesin == 0) & (np.abs(c[:, 0]) < (0.17 if A['kol'] != 'uzun' else 0.5))
    for m, f in ((ten, 'tenOrnek'), (kumas, 'kumasOrnek')):
        for s_ in A.get(f, []):
            m |= boya.ornek_yuz(c, yn, s_)
    F = L
    if A['kol'] != 'uzun':  # koltuk altı gibi karanlıkta ten ile kumaşı açıklık değil, rengin açıklığa oranı ayırır
        F = np.c_[L * [0.5, 0.7, 0.8], L[:, 1] / (np.maximum(L[:, 0], 0) + 8) * 34]
    o = olasilik(F, F[ten], F[kumas]) + A.get('tenPay', 0.0)
    if kolYani.any():  # eksenden uzakta kalan ama ten renkli kol parçası da kesime açılır
        ek_ = (kesin == 0) & kolYani & (o > 0.1)
        kesin[ek_] = -1
        serbest_el |= ek_
        kol_oncul[ek_] = 0.35
    for icte, dis, y_, boyun_, v, disa in yenler:  # yenin içinde kalan her şey (kol artığı, iç kat) gider; astarı biz veriyoruz
        q = (np.arctan2(v[:, 0], v[:, 2]) / (2 * np.pi) * 20).astype(int) % 20 + 20 * np.clip(boyun_ * 10, 0, 15).astype(int)
        m = np.where(dis & disa & (o < -0.2))[0]
        R = np.zeros(20 * 16)
        for k in np.unique(q[m]):
            j = y_[m[q[m] == k]]
            if len(j) > 3:
                R[k] = np.quantile(j, 0.15)
        R = R.reshape(16, 20)
        for i in range(16):
            if (R[i] > 0).sum() > 6:
                R[i][R[i] == 0] = np.quantile(R[i][R[i] > 0], 0.25)
        son = np.where((R > 0).sum(1) > 6)[0]
        if len(son):  # yen ağzının ötesi de içtedir: son dolu sıra uzar
            R[son[-1] + 1 :] = R[son[-1]]
        sil_ = icte & (y_ < R.reshape(-1)[q] - A.get('icPay', 0.01))
        if 'govde' in A:  # kola yakın duran gövde ve kucak kumaşı yenin içi değildir
            gk = (y_ > A['govde']) & ((v[:, 0] * np.sign(c[:, 0]) < 0.25) | (boyun_ > 0.85)) & (o < 0.1)
            kesin[gk & (kesin != 1)] = 0
            sil_ &= ~gk
        kesin[sil_] = 1
    for b in A.get('sil', []):  # kola yapışık kalan, elle gösterilen parça (sıcak renkli yüzler)
        k = (c >= np.array(b[:3])).all(1) & (c <= np.array(b[3:])).all(1) & (L[:, 2] > A.get('silMavi', 0))
        kesin[k] = 1
    k = kutuda(c, A.get('serbest', []))  # sakalın gömleğe değdiği yer gibi: kararı renk ve kıvrım verir
    kesin[k & (kesin == 0)] = -1
    kesin[kutuda(c, A.get('atBas', []))] = 1
    for x0, y0, z0, x1, y1, z1, r0 in A.get('kalsin', []):  # boyna yapışık ince yaka: ten sanılmasın
        kesin[(c >= [x0, y0, z0]).all(1) & (c <= [x1, y1, z1]).all(1) & (r > r0)] = 0
    # Komşu yüzlerin ortak kararı: kumaştaki tek tük ten renkli lekeler ve tendeki gölgeler söner
    for _ in range(4):
        t_, n_ = o * al, al.copy()
        for a, b in ((f1, f2), (f2, f1)):
            h = np.exp(-((fark / 9) ** 2)) * al[b]
            np.add.at(t_, a, h * o[b])
            np.add.at(n_, a, h)
        o = t_ / n_
    o = np.clip(o, -1.5, 1.5) + np.where(serbest_bas, np.clip((c[:, 1] - yk) / 0.01, -6, 3) * np.where(c[:, 2] < bz - 0.01, A.get('ense', 0.3), A.get('cizgi', 0.12)), 0)
    o += np.where(serbest_el, kol_oncul, 0)
    et = kes(al, o * (9.0 if A['kol'] == 'uzun' else 13.0), kesin, f1, f2, agir * A.get('sertlik', 0.05))
    P2, N2, U2, T2, _, soy = es_cizgi(P, N, U, T, et.astype(float), 4)
    no, pa = parcalar(P2, T2)
    c2 = P2[T2].mean(1)
    yer = np.stack([np.bincount(no, c2[:, q]) for q in range(3)], 1) / np.bincount(no)[:, None]
    at = (pa < A.get('kucuk', 0.0025)) | ((yer[:, 1] > alt + 0.01) & (pa < 0.03))
    print(ad, 'üçgen', len(T), '→', len(T2), 'kopuk', [round(v * 1e4, 1) for v in np.sort(pa)[::-1][:8]], 'bilek', K['l']['W'].round(3), K['r']['W'].round(3), 'dirsek', K['l']['E'].round(3), K['r']['E'].round(3))
    P2, N2, U2, T2, _ = sadele(P2, N2, U2, T2[~at[no]])
    kesik = bas | el | (et > 0)
    kp = c[kesik]  # atılan yüzler: hangi çevrimin kesimden doğduğu buradan belli olur
    if A.get('elRenk') and A['kol'] == 'uzun':
        A['elDelik'] = [(k['W'], birim(k['W'] - k['E'])) for k in K.values()]
    A['_renk'] = (im, L[ten], L[kumas])
    P2, N2, U2, T2, uz = kenar_isi(ad, P2, N2, U2, T2, kp, A)
    for kutu in A.get('kucak', []):
        P2, N2, U2, T2 = ser(P2, N2, U2, T2, kutu, A)
        uz = np.concatenate([uz, np.full(len(P2) - len(uz), 9.0)])
    bol_ = bolge_isi(A, P2, U2, T2, im)
    for e_, (g, icte, dista) in esya.items():
        eA = dict(delik=next(x for x in A['esya'] if x['ad'] == e_).get('delik', 0.5), _renk=(im, L[ten], L[kumas]))
        eP, eN, eU, eT, _ = kenar_isi(e_, *g, dista, eA)
        eP, eN, eU, eT = sayfa(eP, eN, eU, eT, next(x for x in A['esya'] if x['ad'] == e_).get('sayfa', []), eA)
        np.savez(f'{ARA}/kesik/{e_}.npz', P=eP, N=eN, U=eU, T=eT, yama=yama_no(eA, eT))
    np.savez(f'{ARA}/kesik/{ad}.npz', P=P2, N=N2, U=U2, T=T2, uz=uz, yama=yama_no(A, T2), bolge=bol_, **{f'{k}_{y}': K[y][k] for y in 'lr' for k in 'SEW'}, ten=L[ten][::7], kumas=L[kumas][::7])
    return P2, N2, U2, T2


def sayfa(P, N, U, T, kutular, A, adim=0.007):
    """Eşyanın üst yüzünde elin yerinde kalan boşluk: çevredeki yüzeyin eğimini izleyen ince bir ağ, hemen altına serilir."""
    for x0, x1, z0, z1 in kutular:
        c = P[T].mean(1)
        n = birim(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
        dx, dz = np.maximum(np.maximum(x0 - c[:, 0], c[:, 0] - x1), 0), np.maximum(np.maximum(z0 - c[:, 2], c[:, 2] - z1), 0)
        k = (n[:, 1] > 0.75) & (np.hypot(dx, dz) < 0.035)
        k &= np.abs(c[:, 1] - np.median(c[k, 1])) < 0.02
        M = lambda X, Z: np.stack([np.ones_like(X), X, Z, X * X, X * Z], -1)
        xo, zo = (x0 + x1) / 2, (z0 + z1) / 2
        kat = np.linalg.lstsq(M(c[k, 0] - xo, c[k, 2] - zo), c[k, 1], rcond=None)[0]
        nx, nz = int((x1 - x0) / adim) + 2, int((z1 - z0) / adim) + 2
        X, Z = (v.ravel() for v in np.meshgrid(np.linspace(x0, x1, nx), np.linspace(z0, z1, nz)))
        Y = M(X - xo, Z - zo) @ kat - 0.0012
        i = (np.arange(nz - 1)[:, None] * nx + np.arange(nx - 1)).ravel()
        F = np.concatenate([np.stack([i, i + nx, i + 1], 1), np.stack([i + 1, i + nx, i + nx + 1], 1)]) + len(P)
        A.setdefault('_yama', []).append((len(T), len(T) + len(F)))
        P, T = np.concatenate([P, np.stack([X, Y, Z], 1)]), np.concatenate([T, F])
        N = np.concatenate([N, np.tile([0.0, 1, 0], (len(X), 1))])
        U = np.concatenate([U, np.tile(U[T[np.where(k)[0][0]]].mean(0), (len(X), 1))])
        print('  sayfa yaması', len(F), 'y', Y.min().round(3), Y.max().round(3))
    return P, N, U, T


def ser(P, N, U, T, kutu, A, adim=0.01):
    """Kucaktaki eşyanın altında kumaş hiç modellenmemiş: çevredeki kumaşın yükseltisini sürdüren bir örtü serilir."""
    from scipy.interpolate import RBFInterpolator

    if len(kutu) > 6:  # "arka": sırt, iskemle arkalığının örttüğü yer. Aynı iş, arka yukarı gelecek biçimde çevrilerek
        D = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)
        P, N, U, T = ser(P @ D.T, N @ D.T, U, T, kutu[:6], A, adim)
        return P @ D, N @ D, U, T
    x0, x1, z0, z1, y0, y1 = kutu
    c = P[T].mean(1)
    n = birim(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
    L = lab(yuz_rengi(A['_renk'][0], U, T))
    dx, dz = np.maximum(np.maximum(x0 - c[:, 0], c[:, 0] - x1), 0), np.maximum(np.maximum(z0 - c[:, 2], c[:, 2] - z1), 0)
    k = np.where((n[:, 1] > 0.45) & (np.hypot(dx, dz) < 0.035) & (c[:, 1] > y0) & (c[:, 1] < y1) & (olasilik(L, *A['_renk'][1:]) < -0.2))[0]
    yan = cKDTree(c[k][:, [0, 2]]).query(c[k][:, [0, 2]], k=min(24, len(k)), distance_upper_bound=0.02)[1]
    enUst = np.where(yan < len(k), np.append(c[k, 1], -9)[np.minimum(yan, len(k))], -9).max(1)
    k = k[c[k, 1] > enUst - 0.008]  # üst üste katlarda yalnız en üstteki
    o = k[:: max(1, len(k) // 700)]
    f = RBFInterpolator(c[o][:, [0, 2]], c[o, 1], smoothing=4e-3)
    orta = k[np.argmin(np.abs(L[k] - np.quantile(L[k], [0.97, 0.5, 0.5], axis=0).diagonal()).sum(1))]  # çevredeki kumaşın gölgesiz rengi
    Uo = U[T[orta]].mean(0)
    # örtünün içinde kalan eski kırıntılar (eşyanın alt yüzü) gider; kenarda 1,5 cm üst üste binme kalır
    ic = np.where((c[:, 0] > x0 + 0.015) & (c[:, 0] < x1 - 0.015) & (c[:, 2] > z0 + 0.015) & (c[:, 2] < z1 - 0.015))[0]
    yd = c[ic, 1] - f(c[ic][:, [0, 2]])
    kal = np.ones(len(T), bool)
    kal[ic[(yd > np.where(c[ic, 2] > z1 - 0.07, -0.006, -0.05)) & (yd < 0.08)]] = False  # önde örtüden aşağı inen etek kalır
    say = np.r_[0, np.cumsum(kal)]
    A['_yama'] = [(int(say[a]), int(say[b])) for a, b in A.get('_yama', [])]
    T = T[kal]
    nx, nz = int((x1 - x0) / adim) + 2, int((z1 - z0) / adim) + 2
    X, Z = (v.ravel() for v in np.meshgrid(np.linspace(x0 - 0.012, x1 + 0.012, nx), np.linspace(z0 - 0.012, z1 + 0.012, nz)))
    Y = np.clip(f(np.stack([X, Z], 1)), y0, y1) - 0.003
    i = (np.arange(nz - 1)[:, None] * nx + np.arange(nx - 1)).ravel()
    F = np.concatenate([np.stack([i, i + nx, i + 1], 1), np.stack([i + 1, i + nx, i + nx + 1], 1)]) + len(P)
    A.setdefault('_yama', []).append((len(T), len(T) + len(F)))
    print('  kucak örtüsü', len(F), 'y', Y.min().round(3), Y.max().round(3), 'renk', L[orta].round(0))
    V = np.stack([X, Y, Z], 1)
    N_ = bnormal(V, F - len(P))
    return np.concatenate([P, V]), np.concatenate([N, N_]), np.concatenate([U, np.tile(Uo, (len(X), 1))]), np.concatenate([T, F])


def yama_no(A, T):
    no = np.zeros(len(T), int)
    for i, (a, b) in enumerate(A.get('_yama', []), 1):
        no[a:b] = i
    return no


def kenar_isi(ad, P, N, U, T, kp, A):
    """Kesim çevrimlerini düzeltir, küçük delikleri kapatır; köşelerin kesim çizgisine uzaklığını döndürür."""

    def temiz(U, T):  # yama eski tenden doku almasın, çevresindeki kumaşın rengini tutsun
        if '_renk' not in A:
            return None
        L = lab(yuz_rengi(A['_renk'][0], U, T))
        return olasilik(L, *A['_renk'][1:]) < -0.3, L

    Ls, w = kenar.cevrimler(P, T)
    ag_ = cKDTree(kp)
    bizim, kapanan = [], 0
    for W, dw in A.get('elDelik', []):  # elin altındaki delik: çevrim yen ağzında ikiye ayrılır, kumaş tarafı yamanır
        for l, kapali in Ls:
            x = (P[l] - W) @ dw
            if not kapali or not ((x > 0.03).any() and np.linalg.norm(P[l] - W, axis=1).min() < 0.12 and np.linalg.norm(P[l] - W, axis=1).max() < 0.35):
                continue
            k = x > A.get('elEsik', 0.02)
            tam = k.all()
            if not k.all():
                # en uzun kesintisiz el tarafı
                b = np.where(k & ~np.roll(k, 1))[0]
                boy = [next(j for j in range(1, len(l) + 1) if not k[(q + j) % len(l)]) for q in b]
                q, n = b[int(np.argmax(boy))], max(boy)
                l = l[(q + np.arange(n)) % len(l)]
            if len(l) > 5:
                print('  yama', len(l), round(kenar.cevre(P, l), 2), P[l].mean(0).round(2))
                n0 = len(T)
                P, N, U, T = kenar.yama(P, N, U, T, l, not tam, temiz(U, T))
                A.setdefault('_yama', []).append((n0, len(T)))
    if A.get('elDelik'):
        Ls, w = kenar.cevrimler(P, T)
    for l, kapali in Ls:
        kesim = np.median(ag_.query(P[l])[0]) < 0.012
        u = kenar.cevre(P, l)
        if kapali and u < A.get('delik', 0.3 if A.get('kol') == 'kisa' else 0.1) and len(l) > 2:
            n0 = len(T)
            P, N, U, T = kenar.yama(P, N, U, T, l, False, temiz(U, T))
            A.setdefault('_yama', []).append((n0, len(T)))
            kapanan += 1
        elif kesim and len(l) > 7:
            bizim.append(l)
    w = kaynakla(P)
    P = kenar.duzelt(P, T, bizim, w, A.get('kenarYum', 10), A.get('kenarEnCok', 0.006))
    uz = cKDTree(np.concatenate([P[l] for l in bizim])).query(P)[0] if bizim else np.full(len(P), 9.0)
    print('  çevrim', [(len(l), round(kenar.cevre(P, l), 2), P[l].mean(0).round(2).tolist()) for l in bizim], 'kapanan', kapanan, 'diğer açık', sum(1 for l, _ in Ls) - len(bizim) - kapanan)
    return P, N, U, T, uz


def bolge_isi(A, P, U, T, im):
    return boya.bolgele(P, T, U, im, doku(A['kaynak'], 'mr'), A['bolge']) if 'bolge' in A else np.zeros(len(T), int)


def bagla(ad):
    """Kesik giysiyi sınıfın dinlenme duruşuna getirir, 32 kemik ağırlığıyla yazar."""
    A = isaretler(ad)
    z = np.load(f'{ARA}/kesik/{ad}.npz')
    B = Beden(A['sinif'])
    ol = A.get('olcek', B.goz / A['goz'])  # göz yüksekliği eşitlenir
    P, N, U, T = z['P'] * ol, z['N'], z['U'], z['T']
    K = {y: {k: z[f'{k}_{y}'] * ol for k in 'SEW'} for y in 'lr'}
    for k in K.values():  # omuz işareti eklemin dışından ölçülüyor; eklem 2 cm aşağıda ve içeride
        k['S'] = k['S'] + [0, 0 if A.get('kolSabit') else A.get('omuzDus', -0.02), 0]
    M, Q = uydur(B, P, K, np.array(A['boyun'], float) * ol, A)
    # üçgen bölgesi → köşe rolü: 1 pelerin, 2 şal, 3 bacak
    rol = np.array([{'pelerin': 1, 'sal': 2, 'bacak': 3}.get(b.get('rol'), 0) for b in A.get('bolge', [{}])])
    kr = np.zeros(len(P), int)
    kr[T.reshape(-1)] = np.repeat(rol[z['bolge']], 3)
    O = dict(A, etekAlt=A.get('etekAlt', 0.2) * ol, pelerinBolge=[1] if (rol == 1).any() else [], salBolge=[2], bacakBolge=[3])
    W, Pb = agirlik(B, P, N, T, M, Q, K, kr, O)
    if A.get('kolSabit'):  # bükülü kol gövdeyle gider
        kol = [NO[k + y] for k in ('clavicle_', 'upperarm_', 'lowerarm_', 'hand_') for y in 'lr']
        W[:, NO['spine_03']] += W[:, kol].sum(1)
        W[:, kol] = 0
        W = yay(kaynakla(P, 5000), T, W, 12)
        np.put_along_axis(W, np.argsort(-W, 1)[:, 4:], 0, 1)
        W /= W.sum(1, keepdims=True)
    Pr, Nr = ters(P, W, M, B.J, Q, N)
    bitir(ad, A, B, z, P, Pr, Nr, U, T, W, ol)


def deri(B, kol):
    """Gösterilecek ten: baş, boyun (yakanın altına kadar), eller, kısa kolda kollar. Köşe maskesi."""
    W, P, J = B.W, B.P, B.J
    k = W[:, [NO['head'], NO['neck_01'], NO['hand_l'], NO['hand_r']]].sum(1) > 0.35
    nk, olc = J[NO['neck_01']], B.goz / 1.609  # baş parçasının boyun altı önlüğü (bas/ag.py ile aynı sınır, bir parmak payla)
    k |= (P[:, 1] > nk[1] - 0.11 * olc) & (np.hypot(P[:, 0], P[:, 2] - nk[2]) < 0.135 * olc)
    k |= (P[:, 1] > nk[1] - 0.185 * olc) & (np.abs(P[:, 0]) < 0.1 * olc) & (P[:, 2] > nk[2])
    for y in 'lr' if kol != 'sabit' else '':
        k |= np.linalg.norm(P - J[NO['hand_' + y]], axis=1) < 0.09
        if kol != 'uzun':
            k |= W[:, [NO['upperarm_' + y], NO['lowerarm_' + y]]].sum(1) > 0.5
    return k


def bnormal(P, T):
    n = np.zeros_like(P)
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for j in range(3):
        np.add.at(n, T[:, j], f)
    return birim(n)


def it(P, T, W_, Bp, Bn, pay, tur=10, erim=0.045):
    """Ten kumaşı delmesin: bedene `pay`dan yakın ya da içinde kalan köşeler dışarı itilir, itme çevresine yumuşayarak yayılır."""
    ag_ = cKDTree(Bp)
    for q in range(tur):
        d, i = ag_.query(P, k=8)
        g = 1 / (d + 0.004) ** 2
        g /= g.sum(1, keepdims=True)
        n = birim(np.einsum('nk,nkj->nj', g, Bn[i]))
        s_ = ((P - np.einsum('nk,nkj->nj', g, Bp[i])) * n).sum(1)
        ek = np.where((d[:, 0] < erim) & (s_ < pay), pay - s_, 0)
        if ek.max() < 4e-4:
            break
        D = ek[:, None] * n
        P = P + (yay(W_, T, D, 6) * 1.3 if q < tur - 2 else D)
    return P


def ust_kalsin(P, T, w, Bp, Bn, pay=0.0015, erim=0.02, tur=8, en_cok=0.005):
    """İndirilmiş ağda büyük üçgenin kirişi tene girmesin: yüz içi örnek noktalar da bedenin dışında tutulur (w: aynı köşenin numarası).
    Yalnız dışa bakan kumaş, en çok `en_cok` kadar: astar itilirse dış kumaşı deler."""
    G = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [1 / 3] * 3, [0.66, 0.17, 0.17], [0.17, 0.66, 0.17], [0.17, 0.17, 0.66]])
    ag_, P, P0, M = cKDTree(Bp), P.copy(), P, w.max() + 1
    for _ in range(tur):
        fn = birim(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
        X = np.einsum('gk,tkj->tgj', G, P[T])
        d, i = ag_.query(X.reshape(-1, 3), k=6, distance_upper_bound=erim * 2)
        var = np.isfinite(d[:, 0]) & (d[:, 0] < erim)
        i = np.where(np.isfinite(d), i, 0)
        g = np.where(np.isfinite(d), 1 / (d + 0.003) ** 2, 0)
        g /= np.maximum(g.sum(1, keepdims=True), 1e-9)
        n = birim(np.einsum('nk,nkj->nj', g, Bn[i]))
        s_ = ((X.reshape(-1, 3) - np.einsum('nk,nkj->nj', g, Bp[i])) * n).sum(1)
        var &= (n * np.repeat(fn, len(G), 0)).sum(1) > 0.3
        ek = np.where(var & (s_ < pay) & (s_ > -2 * en_cok), pay - s_, 0).reshape(len(T), -1)
        if ek.max() < 3e-4:
            break
        # köşenin payı: o köşeye komşu örneklerin en büyüğü
        en, yon = np.zeros(M), np.zeros((M, 3))
        for k in range(3):
            a = ek * (G[:, k] > 0.1)
            j = a.argmax(1)
            b, y = a[np.arange(len(T)), j], n.reshape(len(T), -1, 3)[np.arange(len(T)), j]
            o = np.argsort(b)
            v = w[T[o, k]]
            buyuk = b[o] > en[v]
            en[v[buyuk]], yon[v[buyuk]] = b[o][buyuk], y[o][buyuk]
        D = P + (yon * en[:, None])[w] - P0
        b = np.linalg.norm(D, axis=1, keepdims=True)
        P = P0 + D * np.minimum(1, en_cok / np.maximum(b, 1e-9))
    return P


def birlikte(P0, P, r=0.014):
    """İnce levhanın iki yüzü: içteki yüz itilince dıştaki de onunla gider, yoksa iç yüz dışarı çıkar."""
    d = P - P0
    b = np.linalg.norm(d, axis=1)
    k = np.where(b > 3e-4)[0]
    if not len(k):
        return P
    uz, j = cKDTree(P0[k]).query(P0, k=min(40, len(k)), distance_upper_bound=r)
    bb = np.append(b[k], 0)[j]
    dd = np.concatenate([d[k], np.zeros((1, 3))])[j[np.arange(len(P)), bb.argmax(1)]]
    dd = np.where((b > bb.max(1))[:, None], d, dd)
    ag_ = cKDTree(P0)
    for _ in range(2):
        uz, j = ag_.query(P0, k=24, distance_upper_bound=r)
        g = np.where(np.isfinite(uz), np.exp(-((uz / (r * 0.6)) ** 2)), 0)
        dd = np.einsum('nk,nkj->nj', g / g.sum(1, keepdims=True), np.concatenate([dd, np.zeros((1, 3))])[j])
    return P0 + dd


def bitir(ad, A, B, z, Pk, P, N, U, T, W, ol):
    """Dinlenme duruşunda: ten payı, astar halkası, doku onarımı, maske ve bölge dokuları."""
    w = kaynakla(P, 5000)
    dr = deri(B, 'sabit' if A.get('kolSabit') else A['kol'])
    Bn = bnormal(B.P, B.T)
    P0, P = P, it(P, T, w, B.P[dr], Bn[dr], A.get('itPay', 0.006), erim=A.get('erim', 0.045))
    if A.get('ikiKat'):
        P = birlikte(P0, P)
    at = boya.Atlas(A['kaynak'], Pk / ol, N, U, T)
    rolTen = np.array([b.get('rol') == 'ten' for b in A.get('bolge', [{}])])
    koru = rolTen[z['bolge']]
    n = at.ortle(z['ten'], z['kumas'], z['uz'], A.get('lekeR', 0.03), A.get('lekeEsik', 0.0), koru)
    for x, y, zz, r in A.get('leke', []):  # elle gösterilen ten lekesi: çevresindeki temiz kumaşla örtülür
        n += at.ortle(z['ten'], z['kumas'], np.linalg.norm(Pk / ol - [x, y, zz], axis=1), r, A.get('lekeEsik2', -0.1), koru)
    print('  örtülen piksel', n, 'çizme burnu', [at.burun(*q) for q in A.get('burun', [])])
    bol_ = z['bolge']
    if 'yama' in z.files and z['yama'].any():
        uy = ~koru & (olasilik(lab(yuz_rengi(at.renk, U, T)), z['ten'], z['kumas']) < 0)
        U = boya.yama_boya(at, Pk / ol, U, T, z['yama'], uy)
    temiz = olasilik(lab(yuz_rengi(at.renk, U, T)), z['ten'], z['kumas']) < A.get('astarEsik', 0.0)  # astar rengi ten artığından alınmaz
    Ls, w20 = kenar.cevrimler(Pk, T)
    ekP, ekN, ekU, ekT, ekW, ekB, ekO = [P], [N], [U], [T], [W], [bol_], []
    ao = boya.ortulme(Pk / ol, N, T)
    ekO = [ao]
    ekK = []
    say = len(P)
    c = P[T].mean(1)
    for l, kapali in Ls:
        u = kenar.cevre(P, l)
        if A.get('halka') is False or not kapali or u < 0.12 or z['uz'][l].mean() > 0.004:
            continue
        m = P[l].mean(0)
        J = B.J
        uzakl = {'yaka': np.linalg.norm(m - (J[NO['neck_01']] + [0, -0.03, 0]))}
        for y in 'lr':
            S, E, H = (J[NO[k + y]] for k in ('upperarm_', 'lowerarm_', 'hand_'))
            for q, r in (('on', (E, H)), ('ust', (S, E))):
                t = np.clip((m - r[0]) @ (r[1] - r[0]) / ((r[1] - r[0]) @ (r[1] - r[0])), 0, 1)
                uzakl[q + y] = np.linalg.norm(m - r[0] - t * (r[1] - r[0]))
        tur = min(uzakl, key=uzakl.get)
        if A.get('tur') == 'baslik':
            eksen, a0, a1, he = np.array(A.get('halkaEksen', [0, 1, 0]), float), J[NO['head']], J[NO['head']] + [0, 0.1, 0.0], None
            if 'halkaEksen' in A:
                a0 = J[NO['head']] + [0, 0.05, 0]
                a1 = a0 + eksen
        elif tur == 'yaka':
            a0, a1 = J[NO['neck_01']], J[NO['head']]
            eksen = birim(np.array([0, -1, 0.0]))
            he = dr & (np.abs(B.P[:, 0]) < 0.13) & (B.P[:, 1] > J[NO['neck_01'], 1] - 0.13)
        else:
            r = ('lowerarm_', 'hand_') if tur[:-1] == 'on' else ('upperarm_', 'lowerarm_')
            a0, a1 = J[NO[r[0] + tur[-1]]], J[NO[r[1] + tur[-1]]]
            eksen = birim(a0 - a1)
            he = B.W[:, [NO[k + tur[-1]] for k in ('upperarm_', 'lowerarm_', 'hand_')]].sum(1) > 0.5
        derin = A.get('halkaDerin', 1.0)
        kolW = W[l][:, [7, 8, 9, 11, 12, 13]].sum(1)
        if tur[:2] in ('on', 'us') and (np.ptp(np.quantile(kolW, [0.1, 0.9])) > 0.5 or kolW.mean() < 0.5 or (tur[:2] == 'on' and A['kol'] != 'uzun' and A.get('yenT', 0.55) < 0.8)):
            he, derin = None, 0.3  # yen ile gövde arasında kalan açıklık: kola yapışmaz, kısa bir dönüşle biter
        yo = birim(a1 - a0)
        if 'halkaAlt' in A:  # örtünün alt kenarı şalın içine doğru uzar
            q = yum(Pk[l, 1] / ol, A['halkaAlt'], A['halkaAlt'] + 0.04)[:, None]
            eksen = birim(eksen * q + np.array([0, -1, 0]) * (1 - q))
        mer = lambda X: a0 + ((X - a0) @ yo)[:, None] * yo
        V, Vn, F, sira, t = kenar.halka(P, N, T, l, w20, eksen, mer, None if he is None else (B.P[he], Bn[he]), derin=derin, izle=A.get('tur') != 'baslik')
        if he is not None and A.get('tur') != 'baslik':  # dar yende ten payı astarı kumaşın dışına itmesin
            yv = np.where((np.linalg.norm(P - m, axis=1) < u * 0.25 + 0.09) & (((P - mer(P)) * N).sum(1) > 0))[0]
            if len(yv) > 20:
                agv, ic_ = cKDTree(P[yv]), np.repeat([0, 0.0015, 0.0025, 0.0025, 0.0025], len(l))
                for _ in range(3):
                    j = yv[agv.query(V)[1]]
                    V -= N[j] * np.maximum(((V - P[j]) * N[j]).sum(1) + ic_, 0)[:, None] * (ic_ > 0)[:, None]
        if 'halkaAlt' in A:  # örtünün alt kenarı ense ve omuz tenini izleyerek şalın içine iner
            sr, k = kenar.HALKA / kenar.HALKA[-1], len(l)
            th = np.where((np.abs(B.P[:, 0]) < 0.2) & (B.P[:, 1] > J[NO['neck_01'], 1] - 0.16) & (B.P[:, 1] < J[NO['head'], 1]))[0]
            agt = cKDTree(B.P[th])
            for r in range(1, 5):
                ham = P[l] + np.array([0, -1, 0]) * sr[r] * A.get('uzat', 0.085)
                i_ = th[agt.query(ham)[1]]
                X = ham * (1 - sr[r] * 0.9) + (B.P[i_] + Bn[i_] * 0.011) * sr[r] * 0.9
                V[r * k:(r + 1) * k] = V[r * k:(r + 1) * k] * q + kenar.halka_yum(X, 4 + 4 * r) * (1 - q)
            V = np.concatenate([V[:k], it(V, F, np.arange(len(V)), B.P[th], Bn[th], 0.0035)[k:]])
            if 'giysi' in A:  # etek şalın altında kalır: şalın dışına taşan köşe içeri alınır
                g_ = np.load(f"{ARA}/son/{A['giysi']}.npz")
                u_ = np.where(((g_['P'] - a0) * g_['N'] * [1, 0, 1]).sum(1) > 0.01)[0]
                gP, gN = g_['P'][u_], g_['N'][u_]
                aS = cKDTree(gP)
                for _ in range(3):
                    d_, i_ = aS.query(V[k:], distance_upper_bound=0.03)
                    o_ = np.isfinite(d_)
                    i_ = i_[o_]
                    X = V[k:].copy()
                    X[o_] -= gN[i_] * np.maximum(((X[o_] - gP[i_]) * gN[i_]).sum(1) + 0.0035, 0)[:, None]
                    V = np.concatenate([V[:k], X])
            for r in range(1, 5):  # etek ucu diş diş bitmez: her sıra kendi çevresinde yatışır
                V[r * k:(r + 1) * k] = V[r * k:(r + 1) * k] * q + kenar.halka_yum(V[r * k:(r + 1) * k], 25 * r) * (1 - q)
            nn = bnormal(V, F)
            nn[:k] = birim(N[l] + nn[:k] * 0.5)
            Vn = nn
        # astar rengi: kumaşın aynı derinlikteki yansıması
        k = len(l)
        nS = int(np.ceil(u / 0.11))  # atlasta büyük boşluk yok: şerit 11 cm'lik dilimlere bölünür
        h = 20
        s_ = np.concatenate([[0], np.cumsum(np.linalg.norm(P[np.roll(l, -1)] - P[l], axis=1))]) / u
        der = np.linspace(0, kenar.HALKA[-1], h)
        kp = Pk[l] / ol
        tk = kenar.ic_yon(Pk / ol, T, l, kaynakla(Pk / ol))
        yk = np.linalg.norm(c - m, axis=1) < 0.3
        ys = np.where(yk & ~koru & temiz)[0]
        if len(ys) < 50:
            ys = np.where(yk & ~koru)[0]
        cc = (Pk / ol)[T[ys]].mean(1)
        koyu = np.interp(der, kenar.HALKA, [0.95, 0.85, 0.6, 0.3, 0.1])
        mrd = np.maximum(np.median(at.mr[at.dolu], 0) * [1, 1, 0] + [0, 20, 0], [0, 205, 0])
        komsu = np.zeros(len(P), int)
        komsu[T.reshape(-1)] = np.repeat(bol_, 3)
        Wr = W[l][np.tile(np.arange(k), 5)]
        if he is not None:
            hi = np.where(he)[0]
            di = hi[cKDTree(B.P[hi]).query(V[4 * k:])[1]]
            Wr[4 * k:] = Wr[4 * k:] * 0.35 + B.W[di] * 0.65
            Wr[3 * k: 4 * k] = Wr[3 * k: 4 * k] * 0.75 + B.W[di] * 0.25
        sinir = np.unique(np.searchsorted(s_, np.linspace(0, 1, nS + 1)[1:-1]))
        sinir = [0, *sinir[(sinir > 0) & (sinir < k)], k]
        for p0, p1 in zip(sinir[:-1], sinir[1:]):
            en = int(max(12, (s_[p1] - s_[p0]) * u * 560))
            ix = np.interp(np.linspace(s_[p0], s_[p1], en), s_, np.arange(k + 1))
            i0, fr = ix.astype(int), (ix % 1)[:, None]
            ara = lambda X: X[i0 % k] * (1 - fr) + X[(i0 + 1) % k] * fr
            nok = ara(kp)[None] + ara(tk)[None] * (0.006 + np.minimum(der, 0.03))[:, None, None]
            fi = ys[cKDTree(cc).query(nok.reshape(-1, 3))[1]]
            ren = boya.ornekle(at.renk, U[T[fi]].mean(1)).reshape(h, en, 3)
            ren = boya.nd.gaussian_filter(ren, (1, 1.5, 0), mode='nearest')
            if 'halkaAlt' in A:  # görünen etek gölge rengini değil kumaşın kendi rengini taşır
                ort_ = boya.ornekle(at.renk, U[T[ys]].mean(1))
                ren = ren * 0.35 + np.median(ort_[ort_.sum(1) > np.median(ort_.sum(1))], 0) * 0.65
            acik = 1 - q[np.arange(p0, p1)].mean() if 'halkaAlt' in A else 0.0
            ser = at.serit(ren, koyu * (1 - acik) + np.interp(der, kenar.HALKA, [1, 1, 0.97, 0.85, 0.6]) * acik, mrd)
            if ser is None:
                print('  ! atlasta yer yok')
                ser = (0, 0, 1, 1)
            x0, y0, sw, sh = ser
            # dilim sınırında köşe iki kez: şeridin UV'si kendi başına durur
            kap = np.arange(p0, p1 + 1)
            e_ = len(kap)
            G = (np.arange(5)[:, None] * k + kap % k).reshape(-1)
            uk = (s_[kap] - s_[p0]) / (s_[p1] - s_[p0])
            uv = np.stack([x0 + 0.5 + np.tile(uk, 5) * (sw - 1), y0 + 0.5 + np.repeat(kenar.HALKA / kenar.HALKA[-1], e_) * (sh - 1)], 1) / at.S
            i = np.arange(e_ - 1)
            FF = []
            for r in range(4):
                a, b_ = r * e_ + i, r * e_ + i + 1
                FF += [np.stack([b_, a, a + e_], 1), np.stack([b_, a + e_, b_ + e_], 1)]
            ekK.append(np.where(np.repeat(np.arange(5), e_)[:, None] == 0, kp[kap % k][np.tile(np.arange(e_), 5)], V[G] + 50)); ekP.append(V[G]); ekN.append(Vn[G]); ekU.append(uv); ekT.append(np.concatenate(FF) + say); ekW.append(Wr[G])
            ekB.append(np.full(len(FF) * len(i), np.bincount(komsu[l]).argmax()))
            ekO.append(np.repeat(np.array([0.9, 0.8, 0.5, 0.25, 0.1]) * (1 - acik) + np.array([1, 1, 0.9, 0.7, 0.4]) * acik, e_))
            say += len(G)
        print('  astar', tur, k, round(u, 2), m.round(2))
    P, N, U, T, W, bol_, ao = (np.concatenate(v) for v in (ekP, ekN, ekU, ekT, ekW, ekB, ekO))
    os.makedirs(f'{ARA}/son', exist_ok=True)
    os.makedirs(f'{ARA}/doku', exist_ok=True)
    bilgi = doku_yaz(ad, A, at, P, U, T, bol_, ao)
    np.savez(f'{ARA}/son/{ad}.npz', P=P, N=N, U=U, T=T, W=W, ao=ao, ten=rolTen[bol_], bolge=bol_, w=kaynakla(np.concatenate([Pk / ol, *ekK]), 20000))
    json.dump(bilgi, open(f'{ARA}/son/{ad}.json', 'w'), ensure_ascii=False)


def doku_yaz(ad, A, at, P, U, T, bol_, ao):
    """Ayrıntılı atlas (.ayr.png; yayın boyunu pisir.py çıkarır) ve bölgelerin ortalama renkleri."""
    S = at.S
    no, bar = tara(U, T, S)
    k = no >= 0
    i = boya.nd.distance_transform_edt(~k, return_distances=False, return_indices=True)
    at.dolu |= k
    at.doldur()
    B = A.get('bolge', [])
    sira = np.array([b.get('no', 0) for b in B] or [0])
    f = np.zeros((S, S), int)
    f[k] = sira[bol_[no[k]]]
    f = f[i[0], i[1]]
    R = np.stack([(f == q).astype(float) * 255 for q in (1, 2, 3)], -1)
    o = np.ones((S, S))
    o[k] = np.einsum('nk,nk->n', bar[k], ao[T[no[k]]])
    o = boya.nd.gaussian_filter(o[i[0], i[1]], 2)
    boya.kaydet(at.renk, f'{ARA}/doku/{ad}-renk.ayr.png')
    boya.kaydet(at.normal, f'{ARA}/doku/{ad}-normal.ayr.png')
    # kaynağın görünmeyen iç yüzlerinde pürüz ve metal rastgele: kapalı yerde kumaş mat kalır
    ka = np.clip((0.62 - o) / 0.25, 0, 1)
    pr, me = at.mr[..., 1].astype(float), at.mr[..., 2].astype(float)
    pr = np.maximum(pr, ka * 225)
    pr = np.where(me < 90, np.maximum(pr, A.get('puruzAlt', 120)), pr)
    me = me * (1 - ka)
    boya.kaydet(np.stack([pr, me, o * 255], -1), f'{ARA}/doku/{ad}-maske.ayr.png')
    boya.kaydet(boya.kucult(boya.nd.uniform_filter(R, (3, 3, 1)), 2), f'{ARA}/doku/{ad}-bolge.ayr.png')
    al = np.zeros((S, S), bool)
    al[k] = True
    ort = {}
    for q in (1, 2, 3):
        m = al & (f == q) & (o > 0.55)  # iç yüzlerin karanlığı ortalamayı düşürmesin
        if m.sum() > 200:
            ort[str(q)] = boya.onalti(boya.dogrusal(at.renk[m][::5]).mean(0))
    tenR = np.array([b.get('rol') == 'ten' for b in B] or [False])
    m = np.zeros((S, S), bool)
    m[k] = tenR[bol_[no[k]]]
    d = {'renk0': ort, 'bolge': {str(b['no']): b['ad'] for b in B if b.get('no')}}
    if m.any():
        d['ten0'] = boya.onalti(boya.dogrusal(at.renk[m][::5]).mean(0))
    print('  ', d)
    return d


def yayinla(ad, sahip=None):
    """son/<ad>.npz → pişirme → lod.mjs'in okuduğu ham diziler ve yayın json'u."""
    A, z = isaretler(sahip or ad), np.load(f'{ARA}/son/{ad}.npz')
    if sahip and sahip != ad:
        A = dict(A, tur='esya')
    B = Beden(A['sinif'])
    P, N, U, T, W = (z[k] for k in 'PNUTW')
    Q = P.astype(float).copy()
    J = B.J
    if A.get('tur', 'giysi') in ('giysi', 'oturan'):  # yaka ve yenler ince kalır
        for k, r, s_ in ((NO['neck_01'], 0.16, 0.7), (NO['hand_l'], 0.11, 0.8), (NO['hand_r'], 0.11, 0.8)):
            c = z['eklem'][k] if 'eklem' in z.files else J[k]
            Q += (P - c) * (s_ * np.exp(-((np.linalg.norm(P - c, axis=1) / r) ** 2)))[:, None]
    from pisir import pisir

    tur = A.get('tur', 'giysi')
    b = pisir(ad, tur, z, Q, A.get('hedef'))
    P, N, U, T, W, Q = (b[k] for k in 'PNUTWQ')
    if tur in ('giysi', 'baslik') and A.get('ustEnCok', 1):
        dr, Bn = deri(B, 'sabit' if A.get('kolSabit') else A['kol']), bnormal(B.P, B.T)
        for kat, (a0, a1) in zip((1, 2.5, 3), b['duzey'].values()):  # uzak düzeyin üçgeni büyük, kirişi derin
            f = T[a0:a1]
            v0, v1 = f.min(), f.max() + 1
            X = ust_kalsin(P[v0:v1], f - v0, b['vm'][v0:v1], B.P[dr], Bn[dr], pay=0.0015 * kat, erim=0.02 * kat, en_cok=A.get('ustEnCok', 0.005) * kat)
            print('  ten üstü', int((np.abs(X - P[v0:v1]).max(1) > 1e-5).sum()), round(float(np.abs(X - P[v0:v1]).max()) * 1000, 1), 'mm')
            P[v0:v1] = X
    i = np.argsort(-W, 1)[:, :4]
    v = np.take_along_axis(W, i, 1)
    v = np.round(v / v.sum(1, keepdims=True) * 255).astype(int)
    v[:, 0] += 255 - v.sum(1)
    i = np.where(v > 0, i, 0)
    g = np.zeros((len(P), 4), np.uint8)
    g[:, 0] = b['ten']
    K = f'{ARA}/son/{ad}'
    for u, a, t in (('p', P, np.float32), ('n', N, np.float32), ('u', U, np.float32), ('t', T, np.uint32), ('w', v, np.uint8), ('b', i, np.uint8), ('g', g, np.uint8), ('q', Q, np.float32)):
        np.asarray(a).astype(t).tofile(f'{K}.{u}')
    d = json.load(open(f'{K}.json'))
    d.update(tur=A.get('tur', 'giysi'), sinif=A['sinif'], kaynak=A['kaynak'], duzey=b['duzey'])
    if d['tur'] == 'giysi':
        ol = A.get('olcek', B.goz / A['goz'])
        d.update(kol=A.get('gorunenKol', A['kol']), etekAlt=round(A.get('etekAlt', 0.2) * ol, 3), etek=round(float(np.clip((J[NO['thigh_l'], 1] - A.get('etekAlt', 0.2) * ol) / J[NO['thigh_l'], 1], 0, 1)), 2), pelerin=bool(A.get('pelerin', False)), yaka=A.get('yakaTur', 'kapali'), baslikYasak=False)
    if A.get('elYok'):
        d['elYok'] = True
    json.dump(d, open(f'{K}.json', 'w'), ensure_ascii=False)


if __name__ == '__main__':
    os.makedirs(f'{ARA}/kesik', exist_ok=True)
    for ad in sys.argv[2:]:
        t = time.time()
        import baslik

        import oturan

        kes_, bag_ = (baslik.kes_baslik, baslik.bagla_baslik) if ad.startswith('h-') else (kes_giysi, oturan.bagla_oturan if ad.startswith('o-') else bagla)
        if sys.argv[1] in ('kes', 'hepsi'):
            kes_(ad)
        if sys.argv[1] in ('bagla', 'hepsi'):
            bag_(ad)
        if sys.argv[1] in ('yayinla', 'hepsi'):
            for e in [ad, *[x['ad'] for x in isaretler(ad).get('esya', [])]]:
                yayinla(e, ad)
        print(ad, round(time.time() - t, 1), 'sn')
