// Backgrounds for thumbnails, drawn by code: sharp in every size, and nobody else owns a part of them.
// Used by the page with the backgrounds and by tools/site-pictures.mjs, which makes the pictures on that page.
const COLORS = {
    // dark, main, light, almost white
    red: ['#2b0206', '#d90d1e', '#ff5a2a', '#ffd23c'],
    orange: ['#3a1000', '#f25a00', '#ffa21a', '#fff0a0'],
    yellow: ['#6a3400', '#ffae00', '#ffe03a', '#fffbdc'],
    green: ['#03240f', '#0a9a3c', '#5fe03c', '#ecff92'],
    teal: ['#02242b', '#008f98', '#2be0c6', '#dcfff4'],
    blue: ['#030f38', '#0f49dd', '#27aeff', '#d8f6ff'],
    purple: ['#16043a', '#5f17d6', '#b254ff', '#ffd6ff'],
    pink: ['#34031f', '#dd0f72', '#ff66a8', '#ffe6cf'],
    black: ['#08090b', '#252932', '#6b7484', '#f4f6fa'],
  },
  RIVAL = {
    red: 'blue',
    orange: 'blue',
    yellow: 'purple',
    green: 'purple',
    teal: 'pink',
    blue: 'red',
    purple: 'orange',
    pink: 'teal',
    black: 'red',
  },
  STYLES = 'rays dots spotlight versus horizon speed stripes paper lights tubes chart space'.split(' ');

// spot: where the person stands, from 0 (left) to 1 (right). The light is always behind them.
// eslint-disable-next-line no-unused-vars
function backdrop(g, W, H, { style, color, seed = 1, spot = 0.5 }) {
  let s = (seed * 2654435761 + STYLES.indexOf(style) * 97) >>> 0;
  const rnd = (a = 1, b = 0) => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return b + (((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * (a - b);
    },
    tall = H > W,
    U = Math.hypot(W, H) / 2203, // 1 on a picture of 1920 × 1080
    R = Math.hypot(W, H) / 2,
    X = spot * W,
    Y = H * (tall ? 0.42 : 0.5),
    TAU = Math.PI * 2,
    pick = l => l[Math.floor(rnd() * l.length)],
    rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)),
    a = (c, o) => `rgba(${rgb(c)},${o})`,
    mix = (c, d, t) =>
      '#' +
      rgb(c)
        .map((v, i) =>
          Math.round(v + (rgb(d)[i] - v) * t)
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
    stops = (p, list) => (list.forEach(([at, c]) => p.addColorStop(at, c)), p),
    line = (x, y, x2, y2, list) => stops(g.createLinearGradient(x, y, x2, y2), list),
    round = (x, y, r, list) => stops(g.createRadialGradient(x, y, 0, x, y, r), list),
    all = c => ((g.fillStyle = c), g.fillRect(0, 0, W, H)),
    path = (points, c) => {
      g.beginPath();
      points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      if (c) ((g.fillStyle = c), g.fill());
    },
    disc = (x, y, r, c) => (g.beginPath(), g.arc(x, y, r, 0, TAU), (g.fillStyle = c), g.fill()),
    glow = (x, y, r, c, o = 1, mode = 'screen') => {
      g.save();
      g.globalCompositeOperation = mode;
      all(
        round(x, y, r, [
          [0, a(c, o)],
          [0.35, a(c, o * 0.5)],
          [0.7, a(c, o * 0.12)],
          [1, a(c, 0)],
        ]),
      );
      g.restore();
    },
    shade = (o, from = 0.45) =>
      all(
        round(W / 2, H / 2, R * 1.02, [
          [0, 'rgba(0,0,0,0)'],
          [from, 'rgba(0,0,0,0)'],
          [1, `rgba(0,0,0,${o})`],
        ]),
      ),
    // printed dots: size(x, y) says how large each one is, from 0 to 1
    print = (step, c, size) => {
      g.fillStyle = c;
      g.beginPath();
      for (let j = -1; j * step * 0.866 < H + step; j++)
        for (let i = -1; i * step < W + step; i++) {
          const x = (i + (j & 1) / 2) * step,
            y = j * step * 0.866,
            r = Math.min(1.12, size(x, y)) * step * 0.56;
          if (r > 0.7 * U) (g.moveTo(x + r, y), g.arc(x, y, r, 0, TAU));
        }
      g.fill();
    },
    [dark, main, light, pale] = COLORS[color],
    [dark2, main2, light2, pale2] = COLORS[RIVAL[color]],
    draw = {
      rays() {
        all(
          round(X, Y, R * 1.5, [
            [0, light],
            [0.45, main],
            [1, mix(main, dark, 0.75)],
          ]),
        );
        const n = 18,
          turn = rnd(TAU);
        for (let i = 0; i < n; i++) {
          const from = turn + (i / n) * TAU,
            wide = (TAU / n) * rnd(0.42, 0.6),
            far = R * 3;
          path(
            [
              [X, Y],
              [X + Math.cos(from) * far, Y + Math.sin(from) * far],
              [X + Math.cos(from + wide) * far, Y + Math.sin(from + wide) * far],
            ],
            round(X, Y, R * 1.6, [
              [0, a(pale, 0.75)],
              [0.4, a(light, 0.7)],
              [1, a(light, 0.28)],
            ]),
          );
        }
        print(30 * U, a(dark, 0.42), (x, y) => Math.max(0, (Math.hypot(x - X, y - Y) / R - 0.72) * 0.85));
        glow(X, Y, R * 0.75, pale, 0.85);
        shade(0.45, 0.6);
      },
      dots() {
        const flip = rnd() < 0.5;
        all(
          line(flip ? W : 0, 0, flip ? 0 : W, H, [
            [0, light],
            [0.55, main],
            [1, mix(main, dark, 0.55)],
          ]),
        );
        const at = (x, y) => ((flip ? W - x : x) / W + y / H) / 2;
        print(46 * U, a(dark, 0.5), (x, y) => (at(x, y) - 0.52) * 2.3);
        print(46 * U, a(pale, 0.85), (x, y) => (0.4 - at(x, y)) * 2.4);
        glow(X, Y, R * 0.8, light, 0.5);
      },
      spotlight() {
        all(
          line(0, 0, 0, H, [
            [0, mix(dark, '#000000', 0.45)],
            [0.7, dark],
            [1, mix(dark, main, 0.35)],
          ]),
        );
        glow(X, Y, R * 1.25, main, 1);
        glow(X, Y * 1.04, R * 0.62, light, 0.95);
        glow(X, Y * 1.06, R * 0.26, pale, 0.55);
        g.save();
        g.globalCompositeOperation = 'screen';
        for (const side of [-1, 1])
          for (const k of [0, 1]) {
            const x = X + side * R * (0.5 + k * 0.34),
              to = X + side * R * (0.05 + k * 0.32),
              w = R * (0.13 + k * 0.05);
            for (let i = 1; i <= 9; i++)
              path(
                [
                  [x - 5 * U, -20 * U],
                  [x + 5 * U, -20 * U],
                  [to + (w * i) / 7, H],
                  [to - (w * i) / 7, H],
                ],
                line(x, 0, to, H, [
                  [0, a(light, 0.1)],
                  [0.6, a(main, 0.05)],
                  [1, a(main, 0)],
                ]),
              );
          }
        for (let i = 0; i < 130; i++) disc(X + (rnd() + rnd() - 1) * R * 1.1, rnd(H), rnd(0.8, 3.4) * U, a(pale, rnd(0.08, 0.6)));
        g.restore();
        shade(0.6, 0.4);
      },
      versus() {
        const m = tall ? W / 2 : X * 0.5 + W * 0.25,
          lean = tall ? W * 0.1 : H * 0.17,
          half = (left, [d, c, l]) => {
            const x = left ? m * 0.45 : m + (W - m) * 0.55;
            g.save();
            path(
              left
                ? [
                    [0, 0],
                    [m + lean, 0],
                    [m - lean, H],
                    [0, H],
                  ]
                : [
                    [W, 0],
                    [m + lean, 0],
                    [m - lean, H],
                    [W, H],
                  ],
            );
            g.clip();
            all(
              round(x, Y, R * 1.15, [
                [0, l],
                [0.45, c],
                [1, d],
              ]),
            );
            for (let i = 0; i < 26; i++) {
              const y = rnd(-0.1, 1.1) * H,
                w = rnd(0.12, 0.5) * W,
                x0 = left ? rnd(-0.1, 0.4) * W : rnd(0.55, 1) * W;
              path(
                [
                  [x0, y],
                  [x0 + w, y - w * 0.36],
                  [x0 + w, y - w * 0.36 + rnd(2, 12) * U],
                  [x0, y + 2 * U],
                ],
                a(rnd() < 0.6 ? l : d, rnd(0.12, 0.45)),
              );
            }
            print(
              34 * U,
              a(d, 0.55),
              (px, py) => ((left ? m - px : px - m) / (left ? m : W - m)) * 0.9 - 0.25 + (py / H - 0.5) * 0.2,
            );
            g.restore();
          };
        half(true, [dark, main, light]);
        half(false, [dark2, main2, light2]);
        // the bolt between them
        const bolt = [],
          n = tall ? 9 : 7;
        for (let i = 0; i <= n; i++) {
          const t = i / n,
            x = m + lean - 2 * lean * t,
            y = -0.03 * H + t * 1.06 * H;
          bolt.push([x + (i % 2 ? 1 : -1) * rnd(26, 62) * U, y]);
        }
        const thick = i => (13 + 15 * Math.abs(Math.sin(i * 2.1))) * U,
          shape = [...bolt.map(([x, y], i) => [x - thick(i), y]), ...bolt.map(([x, y], i) => [x + thick(i), y]).reverse()];
        glow(m, H / 2, R * 0.55, '#ffffff', 0.4);
        g.save();
        g.shadowColor = '#fff';
        g.shadowBlur = 60 * U;
        path(shape, '#fff');
        g.shadowColor = pale;
        g.shadowBlur = 22 * U;
        path(shape, '#fff');
        g.restore();
        shade(0.5, 0.55);
      },
      horizon() {
        const h = H * (tall ? 0.62 : 0.66);
        all(
          line(0, 0, 0, h, [
            [0, dark],
            [0.5, mix(dark, main, 0.8)],
            [0.85, light],
            [1, mix(light, pale, 0.7)],
          ]),
        );
        for (let i = 0; i < 90; i++) disc(rnd(W), rnd(h * 0.6), rnd(0.8, 2.8) * U, `rgba(255,255,255,${rnd(0.2, 0.95)})`);
        const r = Math.min(W, H) * (tall ? 0.36 : 0.37),
          y = h - r * 0.62;
        glow(X, y, r * 2.6, light, 0.75);
        g.save();
        g.beginPath();
        for (let k = 0, top = y - r; top < y + r; k++) {
          const cut = Math.max(0, (top - y + r * 0.15) / r) * 26 * U,
            tallness = 40 * U;
          g.rect(X - r, top, 2 * r, tallness);
          top += tallness + cut;
        }
        g.clip();
        disc(
          X,
          y,
          r,
          line(0, y - r, 0, y + r, [
            [0, pale],
            [0.45, mix(pale, light, 0.7)],
            [1, main],
          ]),
        );
        g.restore();
        // mountains
        for (const [k, high, c] of [
          [0, 0.24, mix(dark, main, 0.4)],
          [1, 0.13, mix(dark, '#000000', 0.25)],
        ]) {
          const pts = [[0, h]];
          for (let x = 0; x < W + 70 * U; x += 70 * U) {
            const away = Math.min(1, Math.abs(x - X) / (W * 0.42));
            pts.push([x, h - H * high * (0.12 + 0.88 * away ** 1.4) * rnd(0.45, 1)]);
          }
          path(
            [...pts, [W * 1.2, h]],
            line(0, h - H * high, 0, h, [
              [0, c],
              [1, mix(c, '#000000', 0.45 * (1 - k))],
            ]),
          );
        }
        g.fillStyle = line(0, h, 0, H, [
          [0, mix(dark, main, 0.55)],
          [0.25, dark],
          [1, mix(dark, '#000000', 0.55)],
        ]);
        g.fillRect(0, h, W, H - h);
        g.save();
        g.beginPath();
        g.rect(0, h, W, H - h);
        g.clip();
        g.lineCap = 'round';
        for (const [w, o, blur] of [
          [7, 0.35, 26],
          [2.6, 1, 8],
        ]) {
          g.strokeStyle = a(light, o);
          g.shadowColor = light;
          g.shadowBlur = blur * U;
          g.lineWidth = w * U;
          g.beginPath();
          for (let i = -26; i <= 26; i++) (g.moveTo(X + i * 34 * U, h), g.lineTo(X + i * 360 * U, H + 60 * U));
          for (let i = 0; i < 12; i++) {
            const yy = h + (H - h) * (i / 11) ** 2.1;
            (g.moveTo(0, yy), g.lineTo(W, yy));
          }
          g.stroke();
        }
        g.restore();
        glow(X, h, R * 0.5, pale, 0.35);
        shade(0.45, 0.55);
      },
      speed() {
        all(
          round(X, Y, R * 1.35, [
            [0, mix(pale, '#ffffff', 0.35)],
            [0.3, light],
            [0.75, main],
            [1, mix(main, dark, 0.4)],
          ]),
        );
        for (const [n, c, near, w] of [
          [90, a(main, 0.75), 0.5, 0.03],
          [80, a('#ffffff', 0.85), 0.55, 0.012],
          [120, a(mix(dark, '#000000', 0.35), 0.92), 0.62, 0.022],
        ])
          for (let i = 0; i < n; i++) {
            const t = ((i + rnd()) / n) * TAU,
              from = R * near * rnd(0.85, 1.5),
              half = rnd(0.25, 1) * w,
              far = R * 2.6,
              flatten = tall ? [0.72, 1.15] : [1.15, 0.72];
            path(
              [
                [X + Math.cos(t) * from * flatten[0], Y + Math.sin(t) * from * flatten[1]],
                [X + Math.cos(t - half) * far, Y + Math.sin(t - half) * far],
                [X + Math.cos(t + half) * far, Y + Math.sin(t + half) * far],
              ],
              c,
            );
          }
      },
      stripes() {
        const tones = [
            main,
            light,
            mix(main, dark, 0.45),
            mix(light, pale, 0.55),
            mix(main, light, 0.5),
            mix(main, dark, 0.7),
            pale,
          ],
          lean = H * 0.55,
          list = [];
        all(main);
        for (let x = -lean * 1.2, k = Math.floor(rnd(7)), i = 0; x < W + lean; i++) {
          const w = pick([70, 120, 190, 270, 330]) * U;
          list.push([x, w, tones[(k + i * 3) % tones.length], rnd()]);
          x += w * 0.92;
        }
        list.sort((p, q) => p[3] - q[3]);
        g.save();
        for (const [x, w, c] of list) {
          g.shadowColor = 'rgba(0,0,0,.5)';
          g.shadowBlur = 46 * U;
          g.shadowOffsetX = 10 * U;
          const shape = [
            [x + lean, -20],
            [x + lean + w, -20],
            [x + w - lean * 0.12, H + 20],
            [x - lean * 0.12, H + 20],
          ];
          path(
            shape,
            line(x + lean, 0, x, H, [
              [0, mix(c, '#ffffff', 0.14)],
              [0.5, c],
              [1, mix(c, dark, 0.28)],
            ]),
          );
        }
        g.restore();
        g.save();
        g.globalCompositeOperation = 'soft-light';
        print(26 * U, 'rgba(255,255,255,.55)', (x, y) => 0.62 - Math.hypot(x - X, y - Y) / R / 1.1);
        g.restore();
        glow(X, Y, R * 0.8, light, 0.35);
        shade(0.4, 0.5);
      },
      paper() {
        const n = 7,
          waves = Array.from({ length: 5 }, (_, k) => [k + 2, rnd(0.02, 0.085) / (1 + k * 0.25), rnd(TAU)]);
        all(mix(dark, main, 0.12));
        g.save();
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1),
            r = R * (1.12 - 0.86 * t ** 0.9),
            tone =
              t < 0.5
                ? mix(mix(dark, main, 0.3), main, t * 2)
                : t < 0.8
                  ? mix(main, light, (t - 0.5) / 0.3)
                  : mix(light, pale, (t - 0.8) * 4);
          g.beginPath();
          for (let k = 0; k <= 240; k++) {
            const o = (k / 240) * TAU,
              bend = waves.reduce((sum, [f, size, turn]) => sum + size * Math.sin(o * f + turn + i * 0.42), 1),
              x = X + Math.cos(o) * r * bend * (tall ? 0.78 : 1.12),
              y = Y + Math.sin(o) * r * bend * (tall ? 1.12 : 0.78);
            k ? g.lineTo(x, y) : g.moveTo(x, y);
          }
          g.shadowColor = 'rgba(0,0,0,.55)';
          g.shadowBlur = 54 * U;
          g.shadowOffsetY = 12 * U;
          g.fillStyle = line(0, Y - r, 0, Y + r, [
            [0, mix(tone, '#ffffff', 0.1)],
            [1, mix(tone, dark, 0.16)],
          ]);
          g.fill();
          g.shadowColor = 'transparent';
          g.lineWidth = 2.4 * U;
          g.strokeStyle = 'rgba(255,255,255,.28)';
          g.stroke();
        }
        g.restore();
      },
      lights() {
        all(
          line(0, 0, W, H, [
            [0, mix(dark, main, 0.2)],
            [0.5, mix(dark, main, 0.75)],
            [1, mix(dark, main, 0.12)],
          ]),
        );
        glow(X, Y, R, light, 0.55);
        g.save();
        g.globalCompositeOperation = 'screen';
        const tones = [main, light, light, light, mix(light, pale, 0.5), pale];
        for (let i = 0; i < 95; i++) {
          const r = (18 + 120 * rnd() ** 2.2) * U,
            x = rnd(W),
            edge = rnd(),
            y = edge < 0.44 ? H * rnd(0.3) ** 1.1 : edge < 0.88 ? H * (1 - rnd(0.36)) : rnd(H),
            c = pick(tones),
            o = rnd(0.12, 0.62) * (r > 90 * U ? 0.55 : 1);
          disc(
            x,
            y,
            r,
            round(x, y, r, [
              [0, a(c, o * 0.55)],
              [0.8, a(c, o * 0.75)],
              [0.93, a(mix(c, '#ffffff', 0.35), o)],
              [1, a(c, 0)],
            ]),
          );
        }
        g.restore();
        shade(0.45, 0.5);
      },
      tubes() {
        const wall = '#0b0c12';
        all(
          line(0, 0, 0, H, [
            [0, wall],
            [0.75, '#14151d'],
            [1, '#050507'],
          ]),
        );
        // panels of a studio wall, lit from both sides
        const size = 178 * U;
        for (let j = 0; j * size < H; j++)
          for (let i = 0; i * size < W; i++) {
            const x = i * size,
              y = j * size;
            g.fillStyle = `rgba(255,255,255,${rnd(0.008, 0.045)})`;
            g.fillRect(x + 4 * U, y + 4 * U, size - 8 * U, size - 8 * U);
          }
        glow(0, H * 0.45, R * 1.35, main, 0.95);
        glow(W, H * 0.45, R * 1.35, main2, 0.95);
        g.save();
        g.lineCap = 'round';
        const tube = (x, y, x2, y2, c, l) => {
          for (const [w, o, blur, tone] of [
            [34, 0.25, 110, c],
            [17, 0.95, 60, c],
            [8, 1, 18, l],
            [4, 1, 6, '#ffffff'],
          ]) {
            g.strokeStyle = a(tone, o);
            g.shadowColor = c;
            g.shadowBlur = blur * U;
            g.lineWidth = w * U;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x2, y2);
            g.stroke();
          }
        };
        const n = tall ? 3 : 4,
          lean = pick([0, 0.1, -0.1]) * H;
        for (let i = 0; i < n; i++) {
          const x = W * (0.035 + i * (tall ? 0.09 : 0.075)),
            top = H * rnd(0.04, 0.26),
            end = H * rnd(0.6, 0.96);
          tube(x + lean / 2, top, x - lean / 2, end, light, pale);
          tube(W - x - lean / 2, H - end, W - x + lean / 2, H - top, light2, pale2);
        }
        g.restore();
        glow(X, Y, R * 0.6, main, 0.35);
        shade(0.6, 0.45);
      },
      chart() {
        all(
          line(0, 0, W, H, [
            [0, mix(dark, '#000000', 0.35)],
            [1, mix(dark, main, 0.45)],
          ]),
        );
        g.strokeStyle = a(light, 0.13);
        g.lineWidth = 2 * U;
        g.beginPath();
        for (let x = 0; x < W; x += 96 * U) (g.moveTo(x, 0), g.lineTo(x, H));
        for (let y = 0; y < H; y += 96 * U) (g.moveTo(0, y), g.lineTo(W, y));
        g.stroke();
        if (color === 'red') (g.translate(0, H), g.scale(1, -1)); // bad news go down
        // the arrow stops beside the person, or climbs behind them to the other side
        const tip = !tall && spot > 0.5 ? 0.6 : 0.9,
          bend = !tall && spot < 0.5 ? 0.62 : 1;
        glow(W * (tip - 0.05), H * 0.18, R * 1.1, main, 0.85);
        const n = tall ? 13 : 22,
          w = W / n,
          at = t => H * (0.84 - 0.62 * t ** 1.35);
        let last = at(0);
        for (let i = 0; i < n; i++) {
          const up = (i % 4 !== 2) === (color !== 'red'),
            next = at((i + 1) / n) + rnd(-36, 36) * U + (i % 4 !== 2 ? 0 : 74 * U),
            c = up ? (color === 'red' ? '#38d16a' : light) : '#ff3b46',
            top = Math.min(last, next),
            high = Math.max(26 * U, Math.abs(next - last)),
            x = i * w + w * 0.2;
          g.fillStyle = a(c, 0.75);
          g.fillRect(x + w * 0.27, top - rnd(20, 60) * U, w * 0.06, high + rnd(50, 120) * U);
          g.fillStyle = line(0, top, 0, top + high, [
            [0, a(mix(c, '#ffffff', 0.25), 0.95)],
            [1, a(c, 0.8)],
          ]);
          g.fillRect(x, top, w * 0.6, high);
          last = next;
        }
        // the arrow over it
        const pts = [
            [0, 0.93],
            [0.25, 0.66],
            [0.39, 0.76],
            [0.62, 0.42],
            [0.76, 0.52],
            [1, 0.14],
          ].map(([x, y], i) => [(x ** bend * (tip + 0.03) - 0.03) * W, (y + (i && i < 5 ? rnd(-0.03, 0.03) : 0)) * H]),
          [ex, ey] = pts[5],
          [px, py] = pts[4],
          turn = Math.atan2(ey - py, ex - px),
          thick = 34 * U,
          head = 118 * U;
        g.save();
        g.lineJoin = 'miter';
        const arrow = grow => {
          g.lineWidth = thick + grow;
          g.beginPath();
          pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
          path(
            [
              [ex + Math.cos(turn) * (head * 0.95 + grow), ey + Math.sin(turn) * (head * 0.95 + grow)],
              [ex + Math.cos(turn + 2.2) * (head + grow), ey + Math.sin(turn + 2.2) * (head + grow)],
              [ex + Math.cos(turn - 2.2) * (head + grow), ey + Math.sin(turn - 2.2) * (head + grow)],
            ],
            g.strokeStyle,
          );
        };
        g.shadowColor = 'rgba(0,0,0,.7)';
        g.shadowBlur = 40 * U;
        g.shadowOffsetY = 16 * U;
        g.strokeStyle = '#fff';
        arrow(16 * U);
        g.shadowColor = 'transparent';
        g.strokeStyle = line(0, H, W, 0, [
          [0, main],
          [0.6, light],
          [1, mix(light, pale, 0.6)],
        ]);
        arrow(0);
        g.restore();
        shade(0.4, 0.6);
      },
      space() {
        all(mix(dark, '#000000', 0.55));
        g.save();
        g.globalCompositeOperation = 'screen';
        // a cloud is many small soft discs along a wandering line
        for (const [c, count, o] of [
          [main, 120, 0.2],
          [light2, 50, 0.1],
          [light, 90, 0.16],
          [pale, 22, 0.08],
        ]) {
          let x = rnd(-0.1, 0.3) * W,
            y = rnd(0.55, 0.95) * H;
          for (let i = 0; i < count; i++) {
            x += rnd(-0.03, 0.05) * W;
            y += rnd(-0.055, 0.04) * H;
            if (x > W * 1.1) ((x = rnd(-0.1, 0.2) * W), (y = rnd(0.3, 0.95) * H));
            const r = rnd(60, 330) * U;
            disc(
              x,
              y,
              r,
              round(x, y, r, [
                [0, a(c, o)],
                [0.5, a(c, o * 0.42)],
                [1, a(c, 0)],
              ]),
            );
          }
        }
        for (let i = 0; i < 620; i++)
          disc(rnd(W), rnd(H), (rnd() < 0.05 ? rnd(2, 4) : rnd(0.6, 1.8)) * U, `rgba(255,255,255,${rnd(0.25, 1)})`);
        for (let i = 0; i < 9; i++) {
          const x = rnd(W),
            y = rnd(H),
            r = rnd(16, 46) * U;
          disc(
            x,
            y,
            r,
            round(x, y, r, [
              [0, 'rgba(255,255,255,.9)'],
              [0.12, a(pale, 0.5)],
              [1, a(light, 0)],
            ]),
          );
          for (const [dx, dy] of [
            [1, 0.035],
            [0.035, 1],
          ])
            path(
              [
                [x - r * dx, y],
                [x, y - r * dy],
                [x + r * dx, y],
                [x, y + r * dy],
              ].map(([p, q]) => [p, q]),
              'rgba(255,255,255,.8)',
            );
        }
        g.restore();
        // the planet stands on the other side of the person
        const side = spot > 0.5 ? 0.16 : 0.84,
          r = Math.min(W, H) * 0.36,
          x = side * W,
          y = H * (tall ? 0.16 : 0.24);
        g.save();
        g.shadowColor = light;
        g.shadowBlur = 90 * U;
        disc(x, y, r, main);
        g.restore();
        g.save();
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.clip();
        const sun = spot > 0.5 ? 1 : -1;
        g.fillStyle = round(x + sun * r * 0.5, y + r * 0.35, r * 1.7, [
          [0, mix(light, pale, 0.5)],
          [0.35, light],
          [0.62, main],
          [1, dark],
        ]);
        g.fillRect(x - r, y - r, 2 * r, 2 * r);
        g.translate(x, y);
        g.rotate(-0.32 * sun);
        for (let i = 0; i < 16; i++) {
          g.fillStyle = a(i % 2 ? dark : pale, rnd(0.05, 0.2));
          g.beginPath();
          g.ellipse(rnd(-0.2, 0.2) * r, rnd(-1, 1) * r, r * 1.3, rnd(0.015, 0.085) * r, 0, 0, TAU);
          g.fill();
        }
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = round(x + sun * r * 0.62, y + r * 0.5, r * 2, [
          [0, 'rgba(0,0,0,0)'],
          [0.5, 'rgba(0,0,0,.05)'],
          [0.95, 'rgba(0,0,0,.86)'],
        ]);
        g.fillRect(x - r, y - r, 2 * r, 2 * r);
        g.restore();
      },
    };
  g.save();
  draw[style]();
  g.restore();
  // A little grain, so that soft colors do not show steps after YouTube has packed the picture
  const tile = document.createElement('canvas'),
    t = tile.getContext('2d'),
    size = 256,
    noise = t.createImageData((tile.width = size), (tile.height = size));
  for (let i = 0; i < noise.data.length; i += 4)
    ((noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = rnd(255)), (noise.data[i + 3] = 255));
  t.putImageData(noise, 0, 0);
  g.save();
  g.globalCompositeOperation = 'overlay';
  g.globalAlpha = 0.05;
  all(g.createPattern(tile, 'repeat'));
  g.restore();
}
