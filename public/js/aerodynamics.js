/**
 * SAE FISAT - Modern Aerodynamics & Live Motorsport Telemetry Engine
 * High-performance, non-cartoonish engineering visualizer compatible with blue-white theme.
 */

// 1. HERO WIND-TUNNEL STREAMLINES SIMULATION
class HeroAerodynamicsEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.streamlines = [];
    this.particles = [];
    this.mouse = { x: -1000, y: -1000, radius: 140, active: false };
    this.animId = null;
    this.isRunning = false;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // Mouse interactivity
    const heroSec = document.querySelector('.hero-section');
    if (heroSec) {
      heroSec.addEventListener('mousemove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
        this.mouse.active = true;
      });

      heroSec.addEventListener('mouseleave', () => {
        this.mouse.active = false;
        this.mouse.x = -1000;
        this.mouse.y = -1000;
      });
    }

    this.setupStreamlines();
    this.start();
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    this.width = parent.clientWidth || window.innerWidth;
    this.height = parent.clientHeight || 520;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
    this.ctx.scale(dpr, dpr);

    this.setupStreamlines();
  }

  setupStreamlines() {
    this.streamlines = [];
    this.particles = [];

    // Horizontal baseline stream heights
    const lineCount = Math.floor(this.height / 32);
    for (let i = 0; i < lineCount; i++) {
      const baseY = (i + 0.5) * (this.height / lineCount);
      this.streamlines.push({
        baseY,
        frequency: 0.003 + Math.random() * 0.003,
        amplitude: 12 + Math.random() * 16,
        speed: 0.002 + Math.random() * 0.002,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.08 + (Math.sin((i / lineCount) * Math.PI) * 0.16)
      });
    }

    // High velocity aerodynamic tracer particles
    const particleCount = Math.min(45, Math.floor(this.width / 28));
    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        length: 24 + Math.random() * 45,
        speed: 2.2 + Math.random() * 3.4,
        size: 1.5 + Math.random() * 1.5,
        alpha: 0.25 + Math.random() * 0.55
      });
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    let time = 0;

    const loop = () => {
      if (!this.isRunning) return;
      time += 0.016;

      this.ctx.clearRect(0, 0, this.width, this.height);

      // Draw subtle grid matrix lines in background (Engineering CAD feel)
      this.ctx.strokeStyle = 'rgba(0, 98, 255, 0.035)';
      this.ctx.lineWidth = 1;
      const step = 64;
      for (let x = 0; x < this.width; x += step) {
        this.ctx.beginPath();
        this.ctx.moveTo(x, 0);
        this.ctx.lineTo(x, this.height);
        this.ctx.stroke();
      }
      for (let y = 0; y < this.height; y += step) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, y);
        this.ctx.lineTo(this.width, y);
        this.ctx.stroke();
      }

      // Draw aerodynamic streamlines
      this.streamlines.forEach(line => {
        this.ctx.beginPath();
        let started = false;

        for (let x = 0; x <= this.width; x += 18) {
          let y = line.baseY + Math.sin(x * line.frequency + time * 3 + line.phase) * line.amplitude;

          // Organic deflection around mouse cursor (Fluid boundary layer)
          if (this.mouse.active) {
            const dx = x - this.mouse.x;
            const dy = y - this.mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < this.mouse.radius) {
              const force = (1 - dist / this.mouse.radius);
              const pushY = (dy < 0 ? -1 : 1) * force * 38;
              y += pushY;
            }
          }

          if (!started) {
            this.ctx.moveTo(x, y);
            started = true;
          } else {
            this.ctx.lineTo(x, y);
          }
        }

        const gradient = this.ctx.createLinearGradient(0, 0, this.width, 0);
        gradient.addColorStop(0, `rgba(0, 98, 255, 0)`);
        gradient.addColorStop(0.3, `rgba(0, 98, 255, ${line.alpha})`);
        gradient.addColorStop(0.7, `rgba(0, 210, 255, ${line.alpha * 1.3})`);
        gradient.addColorStop(1, `rgba(0, 98, 255, 0)`);

        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = 1.25;
        this.ctx.stroke();
      });

      // Update & render velocity tracer streaks
      this.particles.forEach(p => {
        p.x += p.speed;
        if (p.x - p.length > this.width) {
          p.x = -p.length;
          p.y = Math.random() * this.height;
        }

        // Deflect particle path smoothly around mouse
        let currentY = p.y;
        if (this.mouse.active) {
          const dx = p.x - this.mouse.x;
          const dy = currentY - this.mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < this.mouse.radius) {
            const force = (1 - dist / this.mouse.radius);
            currentY += (dy < 0 ? -1 : 1) * force * 35;
          }
        }

        const streakGrad = this.ctx.createLinearGradient(p.x - p.length, currentY, p.x, currentY);
        streakGrad.addColorStop(0, `rgba(0, 98, 255, 0)`);
        streakGrad.addColorStop(0.7, `rgba(0, 160, 255, ${p.alpha * 0.7})`);
        streakGrad.addColorStop(1, `rgba(0, 220, 255, ${p.alpha})`);

        this.ctx.strokeStyle = streakGrad;
        this.ctx.lineWidth = p.size;
        this.ctx.lineCap = 'round';
        this.ctx.beginPath();
        this.ctx.moveTo(p.x - p.length, currentY);
        this.ctx.lineTo(p.x, currentY);
        this.ctx.stroke();

        // Glowing particle head
        this.ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.9})`;
        this.ctx.beginPath();
        this.ctx.arc(p.x, currentY, p.size * 0.85, 0, Math.PI * 2);
        this.ctx.fill();
      });

      // Draw subtle telemetry crosshair near mouse if active
      if (this.mouse.active && this.mouse.x > 0 && this.mouse.x < this.width) {
        this.ctx.strokeStyle = 'rgba(0, 98, 255, 0.45)';
        this.ctx.lineWidth = 1;
        const size = 10;
        this.ctx.beginPath();
        this.ctx.moveTo(this.mouse.x - size, this.mouse.y);
        this.ctx.lineTo(this.mouse.x + size, this.mouse.y);
        this.ctx.moveTo(this.mouse.x, this.mouse.y - size);
        this.ctx.lineTo(this.mouse.x, this.mouse.y + size);
        this.ctx.stroke();

        this.ctx.font = '10px "Courier New", monospace';
        this.ctx.fillStyle = 'rgba(0, 98, 255, 0.7)';
        this.ctx.fillText(`AIRFLOW: 32.5 m/s | P: 101.3 kPa`, this.mouse.x + 14, this.mouse.y - 10);
      }

      this.animId = requestAnimationFrame(loop);
    };

    loop();
  }

  stop() {
    this.isRunning = false;
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}


// 2. INTERACTIVE HOME MOTORSPORT TELEMETRY & DIGITAL WIND-TUNNEL SUITE
class TelemetryVisualizerEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.currentVehicle = 'kart';
    this.speedKmH = 115;
    this.streamlines = [];
    this.wakeParticles = [];
    this.time = 0;
    this.animId = null;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.createStreamlines();
    this.start();
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    this.width = parent.clientWidth || 800;
    this.height = Math.max(380, Math.min(480, window.innerHeight * 0.45));

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
    this.ctx.scale(dpr, dpr);

    this.createStreamlines();
  }

  setVehicle(vehicleType) {
    if (vehicleType === 'corsa') this.currentVehicle = 'kart';
    else this.currentVehicle = vehicleType;

    const titles = {
      kart: { name: 'FRC CORSA • Morphin Kart', sub: '125cc 2-Stroke • Ground-Effect Floor', chassis: 'CHASSIS #01' },
      formula: { name: 'FRC KAIZEN • Formula Student', sub: 'Carbon Aero Wings • Monocoque Chassis', chassis: 'CHASSIS #02' },
      baja: { name: 'FRC FORZA • BAJA All-Terrain', sub: 'Long-Travel Dynamic Suspension • High Clearance', chassis: 'CHASSIS #08' },
      drone: { name: 'FRC STELLAR • Autonomous UAV', sub: 'Quadcopter Carbon Airframe • Autonomous Telemetry', chassis: 'AIRFRAME #04' }
    };

    const info = titles[this.currentVehicle] || titles.kart;
    const nameEl = document.getElementById('telemetry-vehicle-title');
    const subEl = document.getElementById('telemetry-vehicle-sub');
    const chassisEl = document.getElementById('telemetry-chassis-id');

    if (nameEl) nameEl.textContent = info.name;
    if (subEl) subEl.textContent = info.sub;
    if (chassisEl) chassisEl.textContent = info.chassis;

    this.updateHUDMetrics();
  }

  setSpeed(speed) {
    this.speedKmH = Number(speed);
    this.updateHUDMetrics();
  }

  updateHUDMetrics() {
    const factor = this.speedKmH / 100;
    let downforce = 0;
    let drag = 0;
    let gforce = 0;
    let rpm = 0;
    let downforcePct = 50;

    if (this.currentVehicle === 'kart') {
      downforce = Math.round(240 * factor * factor);
      drag = (0.34 - factor * 0.02).toFixed(3);
      gforce = (1.25 * factor).toFixed(2);
      rpm = Math.round(11200 * factor);
      downforcePct = Math.min(100, Math.round(factor * 60));
    } else if (this.currentVehicle === 'formula') {
      downforce = Math.round(620 * factor * factor);
      drag = (0.285 - factor * 0.015).toFixed(3);
      gforce = (1.68 * factor).toFixed(2);
      rpm = Math.round(12800 * factor);
      downforcePct = Math.min(100, Math.round(factor * 85));
    } else if (this.currentVehicle === 'baja') {
      downforce = Math.round(180 * factor * factor);
      drag = (0.44 - factor * 0.01).toFixed(3);
      gforce = (1.10 * factor).toFixed(2);
      rpm = Math.round(3800 * factor);
      downforcePct = Math.min(100, Math.round(factor * 45));
    } else if (this.currentVehicle === 'drone') {
      downforce = Math.round(145 * factor); // Lift capacity
      drag = (0.22 - factor * 0.015).toFixed(3);
      gforce = (1.45 * factor).toFixed(2);
      rpm = Math.round(18500 * factor);
      downforcePct = Math.min(100, Math.round(factor * 50));
    }

    const dfEl = document.getElementById('hud-downforce') || document.getElementById('telemetry-downforce-val');
    const dragEl = document.getElementById('hud-drag') || document.getElementById('telemetry-drag-val');
    const gfEl = document.getElementById('hud-gforce') || document.getElementById('telemetry-lat-g');
    const rpmEl = document.getElementById('hud-rpm') || document.getElementById('telemetry-rpm-val');
    const speedVal = document.getElementById('telemetry-speed-val');
    const dfPctEl = document.getElementById('telemetry-downforce-pct');
    const dfFill = document.getElementById('telemetry-downforce-fill');
    const dragFill = document.getElementById('telemetry-drag-fill');

    if (dfEl) dfEl.textContent = `${downforce}`;
    if (dragEl) dragEl.textContent = drag;
    if (gfEl) gfEl.textContent = `${gforce} G`;
    if (rpmEl) rpmEl.textContent = `${rpm.toLocaleString()}`;
    if (speedVal) speedVal.textContent = `${this.speedKmH}`;
    if (dfPctEl) dfPctEl.textContent = `${downforcePct}%`;
    if (dfFill) dfFill.style.width = `${downforcePct}%`;
    if (dragFill) dragFill.style.width = `${Math.min(100, Math.round(parseFloat(drag) * 100))}%`;
  }

  createStreamlines() {
    this.streamlines = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      const yFraction = (i + 0.5) / count;
      this.streamlines.push({
        yFrac: yFraction,
        offset: Math.random() * Math.PI * 2,
        speedFactor: 0.9 + Math.random() * 0.25,
        alpha: 0.2 + (Math.sin(yFraction * Math.PI) * 0.55)
      });
    }

    this.wakeParticles = [];
    for (let i = 0; i < 30; i++) {
      this.wakeParticles.push({
        x: this.width * 0.6 + Math.random() * (this.width * 0.38),
        y: this.height * 0.45 + (Math.random() - 0.5) * 80,
        vx: 3 + Math.random() * 4,
        vy: (Math.random() - 0.5) * 1.5,
        life: Math.random(),
        maxLife: 0.6 + Math.random() * 0.4
      });
    }
  }

  drawVehicleContour() {
    const cx = this.width * 0.48;
    const cy = this.height * 0.58;
    const scale = Math.min(this.width / 680, 1.1);

    this.ctx.save();
    this.ctx.translate(cx, cy);
    this.ctx.scale(scale, scale);

    // Glowing Chassis Shadow
    const shadowGrad = this.ctx.createRadialGradient(0, 35, 10, 0, 35, 160);
    shadowGrad.addColorStop(0, 'rgba(0, 98, 255, 0.22)');
    shadowGrad.addColorStop(1, 'rgba(0, 98, 255, 0)');
    this.ctx.fillStyle = shadowGrad;
    this.ctx.beginPath();
    this.ctx.ellipse(0, 35, 170, 30, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Vehicle Specific Vector Profile
    if (this.currentVehicle === 'kart') {
      this.drawGoKartProfile();
    } else if (this.currentVehicle === 'formula') {
      this.drawFormulaProfile();
    } else if (this.currentVehicle === 'baja') {
      this.drawBajaProfile();
    } else if (this.currentVehicle === 'drone') {
      this.drawDroneProfile();
    }

    this.ctx.restore();
  }

  drawGoKartProfile() {
    this.ctx.strokeStyle = '#0062FF';
    this.ctx.lineWidth = 2.5;
    this.ctx.fillStyle = 'rgba(0, 98, 255, 0.08)';

    // Nosecone & Sidepods
    this.ctx.beginPath();
    this.ctx.moveTo(-130, 22);
    this.ctx.lineTo(-85, -5);
    this.ctx.lineTo(-40, -10);
    this.ctx.lineTo(20, -14);
    this.ctx.lineTo(75, -8);
    this.ctx.lineTo(110, 12);
    this.ctx.lineTo(125, 22);
    this.ctx.lineTo(-130, 22);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    // Driver Roll Hoop & Helmet
    this.ctx.beginPath();
    this.ctx.arc(5, -28, 12, 0, Math.PI * 2);
    this.ctx.fillStyle = 'rgba(7, 19, 38, 0.85)';
    this.ctx.fill();
    this.ctx.strokeStyle = '#00D2FF';
    this.ctx.stroke();

    // Steering Column & Fairing
    this.ctx.beginPath();
    this.ctx.moveTo(-35, -10);
    this.ctx.lineTo(-10, -22);
    this.ctx.strokeStyle = '#64748B';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Wheels & Competition Vega Slicks
    this.ctx.fillStyle = '#0F172A';
    this.ctx.strokeStyle = '#0062FF';
    this.ctx.lineWidth = 2;

    // Front Wheel
    this.ctx.beginPath();
    this.ctx.ellipse(-90, 24, 18, 18, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();
    // Front Rim
    this.ctx.fillStyle = '#38BDF8';
    this.ctx.beginPath();
    this.ctx.arc(-90, 24, 7, 0, Math.PI * 2);
    this.ctx.fill();

    // Rear Wheel
    this.ctx.fillStyle = '#0F172A';
    this.ctx.beginPath();
    this.ctx.ellipse(85, 22, 22, 22, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();
    // Rear Rim
    this.ctx.fillStyle = '#38BDF8';
    this.ctx.beginPath();
    this.ctx.arc(85, 22, 9, 0, Math.PI * 2);
    this.ctx.fill();

    // Rear Spoiler / Bumper Bar
    this.ctx.strokeStyle = '#0062FF';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(95, 0);
    this.ctx.lineTo(135, -6);
    this.ctx.stroke();
  }

  drawFormulaProfile() {
    this.ctx.strokeStyle = '#0062FF';
    this.ctx.lineWidth = 2.5;
    this.ctx.fillStyle = 'rgba(0, 98, 255, 0.08)';

    // Formula Front Wing (Multi-element downforce)
    this.ctx.beginPath();
    this.ctx.moveTo(-160, 24);
    this.ctx.lineTo(-125, 20);
    this.ctx.lineTo(-120, 10);
    this.ctx.lineTo(-155, 12);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    // Monocoque Chassis
    this.ctx.beginPath();
    this.ctx.moveTo(-125, 20);
    this.ctx.lineTo(-65, 0);
    this.ctx.lineTo(-10, -14);
    this.ctx.lineTo(40, -18);
    this.ctx.lineTo(85, -12);
    this.ctx.lineTo(135, 15);
    this.ctx.lineTo(135, 24);
    this.ctx.lineTo(-125, 24);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    // Airbox & Roll Structure
    this.ctx.beginPath();
    this.ctx.moveTo(0, -15);
    this.ctx.lineTo(25, -45);
    this.ctx.lineTo(45, -42);
    this.ctx.lineTo(60, -15);
    this.ctx.strokeStyle = '#0062FF';
    this.ctx.stroke();

    // High Downforce Rear Wing
    this.ctx.beginPath();
    this.ctx.moveTo(110, 0);
    this.ctx.lineTo(135, -45);
    this.ctx.lineTo(165, -45);
    this.ctx.lineTo(165, -35);
    this.ctx.lineTo(130, -35);
    this.ctx.stroke();

    // Wheels
    this.ctx.fillStyle = '#0F172A';
    this.ctx.strokeStyle = '#00D2FF';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.ellipse(-95, 22, 20, 20, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.ellipse(105, 22, 24, 24, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();
  }

  drawBajaProfile() {
    this.ctx.strokeStyle = '#0284C7';
    this.ctx.lineWidth = 2.5;

    // Roll Cage Spaceframe (Tubular Chromoly)
    this.ctx.beginPath();
    this.ctx.moveTo(-100, 15);
    this.ctx.lineTo(-65, -10);
    this.ctx.lineTo(-20, -50);
    this.ctx.lineTo(35, -50);
    this.ctx.lineTo(75, -20);
    this.ctx.lineTo(95, 10);
    this.ctx.lineTo(-100, 15);
    this.ctx.stroke();

    // Internal Bracing
    this.ctx.beginPath();
    this.ctx.moveTo(-20, -50);
    this.ctx.lineTo(35, 10);
    this.ctx.moveTo(35, -50);
    this.ctx.lineTo(-20, 10);
    this.ctx.strokeStyle = '#64748B';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    // Long Travel Fox Shocks (High Ground Clearance)
    this.ctx.fillStyle = '#0F172A';
    this.ctx.strokeStyle = '#F59E0B';
    this.ctx.lineWidth = 3;

    // Front Rugged ATV Tire
    this.ctx.beginPath();
    this.ctx.ellipse(-85, 24, 26, 26, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // Rear Rugged ATV Tire
    this.ctx.beginPath();
    this.ctx.ellipse(80, 24, 28, 28, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();
  }

  drawDroneProfile() {
    this.ctx.strokeStyle = '#6366F1';
    this.ctx.lineWidth = 2.5;
    this.ctx.fillStyle = 'rgba(99, 102, 241, 0.1)';

    // Central Avionics Fuselage
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, 45, 18, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // Quad Rotor Carbon Arms
    this.ctx.beginPath();
    this.ctx.moveTo(-85, -8);
    this.ctx.lineTo(85, -8);
    this.ctx.moveTo(-75, 12);
    this.ctx.lineTo(75, 12);
    this.ctx.stroke();

    // Spinning Rotors (Blur arcs)
    const rotorSpin = this.time * 25;
    this.ctx.strokeStyle = '#38BDF8';
    this.ctx.lineWidth = 1.8;

    [-85, -35, 35, 85].forEach(x => {
      this.ctx.beginPath();
      this.ctx.ellipse(x, -16, 24, 4, 0, 0, Math.PI * 2);
      this.ctx.stroke();
    });

    // Optical Gimbal & LiDAR Sensor array
    this.ctx.beginPath();
    this.ctx.arc(0, 18, 10, 0, Math.PI);
    this.ctx.fillStyle = '#38BDF8';
    this.ctx.fill();

    // Downward LiDAR conical scan beam
    const scanGrad = this.ctx.createLinearGradient(0, 25, 0, 95);
    scanGrad.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
    scanGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    this.ctx.fillStyle = scanGrad;
    this.ctx.beginPath();
    this.ctx.moveTo(0, 25);
    this.ctx.lineTo(-45, 95);
    this.ctx.lineTo(45, 95);
    this.ctx.closePath();
    this.ctx.fill();
  }

  start() {
    if (this.animId) cancelAnimationFrame(this.animId);
    const speedRatio = () => this.speedKmH / 100;

    const render = () => {
      this.time += 0.02 * speedRatio();
      this.ctx.clearRect(0, 0, this.width, this.height);

      // Clean Tech Background Grid
      this.ctx.strokeStyle = 'rgba(0, 98, 255, 0.04)';
      this.ctx.lineWidth = 1;
      const step = 48;
      for (let x = 0; x < this.width; x += step) {
        this.ctx.beginPath();
        this.ctx.moveTo(x, 0);
        this.ctx.lineTo(x, this.height);
        this.ctx.stroke();
      }
      for (let y = 0; y < this.height; y += step) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, y);
        this.ctx.lineTo(this.width, y);
        this.ctx.stroke();
      }

      // Wind Tunnel Boundary Flow Velocity Curves
      const cx = this.width * 0.48;
      const cy = this.height * 0.58;
      const vSpeed = 4 * speedRatio();

      this.streamlines.forEach((stream, index) => {
        const streamY = stream.yFrac * this.height;
        this.ctx.beginPath();
        let started = false;

        for (let x = 0; x <= this.width; x += 16) {
          let y = streamY;

          // Compute aerodynamic deflection over vehicle profile
          const dx = x - cx;
          const distFromCenter = Math.abs(dx);

          if (distFromCenter < 180) {
            const influence = Math.cos((dx / 180) * (Math.PI / 2));
            // Top streams deflect upwards, bottom streams flow smoothly below chassis
            if (streamY < cy) {
              const heightOffset = Math.sin((streamY / cy) * (Math.PI / 2));
              y -= influence * (38 * heightOffset);
            } else if (streamY >= cy && streamY < cy + 40) {
              // Venturi ground effect acceleration underfloor
              y += influence * 8;
            }
          }

          // Subtle harmonic wave
          y += Math.sin(x * 0.008 + this.time * 2 + stream.offset) * 3;

          if (!started) {
            this.ctx.moveTo(x, y);
            started = true;
          } else {
            this.ctx.lineTo(x, y);
          }
        }

        const streamGradient = this.ctx.createLinearGradient(0, 0, this.width, 0);
        streamGradient.addColorStop(0, `rgba(0, 98, 255, 0)`);
        streamGradient.addColorStop(0.35, `rgba(0, 98, 255, ${stream.alpha * 0.5})`);
        streamGradient.addColorStop(0.5, `rgba(0, 210, 255, ${stream.alpha})`);
        streamGradient.addColorStop(0.7, `rgba(0, 160, 255, ${stream.alpha * 0.8})`);
        streamGradient.addColorStop(1, `rgba(0, 98, 255, 0)`);

        this.ctx.strokeStyle = streamGradient;
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();
      });

      // Draw Vehicle CAD silhouette in center
      this.drawVehicleContour();

      // Draw Aerodynamic Wake Vortices Behind Vehicle
      this.ctx.fillStyle = 'rgba(0, 210, 255, 0.4)';
      this.wakeParticles.forEach(wp => {
        wp.x += wp.vx * speedRatio();
        wp.y += wp.vy + Math.sin(this.time * 5 + wp.x * 0.05) * 0.8;
        wp.life += 0.015;

        if (wp.life > wp.maxLife || wp.x > this.width) {
          wp.x = cx + 80 + Math.random() * 40;
          wp.y = cy - 20 + (Math.random() - 0.5) * 50;
          wp.life = 0;
        }

        const opacity = (1 - (wp.life / wp.maxLife)) * 0.6;
        this.ctx.fillStyle = `rgba(0, 210, 255, ${opacity})`;
        this.ctx.beginPath();
        this.ctx.arc(wp.x, wp.y, 2, 0, Math.PI * 2);
        this.ctx.fill();
      });

      // Digital Apex Crosshairs
      this.ctx.strokeStyle = 'rgba(0, 98, 255, 0.3)';
      this.ctx.lineWidth = 1;
      this.ctx.setLineDash([4, 4]);
      this.ctx.beginPath();
      this.ctx.moveTo(cx, cy - 80);
      this.ctx.lineTo(cx, cy + 60);
      this.ctx.moveTo(cx - 140, cy);
      this.ctx.lineTo(cx + 140, cy);
      this.ctx.stroke();
      this.ctx.setLineDash([]);

      this.animId = requestAnimationFrame(render);
    };

    render();
  }
}

// Global visualizer instances
let heroAerodynamics = null;
let telemetryVisualizer = null;

function initAerodynamicsVisualizer() {
  if (document.getElementById('hero-aerodynamics-canvas')) {
    if (!heroAerodynamics) {
      heroAerodynamics = new HeroAerodynamicsEngine('hero-aerodynamics-canvas');
      window.heroAerodynamics = heroAerodynamics;
    } else {
      heroAerodynamics.resize();
    }
  }

  if (document.getElementById('home-telemetry-canvas')) {
    if (!telemetryVisualizer) {
      telemetryVisualizer = new TelemetryVisualizerEngine('home-telemetry-canvas');
      window.telemetryVisualizer = telemetryVisualizer;
    } else {
      telemetryVisualizer.resize();
    }
  }
}

function switchTelemetryVehicle(vehicleType) {
  document.querySelectorAll('.telemetry-tab-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('onclick')?.includes(`'${vehicleType}'`)) {
      btn.classList.add('active');
    }
  });

  if (telemetryVisualizer) {
    telemetryVisualizer.setVehicle(vehicleType);
  }
}

function updateTelemetrySpeed(speedVal) {
  if (telemetryVisualizer) {
    telemetryVisualizer.setSpeed(speedVal);
  }
}

window.initAerodynamicsVisualizer = initAerodynamicsVisualizer;
window.switchTelemetryVehicle = switchTelemetryVehicle;
window.updateTelemetrySpeed = updateTelemetrySpeed;

// Auto-boot when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAerodynamicsVisualizer);
} else {
  initAerodynamicsVisualizer();
}

