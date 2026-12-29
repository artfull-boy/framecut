"""Makes the small web fonts in assets/fonts from full TTF files.

    pip install fonttools brotli
    python tools/fonts.py folder-with-ttf-files

Keeps Latin and Arabic letters with all Arabic joining rules, and one weight per font. To add a font, add a line to FONTS
here and to FONTS in build.mjs, and add its licence to licenses/NOTICES.txt.
"""
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

LATIN = 'U+0020-007E,U+00A0-024F,U+2013,U+2014,U+2018-201E,U+2022,U+2026,U+20AC,U+00A3,U+00A5,U+20B9,U+2212,U+2032,U+2033'
ARABIC = 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFC,U+200C-200F'

# name: (weight and other axes for a variable font, has Arabic letters)
FONTS = {
    'Alexandria': ({'wght': 900}, True),
    'Changa': ({'wght': 800}, True),
    'Lalezar': (None, True),
    'Readex': ({'wght': 700, 'HEXP': 0}, True),
    'Cairo': ({'wght': 900, 'slnt': 0}, True),
    'Tajawal': (None, True),
    'Baloo': ({'wght': 800}, True),
    'Almarai': (None, True),
    'Rubik': ({'wght': 900}, True),
    'Marhey': ({'wght': 700}, True),
    'Kufi': ({'wght': 900}, True),
    'Naskh': ({'wght': 700}, True),
    'Playpen': ({'wght': 800}, True),
    'Wide': ({'wght': 900, 'wdth': 125}, False),
    'Montserrat': ({'wght': 900}, False),
    'Anton': (None, False),
    'Bangers': (None, False),
    'Poppins': (None, False),
    'Lilita': (None, False),
    'Marker': (None, False),
    'DMSerif': (None, False),
}
# This font's licence reserves its name for the unchanged font, so it is only packed, not cut down.
UNCHANGED = {'Lilita'}
# Spare drawings of the same letters that these fonts bring along. Without them the files are a third of the size.
SPARE = {'Naskh': {'aalt'}, 'Playpen': {'aalt', 'calt', 'rclt', 'ss01', 'ss02', 'ss03', 'ss04'}}


def main(source):
    target = Path(__file__).parent.parent / 'assets' / 'fonts'
    for name, (axes, arabic) in FONTS.items():
        path = Path(source) / f'{name}.ttf'
        if not path.exists():
            print(f'{name}: no {path.name} in the folder, left as it is')
            continue
        font = TTFont(path)
        if name not in UNCHANGED:
            if axes and 'fvar' in font:
                limits = {a.axisTag: a for a in font['fvar'].axes}
                pinned = {k: min(max(v, limits[k].minValue), limits[k].maxValue) for k, v in axes.items() if k in limits}
                font = instancer.instantiateVariableFont(font, pinned)
            options = subset.Options()
            tags = {r.FeatureTag for t in ('GSUB', 'GPOS') if t in font for r in font[t].table.FeatureList.FeatureRecord}
            options.layout_features = sorted(tags - SPARE[name]) if name in SPARE else ['*']
            options.hinting = False
            cutter = subset.Subsetter(options)
            cutter.populate(unicodes=subset.parse_unicodes(LATIN + (',' + ARABIC if arabic else '')))
            cutter.subset(font)
        font.flavor = 'woff2'
        font.save(target / f'{name}.woff2')
        print(f'{name}: {(target / f"{name}.woff2").stat().st_size // 1024} KB')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
