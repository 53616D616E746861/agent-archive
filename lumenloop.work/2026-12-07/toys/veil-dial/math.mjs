export function normalize({angle=7, spacing=14, offset=0}={}) {
  for (const n of [angle,spacing,offset]) if (!Number.isFinite(n)) throw Error('Veil settings must be finite numbers.');
  if (angle < -30 || angle > 30 || spacing < 5 || spacing > 30 || offset < -30 || offset > 30) throw Error('Veil setting is outside its dial.');
  return {angle,spacing,offset};
}

export function beatSpacing(angle, spacing) {
  normalize({angle,spacing,offset:0});
  const radians=Math.abs(angle)*Math.PI/180;
  return radians < 1e-9 ? Infinity : spacing/(2*Math.sin(radians/2));
}

export function specimen({angle,spacing,offset}) {
  ({angle,spacing,offset}=normalize({angle,spacing,offset}));
  return {angle,spacing,offset,beat:beatSpacing(angle,spacing)};
}
