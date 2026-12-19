// Sample Masaa’s product curve once. Clock ticks only interpolate the table.
function curve(x1, y1, x2, y2) {
  const values = new Float32Array(257);
  const cubic = (t, a, b) => 3*(1-t)**2*t*a + 3*(1-t)*t*t*b + t*t*t;
  for (let i=1; i<256; i++) {
    let lo=0, hi=1;
    for (let k=0; k<16; k++) {
      const t = (lo+hi)/2;
      if (cubic(t,x1,x2) < i/256) lo=t; else hi=t;
    }
    values[i] = cubic((lo+hi)/2,y1,y2);
  }
  values[256]=1;
  return x => {
    if (x<=0 || x>=1) return x<=0 ? 0 : 1;
    const i = Math.floor(x*256);
    return lerp(values[i], values[i+1], x*256-i);
  };
}
export const lerp = (a,b,t) => a+(b-a)*t;
export const product = curve(.22,.72,.28,1);
export const travel = curve(.65,0,.25,1);
export const cue = (time, start, duration, ease=product) => ease((time-start)/duration);

export function parts(svg) {
  const map = new Map(Array.from(svg.querySelectorAll('[data-part]'), el => [el.dataset.part, el]));
  const cache = new Map();
  return function pose(name, opacity=1, transform='') {
    const node = map.get(name);
    const prior = cache.get(name);
    if (!prior || prior.opacity !== opacity) node.setAttribute('opacity', opacity);
    if (!prior || prior.transform !== transform) node.setAttribute('transform', transform);
    if (!prior || prior.opacity !== opacity || prior.transform !== transform) cache.set(name, { opacity, transform });
  };
}
