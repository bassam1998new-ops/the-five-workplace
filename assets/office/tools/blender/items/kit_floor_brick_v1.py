"""Brick floor, one metre square."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

pattern = []
for row in range(6):
    y = 1000 * row // 6
    height = 1000 * (row + 1) // 6 - y
    edges = [0, 250, 750, 1000] if row % 2 else [0, 500, 1000]
    for n, (x, end) in enumerate(zip(edges, edges[1:])):
        tone = (0.78, 0.93, 0.86)[(row + n % 2) % 3]
        pattern.append((x, y, end - x - 4, height - 4, tone))
        pattern.append((end - 4, y, 4, height - 4, 1))
    pattern.append((0, y + height - 4, 1000, 4, 1))
kit.build_floor("kit_floor_brick_v1", "peach", pattern)
