"""Makes an emoji set for Framecut from a folder of pictures.

    pip install pillow
    python tools/emoji.py folder-with-pictures assets/emoji         the set of the free edition
    python tools/emoji.py folder-with-pictures private/emoji/std    a set for your own copy (npm run build:mine)

The pictures are PNG or WebP files named by their code points, like 1f600.png or 1f1f2-1f1e6.png. Larger pictures of the
emoji you use the most can go to private/emoji/hd with --size=512. Only publish a set whose licence allows it.
"""
import json
import sys
from pathlib import Path

from PIL import Image


def main(source, target, size=160):
    target = Path(target)
    target.mkdir(parents=True, exist_ok=True)
    wanted = [entry[1] for entry in json.loads((Path(__file__).parent.parent / 'assets' / 'emolist.json').read_text())]
    done = 0
    for name in wanted:
        path = next((p for ext in ('png', 'webp') if (p := Path(source) / f'{name}.{ext}').exists()), None)
        if not path:
            continue
        image = Image.open(path).convert('RGBA')
        image.thumbnail((size, size), Image.LANCZOS)
        image.save(target / f'{name}.webp', quality=88, method=4, alpha_quality=95)
        done += 1
    print(f'{done} of {len(wanted)} emoji written to {target}')


if __name__ == '__main__':
    sizes = [int(a.split('=')[1]) for a in sys.argv[1:] if a.startswith('--size=')]
    paths = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(paths) != 2:
        sys.exit(__doc__)
    main(*paths, *sizes)
