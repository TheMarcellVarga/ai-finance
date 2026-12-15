import { feature } from "topojson-client";
import type { MultiPolygon, Topology } from "topojson-specification";
import atlas from "world-atlas/land-110m.json";

export const cities = [
  { name: "New York", zone: "America/New_York", lat: 40.71, lon: -74.01 },
  { name: "London", zone: "Europe/London", lat: 51.51, lon: -0.13 },
  { name: "Dubai", zone: "Asia/Dubai", lat: 25.2, lon: 55.27 },
  { name: "Singapore", zone: "Asia/Singapore", lat: 1.29, lon: 103.85 },
  { name: "Tokyo", zone: "Asia/Tokyo", lat: 35.68, lon: 139.69 },
  { name: "Sydney", zone: "Australia/Sydney", lat: -33.87, lon: 151.21 },
];

const rad = Math.PI / 180;
const tau = Math.PI * 2;
type Vector = [number, number, number];

function point(lat: number, lon: number): Vector {
  return [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)];
}

// Rasterize the atlas once in longitude/latitude space. Sample equally spaced
// parallels with fewer dots towards the poles to keep the spacing uniform.
function sampleLand() {
  const mask = document.createElement("canvas");
  mask.width = 1440;
  mask.height = 720;
  const context = mask.getContext("2d")!;
  const land = feature(atlas as unknown as Topology, atlas.objects.land.geometries[0] as MultiPolygon);
  for (const polygon of land.geometry.coordinates) {
    context.beginPath();
    for (const ring of polygon) {
      ring.forEach(([lon, lat], index) => {
        if (index === 0) context.moveTo(720 + lon * 4, 360 - lat * 4);
        else context.lineTo(720 + lon * 4, 360 - lat * 4);
      });
      context.closePath();
    }
    context.fill("evenodd");
  }
  const pixels = context.getImageData(0, 0, 1440, 720).data;
  const dots: Vector[] = [];
  for (let i = -118; i <= 118; i++) {
    const lat = i * 0.75;
    const count = Math.round(480 * Math.cos(lat * rad));
    for (let j = 0; j < count; j++) {
      const lon = 360 * (j + 0.5) / count - 180;
      const offset = Math.floor(360 - lat * 4) * 1440 + Math.floor(720 + lon * 4);
      if (pixels[offset * 4 + 3] > 100) dots.push(point(lat, lon));
    }
  }
  return dots;
}

const hubs = cities.map(city => point(city.lat, city.lon));
const connections = [
  [22.3, 114.2], [19.1, 72.9], [37.57, 126.98], [31.2, 121.5],
  [50.1, 8.68], [-26.2, 28], [37.78, -122.42], [-23.55, -46.63],
  [-6.2, 106.8], [13.76, 100.5], [39.9, 116.4], [25.03, 121.56],
].map(([lat, lon]) => point(lat, lon));

function route(from: Vector, to: Vector) {
  const angle = Math.acos(Math.min(1, from.reduce((sum, x, i) => sum + x * to[i], 0)));
  return Array.from({ length: 81 }, (_, i) => {
    const t = i / 80;
    const lift = 1 + Math.sin(t * Math.PI) * Math.min(0.19, angle * 0.2);
    const a = Math.sin((1 - t) * angle);
    const b = Math.sin(t * angle);
    return from.map((v, j) => (v * a + to[j] * b) * lift / Math.sin(angle)) as Vector;
  });
}

export function createGlobe(canvas: HTMLCanvasElement, focus: HTMLElement | null) {
  const canvasContext = canvas.getContext("2d");
  if (!canvasContext) return;
  const context = canvasContext;
  const land = sampleLand();
  const grid: Vector[][] = [];
  for (let lon = -180; lon < 180; lon += 15) grid.push(Array.from({ length: 91 }, (_, i) => point(i * 2 - 90, lon)));
  for (let lat = -75; lat <= 75; lat += 15) grid.push(Array.from({ length: 181 }, (_, i) => point(lat, i * 2)));
  let size = 0;
  let frame = 0;
  let yaw = 83;
  let pitch = 24;
  let active = 3;
  let paths: Vector[][] = [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function draw(c: CanvasRenderingContext2D) {
    if (focus) focus.hidden = true;
    const mid = size / 2;
    const r = mid * 0.79;
    const sy = Math.sin(yaw * rad), cy = Math.cos(yaw * rad);
    const sp = Math.sin(pitch * rad), cp = Math.cos(pitch * rad);
    function project([x, y, z]: Vector): Vector {
      const depth = x * sy + z * cy;
      return [(x * cy - z * sy) * r, (depth * sp - y * cp) * r, depth * cp + y * sp];
    }
    function circle(x: number, y: number, radius: number, color: string | CanvasGradient) {
      c.beginPath();
      c.arc(x, y, radius, 0, tau);
      c.fillStyle = color;
      c.fill();
    }
    function line(points: Vector[], color: string, width: number) {
      c.beginPath();
      let penDown = false;
      for (const p of points) {
        const [x, y, z] = project(p);
        if (z < 0 && x * x + y * y < r * r) { penDown = false; continue; }
        if (penDown) c.lineTo(x, y);
        else c.moveTo(x, y);
        penDown = true;
      }
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
    c.clearRect(-mid, -mid, size, size);
    // Fixed stars stay still as the map turns. Fade at the canvas boundary.
    for (let i = 1; i < 560; i++) {
      const x = Math.sin(i * 19.23), y = Math.cos(i * i * 1.712);
      if (x * x + y * y < .62) continue;
      c.globalAlpha = (1 - Math.max(Math.abs(x), Math.abs(y))) * 2.4;
      circle(mid * x, mid * y, .45 + (i % 4) * .23, "#a0f4d9");
    }
    c.globalAlpha = 1;
    const rim = c.createRadialGradient(0, 0, r * .98, 0, 0, r * 1.26);
    rim.addColorStop(0, "#67ffce6b");
    rim.addColorStop(.14, "#24d49e30");
    rim.addColorStop(.45, "#1ebf8a12");
    rim.addColorStop(1, "#1ebf8a00");
    circle(0, 0, mid, rim);
    const ocean = c.createRadialGradient(r * .3, r * .4, 0, 0, 0, r);
    ocean.addColorStop(0, "#020c0d");
    ocean.addColorStop(.8, "#06201f");
    ocean.addColorStop(.96, "#0b4139");
    ocean.addColorStop(1, "#25856c");
    circle(0, 0, r, ocean);
    for (const path of grid) line(path, "#7be7d034", .65);

    c.fillStyle = "#83ffda";
    for (const dot of land) {
      const [x, y, z] = project(dot);
      if (z <= 0) continue;
      const light = (1 - y / r) * .39 - x / r * .14;
      const grain = .12 * Math.sin(dot[0] * 895 + dot[2] * 311);
      c.globalAlpha = Math.max(.12, Math.min(.96, light + grain + (1 - z) * .28));
      const width = Math.max(1.1, r * .007) * (.6 + z * .4);
      c.fillRect(x - width / 2, y - width / 2, width, width);
    }
    c.globalAlpha = 1;
    const shade = c.createLinearGradient(-r * .55, -r, r * .45, r);
    shade.addColorStop(0, "#72ffcd26");
    shade.addColorStop(.44, "#02100f00");
    shade.addColorStop(.99, "#02090ad9");
    circle(0, 0, r, shade);
    c.strokeStyle = "#abffdf63";
    c.lineWidth = .8;
    c.stroke();

    paths.forEach((path, i) => line(path, i < cities.length - 1 ? "#a2ffdad1" : "#99ffdb6b", i < cities.length - 1 ? 1.15 : .8));
    [...connections, ...hubs].forEach((hub, i) => {
      const [x, y, z] = project(hub);
      if (z < 0) return;
      const selected = hub === hubs[active];
      const radius = selected ? 5 : i >= connections.length ? 3 : 1.6;
      const glow = c.createRadialGradient(x, y, 0, x, y, radius * 6);
      glow.addColorStop(0, "#7bffbe");
      glow.addColorStop(.24, "#32ffa058");
      glow.addColorStop(1, "#32ffa000");
      circle(x, y, radius * 6, glow);
      circle(x, y, radius, "#edfff4");
      if (selected) {
        circle(x, y, 11, "#85ffcd22");
        c.strokeStyle = "#97ffda";
        c.stroke();
        if (!focus) return;
        focus.hidden = false;
        focus.style.left = (mid + x) + "px";
        focus.style.top = (mid + y) + "px";
      }
    });
  }

  const resize = new ResizeObserver(() => {
    size = canvas.clientWidth;
    if (!size) return;
    const scale = Math.min(2, window.devicePixelRatio, 2048 / size);
    canvas.width = canvas.height = Math.round(size * scale);
    context.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    draw(context);
  });
  resize.observe(canvas);
  return {
    select(index: number) {
      cancelAnimationFrame(frame);
      active = index;
      const city = cities[index];
      paths = [...hubs, ...connections.slice(0, 8)].filter(p => p !== hubs[index]).map(p => route(hubs[index], p));
      const startYaw = yaw, startPitch = pitch;
      const dx = ((city.lon - 12 - yaw) % 360 + 540) % 360 - 180;
      const dy = Math.min(57, city.lat + 19) - pitch;
      const start = performance.now();
      function animate(now: number) {
        const progress = reduced.matches ? 1 : Math.min(1, (now - start) / 980);
        const t = 1 - Math.pow(1 - progress, 4);
        yaw = startYaw + dx * t;
        pitch = startPitch + dy * t;
        if (size) draw(context);
        if (progress < 1) frame = requestAnimationFrame(animate);
      }
      animate(start);
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
    },
  };
}
