"""Cut the generated image sheets into one WebP per cell, at two widths.

Usage: python3 scripts/cut-images.py <dir-with-sheet-pngs>
Writes public/img/<sheet>-<cell>-<width>.webp. An 8px inset keeps the
white gutters between cells out of every crop.
"""
import sys
from pathlib import Path
from PIL import Image

SHEETS = {
    'pre':     ('hf_20261111_212221_aa358f68-9766-4be1-a25b-4c2a7d766643', [(0, 673), (687, 1360)], [(0, 1015), (1029, 2048)]),
    'ringa':   ('hf_20261111_212220_9be89454-e5c2-400f-a0c3-ed24fc218fbe', [(0, 1014), (1034, 2048)], [(0, 1016), (1032, 2048)]),
    'ringb':   ('hf_20261111_212220_40759068-fc82-4598-8924-5f2e465e2e2e', [(0, 1016), (1032, 2048)], [(0, 1014), (1030, 2048)]),
    'studio':  ('hf_20261111_212220_cd01507d-7e12-4101-b742-bc86e8f02f6a', [(0, 676), (685, 1360)], [(0, 1019), (1029, 2048)]),
    'life':    ('hf_20261111_212221_aaa82e12-4ddb-46bd-9bd9-8e5189f0d06b', [(0, 672), (688, 1360)], [(0, 1016), (1032, 2048)]),
    'base':    ('hf_20261111_212221_5918bfdd-271e-420d-87ac-6646f8992931', [(0, 674), (687, 1361), (1374, 2048)], [(0, 673), (684, 1360)]),
    'styled':  ('hf_20261111_212221_99aed2e6-df64-4910-9867-29f8a8ae31c2', [(0, 677), (685, 1365), (1373, 2048)], [(0, 676), (684, 1360)]),
    'styled2': ('hf_20261111_212328_615deead-364f-4afb-82e6-ee7589e09dfb', [(0, 1017), (1031, 2048)], [(0, 1017), (1031, 2048)]),
    'prod':    ('hf_20261111_212131_dac765cc-9d5d-4b23-b99c-9c838e37b5dc', [(0, 2048)], [(0, 1360)]),
    'faces':   ('hf_20261111_212222_0554bb8d-aacd-4479-9b61-d1c200034665', [(0, 675), (687, 1361), (1373, 2048)], [(0, 674), (686, 1360)]),
}
WIDTHS = (480, 960)
IN = 8

src = Path(sys.argv[1])
out = Path(__file__).resolve().parent.parent / 'public' / 'img'
out.mkdir(parents=True, exist_ok=True)
total = 0
for key, (fname, xs, ys) in SHEETS.items():
    sheet = Image.open(src / f'{fname}.png').convert('RGB')
    n = 0
    for (y0, y1) in ys:
        for (x0, x1) in xs:
            cell = sheet.crop((x0 + IN, y0 + IN, x1 - IN, y1 - IN))
            for w in WIDTHS:
                im = cell if cell.width <= w else cell.resize((w, round(cell.height * w / cell.width)), Image.LANCZOS)
                p = out / f'{key}-{n}-{w}.webp'
                im.save(p, 'WEBP', quality=78, method=6)
                total += p.stat().st_size
            n += 1
print(f'wrote {len(list(out.glob("*.webp")))} files, {total / 1048576:.1f} MB')
