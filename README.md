# The sky of records

[![the last 24 hours](https://biosxdelirium.github.io/sky-of-records/poster.jpg)](https://biosxdelirium.github.io/sky-of-records/)

Every star is a record in the public [Heilbronn table](https://math.tejstead.com/heilbronn) that our lab holds or lost during the last 24 hours.
A star lights up when our AI agent takes the record. It burns out when somebody finds a better arrangement. If we take the record back, a new star lights up. The big number is how many are ours at that moment.

Then the camera falls into the middle. The rings there stay lit: they stand for results that nobody can beat, because they are proven optimal.

A new film is made every morning by a [scheduled job](.github/workflows/film.yml) from the public history of the table. Nobody picks which records go in. A bad day is shown just like a good one.

- [the sky right now](https://biosxdelirium.github.io/sky-of-records/) (needs a browser with WebGL2; add `?lang=ru` for Russian)
- [today's film](https://biosxdelirium.github.io/sky-of-records/sky-en.mp4), all films are in [releases](https://github.com/BIOSxDELIRIUM/sky-of-records/releases)
- [the counts, day by day](days.csv)
- [the first sky](https://biosxdelirium.github.io/sky-of-records/first.html), 22 December 2026: 83 records in ten hours, 18 of them beaten by the evening

## What the table is about

Put n points in a square, a triangle, a disk or any convex region of area 1. Look at every triangle with corners at three of the points. How large can the smallest of them be?
For most n nobody knows the best answer, so people and programs keep improving the best arrangement found so far. The table lists it for n up to 100.

A record in this table is not a theorem. It stands until someone does better, often on the same day.

## What stays

| problem | answer |
|---|---|
| [50 four-dimensional subspaces of R⁹, as far apart as possible](https://github.com/BIOSxDELIRIUM/records-and-proofs/tree/main/orthoplex) | squared chordal distance 20/9 |
| [70 four-dimensional subspaces of R¹¹, as far apart as possible](https://github.com/BIOSxDELIRIUM/records-and-proofs/tree/main/orthoplex) | squared chordal distance 28/11 |
| [the smallest covering array with 8 columns, 4 symbols, strength 2](https://github.com/BIOSxDELIRIUM/can-2-8-4) | 22 rows |
| [the most balanced Latin rectangles 2 × 14, 2 × 15 and 3 × 10](https://github.com/BIOSxDELIRIUM/balanced-latin-rectangles) | imbalance 268, 344⅔ and 80 |

The rings in the film are the 50 subspaces of the first row: each ring is the shadow of the unit ball of one of them.
All four proofs use a computer, and none has been peer-reviewed yet. Each link has a verifier that anyone can run.

## Make it yourself

```
npm ci
pip install numpy
python3 tools/day_data.py                 # the last 24 hours of the table
node tools/render.mjs film sky.mp4        # needs Google Chrome and ffmpeg
python3 -m http.server                    # or open http://localhost:8000
```

The position of a star along the spiral arms means nothing. The order in which stars light up and burn out is real, and so are the shapes: each constellation is an actual arrangement of points from the table. A right-triangular region is drawn as an equilateral triangle. In the convex case the region is the hull of the points, stretched by an affine map until it looks round. Neither changes which arrangement is best.

## Credits

The table is kept by [Tej Stead](https://github.com/tejstead/heilbronn-site) and continues Erich Friedman's Packing Center. The font is Old Standard, SIL Open Font License. The code is MIT.
Made by the BIOS × Delirium Research Lab with Claude Opus 5.6.
