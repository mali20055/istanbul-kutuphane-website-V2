"""Klip başına bilgi: grup (yap adı), cinsiyet, gerginlik (0 sakin, 1 olağan, 2 gürültülü), kolSerbest, geçiş, eşya, el duruşu [sol, sağ].
Burada adı olmayan klip pakete girmez. `el` verilmezse gevşek."""
G = 'gevsek'
def k(grup, g=0, kol=1, cins=None, din=None, nota=None, el=(G, G), gecis=(), oturak=None):
    return dict(grup=grup, gerginlik=g, kolSerbest=kol, cinsiyet=cins, din=din, nota=nota, el=list(el), gecis=list(gecis), oturak=oturak)
TUT = ('kavra', 'kavra')
ACIK = ('acik', 'acik')
BILGI = {
    # ayakta duruş
    'dur-a': k('dur'), 'dur-b': k('dur'), 'dur-c': k('dur'), 'dur-f': k('dur'), 'dur-g': k('dur', kol=0),
    'dur-agirlik': k('dur'), 'dur-zincir-a': k('dur'), 'dur-zincir-b': k('dur', kol=0), 'dur-zincir-c': k('dur', kol=0), 'dur-zincir-d': k('dur', kol=0), 'dur-zincir-yasli': k('dur', kol=0),
    'dur-zincir-kadin-a': k('dur', kol=0, cins='k'), 'dur-zincir-kadin-b': k('dur', kol=0, cins='k'), 'dur-zincir-kadin-c': k('dur', cins='k'),
    'dinle-a': k('is', 0, 0, nota='dinleyen'), 'dinle-b': k('is', 0, 1, nota='dinleyen'), 'dinle-c': k('is', 0, 0, nota='dinleyen'), 'dinle-kadin': k('is', 0, 0, cins='k', nota='dinleyen'), 'dur-bak': k('dur'), 'dur-kadin-a': k('dur', cins='k'), 'dur-kadin-b': k('dur', cins='k'), 'dur-kadin-c': k('dur', cins='k'),
    'dur-yasli': k('dur'), 'dur-baston': k('dur', nota='baston', el=(G, 'kavra')), 'dur-el-arkada': k('dur', kol=0), 'dur-kol-kavusuk': k('dur', kol=0),
    'dur-el-belde': k('dur', kol=0), 'dur-gururlu': k('dur'), 'dur-gobekli': k('dur'), 'dur-kalkan': k('tut', nota='kalkan', el=TUT), 'dur-yukari-bak': k('dur'),
    'dur-uzgun': k('dur'), 'dur-asker': k('dur'), 'kol-kavustur': k('dur', kol=0), 'korkuluk-dayan': k('dur', kol=0), 'agla': k('dur', 1, 0),
    # konuşma, dinleme
    'konus-a': k('is', 2, 0, el=ACIK), 'konus-c': k('is', 2, 0, el=ACIK), 'konus-d': k('is', 0, 0, el=ACIK), 'konus-dinle': k('is', 1, 0),
    'sohbet-a': k('is', 0, 0, el=ACIK), 'sohbet-b': k('is', 0, 0, el=ACIK), 'sohbet-c': k('is', 0, 0, el=ACIK), 'sohbet-d': k('is', 0, 0, el=ACIK), 'sohbet-kadin': k('is', 0, 0, cins='k', el=ACIK),
    'konus-e': k('is', 2, 0, el=ACIK), 'konus-f': k('is', 2, 0, el=ACIK), 'tartis-a': k('is', 2, 0, el=ACIK), 'isaret-et': k('is', 1, 0, el=(G, 'isaret')), 'selam-egil': k('is', 1, 0),
    # yürüyüş, koşu
    **{a: k('yuru') for a in ('yuru-a', 'yuru-b', 'yuru-c', 'yuru-d', 'yuru-e', 'yuru-f', 'yuru-yasli', 'yuru-agirbasli', 'yuru-gururlu', 'yuru-gobekli', 'yuru-uzgun')},
    'yuru-kadin': k('yuru', cins='k'), 'yuru-kadin-b': k('yuru', cins='k'), 'yuru-el-arkada': k('yuru', kol=0), 'yuru-telasli': k('yuru', 1),
    'yuru-asker': k('yuru', 1, el=('yumruk', 'yumruk')), 'yuru-asker-b': k('yuru', 1, el=('yumruk', 'yumruk')), 'yuru-asker-c': k('yuru', 1, el=('yumruk', 'yumruk')),
    'yuru-baston': k('yuru', nota='baston', el=(G, 'kavra')), 'yuru-sancak': k('yuru', 1, 0, nota='sancak', el=(G, 'kavra')), 'yuru-kalkan': k('yuru', 1, 0, nota='kalkan', el=TUT),
    'yuru-egik': k('yuru', 1, 0, nota='sirt-yuk', el=TUT), 'yuru-kutu': k('yuru', 0, 0, nota='kutu', el=('kap', 'kap')), 'yuru-mizrak': k('yuru', 0, 0, nota='mizrak', el=(G, 'kavra')),
    'yuru-sancakli': k('yuru', 1, 0, nota='sancak', el=TUT), 'yuru-sirt-yuk': k('yuru', 1, 0, nota='sirt-yuk', el=TUT), 'yuru-omuz-yuk': k('yuru', 1, 0, nota='omuz-yuk', el=(G, 'kap')),
    'yuru-sedye': k('yuru', 1, 0, nota='sedye', el=TUT), 'yuru-at-cek': k('yuru', 0, 0, nota='dizgin', el=(G, 'kavra')), 'yuru-mum': k('yuru', 0, 0, din='hiristiyan', nota='mum', el=TUT),
    'kos-a': k('kos', 2, el=('yumruk', 'yumruk')), 'kos-b': k('kos', 2, el=('yumruk', 'yumruk')), 'kos-c': k('kos', 2, el=('yumruk', 'yumruk')),
    # iş
    'vur-a': k('vur', 1, 0, nota='cekic', el=TUT), 'ors-dov': k('vur', 1, 0, nota='cekic', el=TUT), 'balta': k('vur', 2, 0, nota='balta', el=TUT), 'keski-diz': k('vur', 1, 0, nota='keski', el=TUT),
    'testere': k('vur', 1, 0, nota='testere', el=TUT), 'kaz': k('egil', 1, 0, nota='kurek-toprak', el=TUT), 'supur': k('egil', 1, 0, nota='supurge', el=TUT), 'supur-b': k('egil', 1, 0, nota='supurge', el=TUT),
    'tirmik': k('egil', 1, 0, nota='tirmik', el=TUT), 'tohum-ek': k('egil', 1, 0), 'hasat': k('egil', 1, 0, nota='orak'), 'sandik-ac': k('egil', 1, 0), 'diz-onar': k('egil', 0, 0),
    'halat-cek': k('cek', 2, 0, nota='halat', el=TUT), 'halat-cek-b': k('cek', 2, 0, nota='halat', el=TUT), 'halat-sar': k('cek', 1, 0, nota='halat', el=TUT), 'agir-cek': k('cek', 2, 0, nota='halat', el=TUT), 'agir-it': k('cek', 2, 0, el=ACIK),
    'hamur': k('vur', 1, 0, el=ACIK), 'boya': k('vur', 1, 0, nota='firca', el=(G, 'kalem')), 'cam-usta': k('vur', 1, 0, nota='cam'), 'tezgah-doku': k('vur', 1, 0, nota='tezgah'),
    'agac-kabuk-kazi': k('vur', 1, 0), 'eleme': k('egil', 1, 0, nota='elek'), 'davul': k('is', 1, 0, nota='davul', el=TUT), 'kemence': k('is', 1, 0, nota='kemence', el=('kalem', 'kalem')), 'ic-ayakta': k('is', 0, 0, nota='bardak', el=(G, 'kap')),
    # tutma, taşıma
    'fener-tut': k('tut', nota='fener', kol=0, el=(G, 'kavra')), 'silah-tut': k('tut', 1, 0, nota='silah', el=TUT), 'mizrak-nobet': k('tut', 0, 0, nota='mizrak', el=(G, 'kavra')), 'sancak-tut': k('tut', 0, 0, nota='sancak', el=TUT),
    # kürek, araba, at
    'kurek': k('kurek', 1, 0, nota='kurek', el=TUT, oturak=.40), 'araba-sur': k('tut', 1, 0, nota='dizgin', el=TUT), 'at-yuru': k('tut', 0, 0, nota='dizgin', el=TUT), 'at-dortnal': k('tut', 2, 0, nota='dizgin', el=TUT),
    # dua
    **{a: k('dua', 0, 0, din='islam', el=('duz', 'duz')) for a in ('namaz-rekat', 'namaz-kiyam', 'namaz-ruku', 'namaz-secde', 'namaz-oturus', 'dua-el-ac')},
    'istavroz': k('dua', 0, 0, din='hiristiyan', el=(G, 'kalem')), 'orans': k('dua', 0, 0, din='hiristiyan', el=ACIK), 'diz-dua': k('dua', 0, 0, din='hiristiyan', el=('dua', 'dua')), 'diz-yalvar': k('dua', 1, 0, el=ACIK),
    # alkış, sevinç
    **{f'alkis-{i}': k('alkis', 1, 0, el=('duz', 'duz')) for i in (1, 2, 3, 4)}, **{f'sevin-{i}': k('alkis', 2, 0, el=ACIK if i != 3 else ('yumruk', 'yumruk')) for i in (1, 2, 3, 4)}, 'tezahurat': k('alkis', 2, 0, el=('yumruk', 'yumruk')),
    # savaş
    'kilic-a': k('dovus', 2, 0, nota='kilic', el=('yumruk', 'kavra')), 'kilic-b': k('dovus', 2, 0, nota='kilic', el=('yumruk', 'kavra')), 'kilic-c': k('dovus', 2, 0, nota='kilic', el=('yumruk', 'kavra')),
    'mizrak-sapla': k('dovus', 2, 0, nota='mizrak', el=TUT), 'ok-at': k('nisan', 1, 0, nota='yay', el=('kavra', 'kalem')), 'tufek-nisan': k('nisan', 1, 0, nota='tufek', el=('kap', 'isaret')),
    'dus-arka': k('dus', 2, 0), 'dus-vurul': k('dus', 2, 0),
    # oturuş
    'bagdas': k('bagdas', oturak=0), 'bagdas-sohbet-a': k('bagdas', 0, 0, el=ACIK, oturak=0), 'bagdas-sohbet-b': k('bagdas', 0, 0, el=ACIK, oturak=0), 'bagdas-dinle': k('bagdas', 0, 0, nota='dinleyen', oturak=0), 'bagdas-tespih': k('bagdas', 0, 0, nota='tespih', el=(G, 'kap'), oturak=0),
    'bagdas-kahve': k('bagdas', 0, 0, nota='fincan', el=(G, 'kap'), oturak=0), 'bagdas-yaz': k('bagdas', 0, 0, nota='kalem', el=('kap', 'kalem'), oturak=0),
    'bagdas-saz': k('bagdas', 0, 0, nota='saz', el=('kavra', 'kalem'), oturak=0), 'bagdas-davul': k('bagdas', 1, 0, nota='davul', el=ACIK, oturak=0),
    'otur-a': k('sandalye', oturak=.44), 'otur-duz': k('sandalye', oturak=.44), 'otur-ic': k('sandalye', 0, 0, nota='fincan', el=(G, 'kap'), oturak=.44), 'otur-oku': k('sandalye', 0, 0, nota='kitap', el=('kap', 'kap'), oturak=.44),
    'otur-yaz': k('sandalye', 0, 0, nota='kalem', el=(G, 'kalem'), oturak=.44), 'otur-sohbet-a': k('sandalye', 0, 0, el=ACIK, oturak=.44), 'otur-sohbet-b': k('sandalye', 0, 0, el=ACIK, oturak=.44), 'otur-dinle': k('sandalye', 0, 0, nota='dinleyen', oturak=.44), 'otur-tespih': k('sandalye', 0, 0, nota='tespih', el=(G, 'kap'), oturak=.44),
    'otur-yaslan': k('sandalye', oturak=.44), 'otur-dusun': k('sandalye', 0, 0, oturak=.44), 'yerde-yaslan': k('yer', oturak=0),
}
