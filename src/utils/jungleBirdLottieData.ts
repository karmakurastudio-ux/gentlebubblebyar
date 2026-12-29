/**
 * Self-contained Lottie JSON animation for a cheerful tropical emerald-and-gold songbird.
 * Uses pure vector shape layers (wings, chest, head, crest, beak, tail, eye) so it renders
 * crisply at any DPR via lottie-web without external network dependencies.
 */
export const JUNGLE_BIRD_LOTTIE_DATA = {
  v: '5.9.6',
  fr: 30,
  ip: 0,
  op: 90,
  w: 120,
  h: 96,
  nm: 'GentleBubbleJungleSunbird',
  ddd: 0,
  assets: [],
  layers: [
    // Layer 1: Back Wing (warm olive-emerald flap)
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'BackWing',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [-32], e: [26] },
            { t: 8, s: [26], e: [-30] },
            { t: 16, s: [-30], e: [22] },
            { t: 24, s: [22], e: [-14] },
            { t: 36, s: [-14], e: [-8] },
            { t: 62, s: [-8], e: [-12] },
            { t: 74, s: [-12], e: [18] },
            { t: 82, s: [18], e: [-32] },
            { t: 90, s: [-32] },
          ],
        },
        p: { a: 0, k: [56, 48, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'gr',
          nm: 'BackWingShape',
          it: [
            {
              ty: 'sh',
              ks: {
                a: 0,
                k: {
                  c: true,
                  v: [
                    [0, 0],
                    [-16, -24],
                    [-32, -16],
                    [-20, 4],
                  ],
                  i: [
                    [4, -8],
                    [8, -4],
                    [-4, -10],
                    [-6, 4],
                  ],
                  o: [
                    [-4, -8],
                    [-10, 0],
                    [4, 10],
                    [6, 0],
                  ],
                },
              },
            },
            {
              ty: 'fl',
              c: { a: 0, k: [0.18, 0.45, 0.31, 1] },
              o: { a: 0, k: 100 },
            },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    // Layer 2: Tail Feathers (earthy chestnut & sage)
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'TailFeathers',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [6], e: [-6] },
            { t: 20, s: [-6], e: [8] },
            { t: 45, s: [8], e: [-3] },
            { t: 70, s: [-3], e: [6] },
            { t: 90, s: [6] },
          ],
        },
        p: { a: 0, k: [40, 56, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'gr',
          nm: 'TailGroup',
          it: [
            {
              ty: 'sh',
              ks: {
                a: 0,
                k: {
                  c: true,
                  v: [
                    [4, -2],
                    [-26, 8],
                    [-22, 16],
                    [2, 6],
                  ],
                  i: [
                    [0, 0],
                    [4, -2],
                    [-4, 2],
                    [0, 0],
                  ],
                  o: [
                    [-6, 2],
                    [-2, 4],
                    [6, -2],
                    [0, 0],
                  ],
                },
              },
            },
            {
              ty: 'fl',
              c: { a: 0, k: [0.46, 0.31, 0.2, 1] },
              o: { a: 0, k: 100 },
            },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    // Layer 3: Sunlit Golden-Cream Chest & Emerald Body
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: 'BirdBody',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [-4], e: [3] },
            { t: 30, s: [3], e: [-2] },
            { t: 60, s: [-2], e: [-4] },
            { t: 90, s: [-4] },
          ],
        },
        p: {
          a: 1,
          k: [
            { t: 0, s: [58, 52, 0], e: [58, 49, 0] },
            { t: 15, s: [58, 49, 0], e: [58, 53, 0] },
            { t: 45, s: [58, 53, 0], e: [58, 51, 0] },
            { t: 75, s: [58, 51, 0], e: [58, 52, 0] },
            { t: 90, s: [58, 52, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'gr',
          nm: 'BodyEmerald',
          it: [
            { ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [42, 26] } },
            { ty: 'fl', c: { a: 0, k: [0.22, 0.56, 0.37, 1] }, o: { a: 0, k: 100 } },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: -8 }, o: { a: 0, k: 100 } },
          ],
        },
        {
          ty: 'gr',
          nm: 'WarmGoldenBelly',
          it: [
            { ty: 'el', p: { a: 0, k: [5, 4] }, s: { a: 0, k: [28, 17] } },
            { ty: 'fl', c: { a: 0, k: [0.95, 0.78, 0.38, 1] }, o: { a: 0, k: 100 } },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: -6 }, o: { a: 0, k: 100 } },
          ],
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    // Layer 4: Head, Cheerful Crest, Beak & Sparkling Eye
    {
      ddd: 0,
      ind: 4,
      ty: 4,
      nm: 'BirdHead',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0], e: [8] },
            { t: 28, s: [8], e: [-6] },
            { t: 54, s: [-6], e: [5] },
            { t: 74, s: [5], e: [0] },
            { t: 90, s: [0] },
          ],
        },
        p: {
          a: 1,
          k: [
            { t: 0, s: [77, 40, 0], e: [77, 37, 0] },
            { t: 15, s: [77, 37, 0], e: [77, 41, 0] },
            { t: 45, s: [77, 41, 0], e: [77, 39, 0] },
            { t: 90, s: [77, 40, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'gr',
          nm: 'HeadCircle',
          it: [
            { ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [22, 21] } },
            { ty: 'fl', c: { a: 0, k: [0.16, 0.49, 0.34, 1] }, o: { a: 0, k: 100 } },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        },
        {
          ty: 'gr',
          nm: 'GoldenBeak',
          it: [
            {
              ty: 'sh',
              ks: {
                a: 0,
                k: {
                  c: true,
                  v: [
                    [9, -3],
                    [22, 1],
                    [9, 4],
                  ],
                  i: [
                    [0, 0],
                    [-2, -2],
                    [0, 0],
                  ],
                  o: [
                    [4, 0],
                    [-2, 2],
                    [0, 0],
                  ],
                },
              },
            },
            { ty: 'fl', c: { a: 0, k: [0.89, 0.57, 0.19, 1] }, o: { a: 0, k: 100 } },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        },
        {
          ty: 'gr',
          nm: 'EyeDark',
          it: [
            { ty: 'el', p: { a: 0, k: [4, -2] }, s: { a: 0, k: [4.5, 4.5] } },
            { ty: 'fl', c: { a: 0, k: [0.11, 0.1, 0.09, 1] }, o: { a: 0, k: 100 } },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        },
        {
          ty: 'gr',
          nm: 'EyeSparkle',
          it: [
            { ty: 'el', p: { a: 0, k: [5, -3] }, s: { a: 0, k: [1.8, 1.8] } },
            { ty: 'fl', c: { a: 0, k: [1, 1, 1, 1] }, o: { a: 0, k: 100 } },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    // Layer 5: Front Wing (vibrant leaf-green with golden tip)
    {
      ddd: 0,
      ind: 5,
      ty: 4,
      nm: 'FrontWing',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [30], e: [-34] },
            { t: 8, s: [-34], e: [28] },
            { t: 16, s: [28], e: [-28] },
            { t: 24, s: [-28], e: [8] },
            { t: 36, s: [8], e: [12] },
            { t: 62, s: [12], e: [8] },
            { t: 74, s: [8], e: [-26] },
            { t: 82, s: [-26], e: [30] },
            { t: 90, s: [30] },
          ],
        },
        p: { a: 0, k: [59, 51, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'gr',
          nm: 'FrontWingShape',
          it: [
            {
              ty: 'sh',
              ks: {
                a: 0,
                k: {
                  c: true,
                  v: [
                    [2, -2],
                    [-14, -22],
                    [-30, -8],
                    [-14, 8],
                  ],
                  i: [
                    [4, -8],
                    [10, -4],
                    [-6, -8],
                    [-6, 4],
                  ],
                  o: [
                    [-4, -8],
                    [-10, 4],
                    [4, 10],
                    [8, 0],
                  ],
                },
              },
            },
            {
              ty: 'fl',
              c: { a: 0, k: [0.35, 0.67, 0.34, 1] },
              o: { a: 0, k: 100 },
            },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
  ],
} as const;
