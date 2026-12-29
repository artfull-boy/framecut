#!/usr/bin/env python3
"""Makes sheet.webp and sheet.json in each emoji folder: small copies of the emoji that people put on thumbnails.
Copy a layout compares a thumbnail with them to recognise its emoji. Needs Pillow. Run: python3 tools/emoji_sheet.py"""
import json, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
SIZE, ACROSS = 24, 20
out = set('🕳️ 💣 🤖 👁️‍🗨️ 💌 🗨️ 🗯️ 💭 💬'.split())
emoji = json.load(open(os.path.join(ROOT, 'emolist.json'), encoding='utf8'))
# Faces and hearts, and a few others. Things that look like a dark window or a piece of wood are left out on purpose.
more = set('🔥 🎉 🏆 💰 💸 🚀 🎁 🍕 🍔 ⚽ 🌍 🌎 🌏 👑 👏 💪 🙏 🙌 👍 👎 👋 🎯 🥇 💎 👀 ✅ 🚨 🍿 🦁 🐶 🐱 🐍 🦈 ✈️ ⚠️ 🔴'.split())

for pack in ('apple', 'fluent'):
    folder = os.path.join(ROOT, 'emoji', pack)
    own = [(c, f) for c, f, group, _ in emoji
           if (c in more or group == 'Smileys & Emotion' and c not in out) and os.path.exists(f'{folder}/{f}.webp')]
    sheet = Image.new('RGBA', (SIZE * ACROSS, SIZE * -(-len(own) // ACROSS)))
    for i, (_, f) in enumerate(own):
        im = Image.open(f'{folder}/{f}.webp').convert('RGBA').resize((SIZE, SIZE), Image.LANCZOS)
        sheet.paste(im, (i % ACROSS * SIZE, i // ACROSS * SIZE))
    sheet.save(f'{folder}/sheet.webp', lossless=False, quality=88, method=6)
    json.dump([c for c, _ in own], open(f'{folder}/sheet.json', 'w', encoding='utf8'), ensure_ascii=False)
    print(pack, len(own), os.path.getsize(f'{folder}/sheet.webp') // 1024, 'KB')
