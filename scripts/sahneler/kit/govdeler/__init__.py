"""Dönemler arası ortak gövdeler. Kimlikte tire olduğu için: from govdeler import yukle; yukle('konstantin-sutunu').kur(m, hal='1453')"""
import importlib.util
from pathlib import Path

def yukle(kimlik):
    f = Path(__file__).with_name(f'{kimlik}.py'); s = importlib.util.spec_from_file_location(kimlik.replace('-', '_'), f); k = importlib.util.module_from_spec(s); s.loader.exec_module(k); return k
