"""One line per day in days.csv: python3 tools/log_day.py 2026-12-23 data/day.json. A second run on the same day replaces the line."""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
d = json.loads(pathlib.Path(sys.argv[2]).read_text())
head, *lines = (ROOT / 'days.csv').read_text().splitlines()
lines = [x for x in lines if not x.startswith(sys.argv[1] + ',')]
lines.append(','.join(map(str, [sys.argv[1], d['from'], d['to'], d['at_start'], d['taken'], d['lost'], d['now'], d['rows'], d['solved']])))
(ROOT / 'days.csv').write_text('\n'.join([head, *sorted(lines)]) + '\n')
