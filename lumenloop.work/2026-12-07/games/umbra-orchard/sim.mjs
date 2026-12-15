export const SIZE = 7;
export const DIRECTIONS = [
  { name: 'morning', dx: 1, dy: 0 },
  { name: 'noon', dx: 0, dy: 1 },
  { name: 'evening', dx: -1, dy: 0 },
  { name: 'last light', dx: 0, dy: -1 },
];

export const cell = (x, y) => y * SIZE + x;
export const point = i => ({ x: i % SIZE, y: Math.floor(i / SIZE) });
export const inside = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;

export function shadowCells(posts, direction) {
  const shaded = new Set();
  for (const post of posts) {
    let { x, y } = point(post);
    // Light travels with (dx,dy); shadow continues beyond the post.
    for (x += direction.dx, y += direction.dy; inside(x, y); x += direction.dx, y += direction.dy) {
      shaded.add(cell(x, y));
    }
  }
  return shaded;
}

export function runDay(posts, plants) {
  const shade = new Map(plants.map(p => [p.cell, 0]));
  const beats = DIRECTIONS.map(direction => {
    const shaded = shadowCells(posts, direction);
    for (const p of plants) if (shaded.has(p.cell)) shade.set(p.cell, shade.get(p.cell) + 1);
    return { direction, shaded };
  });
  const results = plants.map(p => {
    const shaded = shade.get(p.cell);
    const sun = DIRECTIONS.length - shaded;
    const alive = p.kind === 'fern' ? shaded >= p.need : sun >= p.need;
    return { ...p, shaded, sun, alive };
  });
  return { beats, results, won: results.every(r => r.alive) };
}

export const PLANTS = [
  { cell: cell(1, 1), kind: 'fern', need: 2 },
  { cell: cell(5, 1), kind: 'sun', need: 3 },
  { cell: cell(1, 5), kind: 'sun', need: 3 },
  { cell: cell(5, 5), kind: 'fern', need: 2 },
];

export function validPosts(posts) {
  return posts.length === 4 && new Set(posts).size === 4 && posts.every(i => i >= 0 && i < SIZE * SIZE && !PLANTS.some(p => p.cell === i));
}
