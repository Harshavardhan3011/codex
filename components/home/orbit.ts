const turn = Math.PI * 2;

const rings = [
  { radius: 1, incline: 0.95, bearing: -0.53, speed: 0.7, color: 1 },
  { radius: 0.83, incline: 1.14, bearing: 0.76, speed: -0.87, color: 2 },
  { radius: 1.16, incline: 1.06, bearing: 0.26, speed: 0.51, color: 3 },
];

const stars = Array.from({ length: 64 }, (_, index) => ({
  x: ((index * 137.508) % 101) / 101,
  y: ((index * 73.137) % 103) / 103,
  phase: index * 1.618,
  red: index % 4 === 0,
}));

export function drawOrbit(
  background: CanvasRenderingContext2D,
  foreground: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  tiltX: number,
  tiltY: number,
  colors: string[],
) {
  background.clearRect(0, 0, width, height);
  foreground.clearRect(0, 0, width, height);
  const unit = Math.min(width, height);
  const cx = width / 2;
  const cy = height / 2;

  for (const star of stars) {
    const drift = Math.sin(time * 0.45 + star.phase);
    background.fillStyle = colors[star.red ? 2 : 3];
    background.globalAlpha = 0.19 + (1 + Math.sin(star.phase + time * 1.8)) * 0.28;
    background.fillRect(star.x * width + tiltX * 15 + drift * 6, star.y * height + tiltY * 12 - drift * 5, star.red ? 2 : 1, star.red ? 2 : 1);
  }

  for (const ring of rings) {
    const radius = unit * 0.4 * ring.radius;
    const yaw = ring.bearing + Math.sin(time * 0.65 + ring.bearing) * 0.46 + tiltX * 0.28;
    const pitch = ring.incline + Math.cos(time * 0.55 + ring.bearing) * 0.21 + tiltY * 0.23;
    const yawCos = Math.cos(yaw);
    const yawSin = Math.sin(yaw);
    const pitchCos = Math.cos(pitch);
    const pitchSin = Math.sin(pitch);

    function project(angle: number) {
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const z = y * pitchSin;
      const depth = (unit * 1.85) / (unit * 1.85 - z);
      return { x: cx + (x * yawCos - y * pitchCos * yawSin) * depth,
        y: cy + (x * yawSin + y * pitchCos * yawCos) * depth, depth };
    }

    for (const [layer, near] of [[background, false], [foreground, true]] as const) {
      layer.beginPath();
      for (let segment = 0; segment <= 48; segment++) {
        const point = project((near ? 0 : Math.PI) + segment / 48 * Math.PI);
        if (segment === 0) layer.moveTo(point.x, point.y);
        else layer.lineTo(point.x, point.y);
      }
      layer.strokeStyle = colors[ring.color];
      layer.lineWidth = near ? 1.25 : 0.85;
      layer.globalAlpha = near ? 0.72 : 0.38;
      layer.stroke();
    }

    const lead = ring.bearing * 5 + time * ring.speed;
    for (let trail = 22; trail >= 0; trail--) {
      const point = project(lead - trail * Math.sign(ring.speed) * 0.038);
      const layer = point.depth >= 1 ? foreground : background;
      const strength = (23 - trail) / 23;
      layer.globalAlpha = strength * 0.9;
      layer.fillStyle = colors[trail ? 2 : 4];
      layer.beginPath();
      layer.arc(point.x, point.y, strength * 4.15 * point.depth, 0, turn);
      layer.fill();
    }
  }
  background.globalAlpha = foreground.globalAlpha = 1;
}
