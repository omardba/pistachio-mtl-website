#!/usr/bin/env python3
"""Regenerate the bilingual preview cards after replacing either menu PDF.
Install dependencies: python3 -m pip install pymupdf pillow
Run: python3 refresh_menu_previews.py
"""
from pathlib import Path
import fitz
from PIL import Image

root = Path(__file__).resolve().parent
for lang in ('fr','en'):
    with fitz.open(root / f'menu-{lang}.pdf') as doc:
        if not len(doc):
            raise ValueError(f'menu-{lang}.pdf is empty')
        for ix in range(2):
            page = doc[min(ix,len(doc)-1)]
            pix = page.get_pixmap(matrix=fitz.Matrix(.85,.85),alpha=False)
            Image.frombytes('RGB',(pix.width,pix.height),pix.samples).save(
                root / 'assets' / f'menu-{lang}-preview-{ix+1}.webp', quality=91)
