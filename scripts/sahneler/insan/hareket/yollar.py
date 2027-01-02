"""Yollar. Kaynak kayıtlar depoda durmaz: HAREKET_KOK (ham/, npz/, mh/, kaynak-sayfa/) ve HAREKET_ARA (üretilen npz, levha)."""
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, B)
sys.dont_write_bytecode = True
KOK = os.environ.get('HAREKET_KOK', '/tmp/claude-0/s/969133187272/scratchpad/insan/hareket').rstrip('/') + '/'
ARA = os.environ.get('HAREKET_ARA', '/tmp/claude-0/s/969133187272/scratchpad/insan/uretim/hareket').rstrip('/') + '/'
CIK = ARA + 'klip/'
YAYIN = os.environ.get('HAREKET_YAYIN', os.path.abspath(B + '/../../../../public/tarih/sahne/insan')) + '/'
os.makedirs(CIK, exist_ok=True)
