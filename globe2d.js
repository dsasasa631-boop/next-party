'use strict';
(() => {
  const SIZE = 320;
  const CENTER = 160;
  const RADIUS = 157;
  // These outlines follow the snow-covered roofs in next-cartoon-scene.svg.
  // The illustration uses object-fit: cover and object-position: 53% 50%.
  const sourceX = (1672 - 941) * .53;
  const mapPoint = ([x, y]) => [(x - sourceX) / 941 * SIZE, y / 941 * SIZE];
  const ROOFS = [
    [[698, 240], [713, 193], [746, 135], [796, 88], [850, 63], [904, 48], [948, 48], [990, 59], [1030, 81], [1071, 118], [1100, 164], [1121, 226]],
    [[328, 317], [435, 231], [530, 173], [609, 151], [649, 179], [699, 264]],
    [[1075, 130], [1190, 102], [1243, 94], [1294, 128], [1426, 249]],
    [[596, 508], [728, 494], [881, 486], [1059, 491], [1213, 515]]
  ].map(points => points.map(mapPoint));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function roofAt(index, x) {
    const points = ROOFS[index];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      if (x >= a[0] && x <= b[0]) {
        const slope = (b[1] - a[1]) / (b[0] - a[0]);
        return { y: a[1] + (x - a[0]) * slope, slope };
      }
    }
    return null;
  }

  class SnowSimulation {
    constructor(count = 190, random = Math.random) {
      this.random = random;
      this.energy = 0;
      this.angle = 0;
      this.angularVelocity = 0;
      this.shift = 0;
      this.shiftVelocity = 0;
      this.time = 0;
      this.particles = Array.from({ length: count }, (_, i) => this.createParticle(i));
      // Some snow starts on the roof so the very first shake dislodges it.
      this.particles.slice(0, 36).forEach((particle, i) => {
        const roof = i % 3;
        const points = ROOFS[roof];
        const x = points[0][0] + (points.at(-1)[0] - points[0][0]) * (.18 + random() * .64);
        const contact = roofAt(roof, x);
        if (contact && Math.hypot(x - CENTER, contact.y - CENTER) < RADIUS - 5) {
          Object.assign(particle, { x, y: contact.y - particle.radius, surface: roof, state: 'roof', wait: .3 + random() * 1.2, vx: 0, vy: 0 });
        }
      });
    }

    createParticle(index) {
      const random = this.random;
      let x, y;
      do { x = 10 + random() * 300; y = 8 + random() * 295; }
      while (Math.hypot(x - CENTER, y - CENTER) > RADIUS - 5);
      return { x, y, vx: (random() - .5) * 7, vy: 7 + random() * 15,
        radius: index < 36 ? 1.5 + random() * 1.4 : .55 + random() * 1.3,
        opacity: .5 + random() * .5, state: 'air', surface: -1, wait: 0,
        slideDirection: index % 2 ? 1 : -1 };
    }

    shake(strength = 1, direction = 1) {
      const force = clamp(strength, .05, 1.6);
      this.energy = Math.min(2.2, this.energy + force * .7);
      this.angularVelocity = clamp(this.angularVelocity + direction * force * 2.3, -5.5, 5.5);
      this.shiftVelocity = clamp(this.shiftVelocity + direction * force * 100, -210, 210);
      for (const particle of this.particles) {
        if (particle.state === 'roof' && this.random() < .68) {
          // Part of the cap slides down the roof; the rest flies up into the globe.
          particle.wait = 0;
          particle.vx = direction * (13 + this.random() * 13);
          particle.slideDirection = direction;
          continue;
        }
        particle.state = 'air'; particle.surface = -1;
        particle.vx = clamp(particle.vx + direction * (25 + this.random() * 65) * force, -180, 180);
        particle.vy = clamp(particle.vy - (40 + this.random() * 95) * force, -190, 65);
      }
    }

    step(elapsed, dragAngle = 0) {
      const dt = clamp(elapsed, 0, .035);
      this.time += dt;
      this.energy *= Math.exp(-dt * 1.7);
      this.angularVelocity += (dragAngle - this.angle) * 72 * dt;
      this.angularVelocity *= Math.exp(-dt * 7);
      this.angle = clamp(this.angle + this.angularVelocity * dt, -.24, .24);
      this.shiftVelocity -= this.shift * 105 * dt;
      this.shiftVelocity *= Math.exp(-dt * 9);
      this.shift = clamp(this.shift + this.shiftVelocity * dt, -10, 10);
      const gravityX = -Math.sin(this.angle) * 110;

      for (const particle of this.particles) {
        if (particle.state === 'floor') continue;
        if (particle.state === 'roof') {
          const surface = roofAt(particle.surface, particle.x);
          if (!surface) { particle.state = 'air'; particle.surface = -1; continue; }
          particle.wait -= dt;
          if (particle.wait > 0) continue;
          const downhill = Math.abs(surface.slope) > .055 ? Math.sign(surface.slope) : particle.slideDirection;
          particle.vx += ((surface.slope / (1 + surface.slope ** 2)) * 95 + downhill * 16 + gravityX * .4) * dt;
          particle.vx = clamp(particle.vx * Math.exp(-dt * .6), -43, 43);
          particle.x += particle.vx * dt;
          const next = roofAt(particle.surface, particle.x);
          if (next) { particle.y = next.y - particle.radius; particle.vy = next.slope * particle.vx; }
          else { particle.state = 'air'; particle.surface = -1; particle.vy = Math.max(12, particle.vy); }
        } else {
          const previousX = particle.x, previousY = particle.y;
          particle.vx += (gravityX + Math.sin(this.time * 2 + particle.y * .06) * this.energy * 19) * dt;
          particle.vx *= Math.exp(-dt * .65);
          particle.vy = Math.min(73, particle.vy + (35 + this.energy * 22) * dt);
          particle.x += particle.vx * dt; particle.y += particle.vy * dt;
          if (particle.vy > 0) {
            let landing = null;
            for (let i = 0; i < ROOFS.length; i++) {
              const surface = roofAt(i, particle.x), previous = roofAt(i, previousX);
              if (surface && previous && previousY + particle.radius <= previous.y + .5 && particle.y + particle.radius >= surface.y) {
                if (!landing || surface.y < landing.y) landing = { ...surface, index: i };
              }
            }
            if (landing) {
              particle.state = 'roof'; particle.surface = landing.index;
              particle.y = landing.y - particle.radius; particle.vy = 0;
              particle.vx *= .24; particle.wait = .28 + this.random() * .65;
            }
          }
        }
        // Interior circular wall: particles stay inside, including during a strong shake.
        const dx = particle.x - CENTER, dy = particle.y - CENTER;
        const length = Math.hypot(dx, dy), radius = RADIUS - particle.radius;
        if (length > radius) {
          particle.x = CENTER + dx / length * radius;
          particle.y = CENTER + dy / length * radius;
          const nx = dx / length, ny = dy / length;
          const speed = particle.vx * nx + particle.vy * ny;
          if (speed > 0) { particle.vx -= speed * nx * 1.35; particle.vy -= speed * ny * 1.35; }
          if (dy > 100 && this.energy < .35) {
            particle.state = 'floor'; particle.surface = -1; particle.vx = particle.vy = 0;
          }
        }
      }
    }
  }

  class SnowGlobe2D {
    constructor(host, canvas, reducedMotion) {
      this.host = host; this.canvas = canvas; this.ctx = canvas.getContext('2d');
      this.reduced = reducedMotion;
      this.simulation = new SnowSimulation(reducedMotion.matches ? 70 : 190);
      this.running = false; this.frame = 0; this.lastTime = 0; this.dragAngle = 0; this.lastStats = 0; this.motionUntil = 0;
      this.tick = this.tick.bind(this);
      this.resize = this.resize.bind(this);
      this.observer = new ResizeObserver(this.resize); this.observer.observe(canvas.parentElement);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { cancelAnimationFrame(this.frame); this.frame = 0; this.lastTime = 0; }
        else if (this.running && !this.frame) this.frame = requestAnimationFrame(this.tick);
      });
    }
    resize() {
      const width = this.canvas.parentElement.clientWidth || 260;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(width * dpr); this.canvas.height = Math.round(width * dpr);
      this.ctx?.setTransform(this.canvas.width / SIZE, 0, 0, this.canvas.height / SIZE, 0, 0);
      if (this.running) this.draw();
    }
    start() {
      this.running = true; this.resize();
      if (!this.frame) { this.lastTime = 0; this.frame = requestAnimationFrame(this.tick); }
    }
    stop() {
      this.running = false; cancelAnimationFrame(this.frame); this.frame = 0; this.lastTime = 0;
      this.dragAngle = 0; this.motionUntil = 0; this.host.style.removeProperty('transform');
      this.simulation.angle = this.simulation.angularVelocity = this.simulation.shift = this.simulation.shiftVelocity = 0;
    }
    shake(strength, direction) {
      // Explicitly requested interaction remains animated; reduced motion disables idle motion.
      this.motionUntil = performance.now() + 4500;
      this.simulation.shake(strength, direction);
      if (this.running && !this.frame) this.frame = requestAnimationFrame(this.tick);
    }
    drag(dx) { this.dragAngle = clamp(-dx * .008, -.14, .14); }
    release() { this.dragAngle = 0; }
    draw() {
      if (!this.ctx) return;
      const ctx = this.ctx; ctx.clearRect(0, 0, SIZE, SIZE);
      for (const particle of this.simulation.particles) {
        ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,253,246,${particle.opacity})`;
        if (particle.radius > 1.5) { ctx.strokeStyle = 'rgba(99,126,146,.24)'; ctx.lineWidth = .65; ctx.stroke(); }
        ctx.fill();
      }
    }
    tick(time) {
      this.frame = 0;
      if (!this.running || document.hidden) return;
      const animate = !this.reduced.matches || time < this.motionUntil;
      if (animate) {
        this.simulation.step(this.lastTime ? (time - this.lastTime) / 1000 : 1 / 60, this.dragAngle);
        const { angle, shift } = this.simulation;
        this.host.style.transform = `translate(${shift.toFixed(2)}px,${(-Math.abs(shift) * .16).toFixed(2)}px) rotate(${angle.toFixed(4)}rad)`;
      }
      this.lastTime = time; this.draw();
      if (time - this.lastStats > 250) {
        const particles = this.simulation.particles;
        this.host.dataset.snowRoof = particles.filter(particle => particle.state === 'roof').length;
        this.host.dataset.snowAir = particles.filter(particle => particle.state === 'air').length;
        this.host.dataset.snowSliding = particles.filter(particle => particle.state === 'roof' && particle.wait <= 0 && Math.abs(particle.vx) > 2).length;
        this.lastStats = time;
      }
      if (animate) this.frame = requestAnimationFrame(this.tick);
    }
  }
  if (typeof window !== 'undefined') window.SnowGlobe2D = SnowGlobe2D;
  if (typeof module !== 'undefined' && module.exports) module.exports = { SnowSimulation, roofAt, ROOFS, SIZE, RADIUS };
})();
