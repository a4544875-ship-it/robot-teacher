#!/usr/bin/env python3
"""把 assets/v47/hooks-source.js 放進 index.html 的英文遊戲閉包；adv.js 的部分由 sync-lion.py 處理。"""
from pathlib import Path
root=Path(__file__).resolve().parents[1];p=root/'index.html';s=p.read_text(encoding='utf-8')
a,b='/* MODELS_V47_START */','/* MODELS_V47_END */';block=a+'\n'+(root/'assets/v47/hooks-source.js').read_text(encoding='utf-8').strip()+'\n'+b
if a in s:i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+block+s[j:]
else:
    m='/* ENGLISH_V25_END */';assert s.count(m)==1;s=s.replace(m,m+'\n'+block)
p.write_text(s,encoding='utf-8');print('Model hooks synchronized.')
