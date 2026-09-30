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
    if (window.ResizeObserver && this.canvas && this.canvas.parentElement) {
      new ResizeObserver(() => this.resize()).observe(this.canvas.parentElement);
    }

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
    this.width = parent ? Math.max(parent.offsetWidth, window.innerWidth) : window.innerWidth;
    this.height = parent ? Math.max(parent.offsetHeight, 480) : 540;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.ctx.scale(dpr, dpr);

    this.setupStreamlines();
  }

  setupStreamlines() {
    this.streamlines = [];
    this.particles = [];

    // Horizontal baseline stream heights (dense laminar CFD flow across entire screen)
    const lineCount = Math.floor(this.height / 22);
    for (let i = 0; i < lineCount; i++) {
      const baseY = (i + 0.5) * (this.height / lineCount);
      this.streamlines.push({
        baseY,
        frequency: 0.0028 + Math.random() * 0.0035,
        amplitude: 15 + Math.random() * 22,
        speed: 0.0022 + Math.random() * 0.0025,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + (Math.sin((i / lineCount) * Math.PI) * 0.45)
      });
    }

    // High velocity aerodynamic tracer particles across 100% width
    const particleCount = Math.min(85, Math.max(35, Math.floor(this.width / 16)));
    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * (this.width + 100) - 50,
        y: Math.random() * this.height,
        length: 36 + Math.random() * 65,
        speed: 3.2 + Math.random() * 4.6,
        size: 2.2 + Math.random() * 2.0,
        alpha: 0.65 + Math.random() * 0.35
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
      this.ctx.strokeStyle = 'rgba(0, 98, 255, 0.07)';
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

      // Draw aerodynamic streamlines across full width (no cutoff on right side)
      this.streamlines.forEach((line, lineIdx) => {
        this.ctx.beginPath();
        let started = false;

        for (let x = -20; x <= this.width + 20; x += 14) {
          let y = line.baseY + Math.sin(x * line.frequency + time * 3 + line.phase) * line.amplitude;

          // Organic deflection around mouse cursor (Fluid boundary layer)
          if (this.mouse.active) {
            const dx = x - this.mouse.x;
            const dy = y - this.mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < this.mouse.radius) {
              const force = (1 - dist / this.mouse.radius);
              const pushY = (dy < 0 ? -1 : 1) * force * 52;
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

        // Full-width gradient: vibrant from 0% left edge to 100% right edge
        const gradient = this.ctx.createLinearGradient(0, 0, this.width, 0);
        gradient.addColorStop(0, `rgba(0, 98, 255, 0.15)`);
        gradient.addColorStop(0.18, `rgba(0, 98, 255, ${line.alpha * 0.95})`);
        gradient.addColorStop(0.50, `rgba(0, 210, 255, ${line.alpha * 1.35})`);
        gradient.addColorStop(0.80, `rgba(0, 160, 255, ${line.alpha * 1.20})`);
        gradient.addColorStop(1.0, `rgba(0, 210, 255, ${line.alpha * 0.90})`);

        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = lineIdx % 3 === 0 ? 2.2 : 1.6;
        this.ctx.stroke();
      });

      // Update & render velocity tracer streaks across 100% width
      this.particles.forEach(p => {
        p.x += p.speed;
        if (p.x - p.length > this.width + 60) {
          p.x = -p.length - 20;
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
            currentY += (dy < 0 ? -1 : 1) * force * 38;
          }
        }

        const streakGrad = this.ctx.createLinearGradient(p.x - p.length, currentY, p.x, currentY);
        streakGrad.addColorStop(0, `rgba(0, 98, 255, 0)`);
        streakGrad.addColorStop(0.45, `rgba(0, 140, 255, ${p.alpha * 0.85})`);
        streakGrad.addColorStop(0.85, `rgba(0, 220, 255, ${p.alpha})`);
        streakGrad.addColorStop(1, `#FFFFFF`);

        this.ctx.strokeStyle = streakGrad;
        this.ctx.lineWidth = p.size;
        this.ctx.lineCap = 'round';
        this.ctx.beginPath();
        this.ctx.moveTo(p.x - p.length, currentY);
        this.ctx.lineTo(p.x, currentY);
        this.ctx.stroke();

        // Glowing particle head with cyan aura
        this.ctx.fillStyle = '#00F0FF';
        this.ctx.beginPath();
        this.ctx.arc(p.x, currentY, p.size * 1.35, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.arc(p.x, currentY, p.size * 0.75, 0, Math.PI * 2);
        this.ctx.fill();
      });

      // Draw subtle telemetry crosshair near mouse if active
      if (this.mouse.active && this.mouse.x > 0 && this.mouse.x < this.width) {
        this.ctx.strokeStyle = 'rgba(0, 140, 255, 0.75)';
        this.ctx.lineWidth = 1.25;
        const size = 12;
        this.ctx.beginPath();
        this.ctx.moveTo(this.mouse.x - size, this.mouse.y);
        this.ctx.lineTo(this.mouse.x + size, this.mouse.y);
        this.ctx.moveTo(this.mouse.x, this.mouse.y - size);
        this.ctx.lineTo(this.mouse.x, this.mouse.y + size);
        this.ctx.stroke();

        this.ctx.font = '10px "JetBrains Mono", monospace';
        this.ctx.fillStyle = '#0062FF';
        this.ctx.fillText(`AIRFLOW: 34.2 m/s | P: 101.4 kPa [OPTIMAL]`, this.mouse.x + 16, this.mouse.y - 12);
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
    if (window.ResizeObserver && this.canvas && this.canvas.parentElement) {
      new ResizeObserver(() => this.resize()).observe(this.canvas.parentElement);
    }
    this.createStreamlines();
    this.start();
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    this.width = parent ? parent.offsetWidth : 800;
    this.height = parent ? Math.max(parent.offsetHeight, 340) : 440;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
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

// 3. GLOBAL AMBIENT CAD BLUEPRINT & TELEMETRY SENSOR NETWORK (Blends across ALL pages)
class GlobalAmbientEngineeringEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.mouse = { x: -1000, y: -1000, active: false, radius: 180 };
    this.nodes = [];
    this.pulses = [];
    this.animId = null;
    this.time = 0;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.active = true;
    });

    window.addEventListener('mouseleave', () => {
      this.mouse.active = false;
      this.mouse.x = -1000;
      this.mouse.y = -1000;
    });

    this.createNodes();
    this.start();
  }

  resize() {
    if (!this.canvas) return;
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
    this.ctx.scale(dpr, dpr);

    this.createNodes();
  }

  createNodes() {
    this.nodes = [];
    const count = Math.min(65, Math.max(35, Math.floor((this.width * this.height) / 24000)));
    const channels = ['ECU-01', 'AERO-F', 'G-LAT', 'RPM-HI', 'CAN-BUS', 'THROTTLE', 'POT-R', 'DIFF-LK', 'VOLTS'];

    for (let i = 0; i < count; i++) {
      this.nodes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        baseRadius: 2.8 + Math.random() * 2.2,
        alpha: 0.45 + Math.random() * 0.45,
        pulseOffset: Math.random() * Math.PI * 2,
        channel: channels[i % channels.length]
      });
    }

    this.pulses = [];
  }

  start() {
    if (this.animId) cancelAnimationFrame(this.animId);

    const render = () => {
      this.time += 0.016;
      this.ctx.clearRect(0, 0, this.width, this.height);

      // --- LAYER 1: CAD Blueprint Dot Matrix & Calibration Crosshairs ---
      const gridSize = 64;
      for (let x = 0; x < this.width; x += gridSize) {
        for (let y = 0; y < this.height; y += gridSize) {
          const dx = this.mouse.x - x;
          const dy = this.mouse.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (this.mouse.active && dist < this.mouse.radius) {
            const intensity = (1 - dist / this.mouse.radius);
            this.ctx.fillStyle = `rgba(0, 140, 255, ${0.14 + intensity * 0.45})`;
            this.ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
          } else {
            this.ctx.fillStyle = 'rgba(0, 98, 255, 0.12)';
            this.ctx.fillRect(x - 1, y - 1, 2, 2);
          }
        }
      }

      // Major CAD calibration crosshairs every 192px
      const majorGrid = 192;
      this.ctx.strokeStyle = 'rgba(0, 98, 255, 0.22)';
      this.ctx.lineWidth = 1.2;
      for (let x = 48; x < this.width; x += majorGrid) {
        for (let y = 48; y < this.height; y += majorGrid) {
          const crossSize = 7;
          this.ctx.beginPath();
          this.ctx.moveTo(x - crossSize, y);
          this.ctx.lineTo(x + crossSize, y);
          this.ctx.moveTo(x, y - crossSize);
          this.ctx.lineTo(x, y + crossSize);
          this.ctx.stroke();
        }
      }

      // Interactive mouse aura & telemetry coordinates
      if (this.mouse.active && this.mouse.x > 0 && this.mouse.y > 0) {
        const auraGrad = this.ctx.createRadialGradient(
          this.mouse.x, this.mouse.y, 8,
          this.mouse.x, this.mouse.y, this.mouse.radius
        );
        auraGrad.addColorStop(0, 'rgba(0, 163, 255, 0.20)');
        auraGrad.addColorStop(0.5, 'rgba(0, 98, 255, 0.08)');
        auraGrad.addColorStop(1, 'rgba(0, 98, 255, 0)');
        this.ctx.fillStyle = auraGrad;
        this.ctx.beginPath();
        this.ctx.arc(this.mouse.x, this.mouse.y, this.mouse.radius, 0, Math.PI * 2);
        this.ctx.fill();

        // High-tech reticle around cursor
        this.ctx.strokeStyle = 'rgba(0, 140, 255, 0.65)';
        this.ctx.lineWidth = 1.25;
        this.ctx.beginPath();
        this.ctx.arc(this.mouse.x, this.mouse.y, 12, 0, Math.PI * 2);
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.arc(this.mouse.x, this.mouse.y, 2.5, 0, Math.PI * 2);
        this.ctx.fillStyle = '#00D2FF';
        this.ctx.fill();

        // Sleek telemetry chip badge
        const badgeText = `TELEMETRY // X:${Math.round(this.mouse.x)} Y:${Math.round(this.mouse.y)} [100Hz LIVE]`;
        this.ctx.font = '10px "JetBrains Mono", monospace';
        const txtWidth = this.ctx.measureText(badgeText).width;
        
        this.ctx.fillStyle = 'rgba(11, 25, 48, 0.88)';
        this.ctx.strokeStyle = 'rgba(0, 210, 255, 0.55)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        if (this.ctx.roundRect) {
          this.ctx.roundRect(this.mouse.x + 16, this.mouse.y - 18, txtWidth + 14, 22, 4);
        } else {
          this.ctx.rect(this.mouse.x + 16, this.mouse.y - 18, txtWidth + 14, 22);
        }
        this.ctx.fill();
        this.ctx.stroke();

        this.ctx.fillStyle = '#00D2FF';
        this.ctx.fillText(badgeText, this.mouse.x + 23, this.mouse.y - 3);
      }

      // --- LAYER 2: Digital Twin Telemetry Node Network ---
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -15) n.x = this.width + 15;
        if (n.x > this.width + 15) n.x = -15;
        if (n.y < -15) n.y = this.height + 15;
        if (n.y > this.height + 15) n.y = -15;

        if (this.mouse.active) {
          const mdx = n.x - this.mouse.x;
          const mdy = n.y - this.mouse.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 160 && mdist > 1) {
            const push = (1 - mdist / 160) * 1.2;
            n.x += (mdx / mdist) * push;
            n.y += (mdy / mdist) * push;
          }
        }

        const pulse = Math.sin(this.time * 2.5 + n.pulseOffset) * 0.5 + 0.5;
        const currentAlpha = n.alpha * (0.8 + pulse * 0.4);

        // Outer soft halo
        this.ctx.fillStyle = `rgba(0, 98, 255, ${currentAlpha * 0.28})`;
        this.ctx.beginPath();
        this.ctx.arc(n.x, n.y, n.baseRadius + 4, 0, Math.PI * 2);
        this.ctx.fill();

        // Node core
        this.ctx.fillStyle = `rgba(0, 180, 255, ${currentAlpha})`;
        this.ctx.beginPath();
        this.ctx.arc(n.x, n.y, n.baseRadius, 0, Math.PI * 2);
        this.ctx.fill();

        // Pinpoint highlight
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.arc(n.x, n.y, 1.2, 0, Math.PI * 2);
        this.ctx.fill();

        // Telemetry channel label on every 2nd node
        if (i % 2 === 0) {
          this.ctx.font = '8px "JetBrains Mono", monospace';
          this.ctx.fillStyle = `rgba(0, 98, 255, ${0.45 + pulse * 0.25})`;
          this.ctx.fillText(n.channel, n.x + n.baseRadius + 4, n.y + 3);
        }

        // Connect nearby nodes
        for (let j = i + 1; j < this.nodes.length; j++) {
          const n2 = this.nodes[j];
          const dx = n.x - n2.x;
          const dy = n.y - n2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = 145;

          if (dist < maxDist) {
            let lineAlpha = (1 - dist / maxDist) * 0.28;

            // Brighten links near cursor
            if (this.mouse.active) {
              const midX = (n.x + n2.x) / 2;
              const midY = (n.y + n2.y) / 2;
              const cdist = Math.sqrt(Math.pow(midX - this.mouse.x, 2) + Math.pow(midY - this.mouse.y, 2));
              if (cdist < 130) {
                lineAlpha = Math.min(0.85, lineAlpha + (1 - cdist / 130) * 0.45);
              }
            }

            this.ctx.strokeStyle = `rgba(0, 110, 255, ${lineAlpha})`;
            this.ctx.lineWidth = 1.25;
            this.ctx.beginPath();
            this.ctx.moveTo(n.x, n.y);
            this.ctx.lineTo(n2.x, n2.y);
            this.ctx.stroke();

            // Spawn active CAN-bus data packets
            if (Math.random() < 0.0025 && this.pulses.length < 14) {
              this.pulses.push({
                x1: n.x, y1: n.y,
                x2: n2.x, y2: n2.y,
                progress: 0,
                speed: 0.035 + Math.random() * 0.03
              });
            }
          }
        }
      }

      // Draw active packet pulses
      for (let pIdx = this.pulses.length - 1; pIdx >= 0; pIdx--) {
        const p = this.pulses[pIdx];
        p.progress += p.speed;
        if (p.progress >= 1) {
          this.pulses.splice(pIdx, 1);
          continue;
        }

        const px = p.x1 + (p.x2 - p.x1) * p.progress;
        const py = p.y1 + (p.y2 - p.y1) * p.progress;

        this.ctx.fillStyle = '#00F0FF';
        this.ctx.beginPath();
        this.ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        this.ctx.fill();
      }

      // --- LAYER 3: Dual-Channel Race Telemetry Waveform (Bottom Viewport) ---
      const ribbonY = this.height - 20;

      // Channel 1: Cyan Throttle Waveform
      this.ctx.strokeStyle = 'rgba(0, 210, 255, 0.70)';
      this.ctx.lineWidth = 1.75;
      this.ctx.beginPath();

      const step = 16;
      for (let x = 0; x < this.width; x += step) {
        const wave = Math.sin((x * 0.012) + (this.time * 3.2)) * 7;
        const wave2 = Math.cos((x * 0.024) - (this.time * 2.0)) * 4;
        const y = ribbonY + wave + wave2;
        if (x === 0) this.ctx.moveTo(x, y);
        else this.ctx.lineTo(x, y);
      }
      this.ctx.stroke();

      // Channel 2: Royal Blue Lateral-G Waveform
      this.ctx.strokeStyle = 'rgba(0, 98, 255, 0.45)';
      this.ctx.lineWidth = 1.25;
      this.ctx.beginPath();
      for (let x = 0; x < this.width; x += step) {
        const wave = Math.sin((x * 0.008) - (this.time * 2.2)) * 5;
        const y = (ribbonY + 4) + wave;
        if (x === 0) this.ctx.moveTo(x, y);
        else this.ctx.lineTo(x, y);
      }
      this.ctx.stroke();

      // Telemetry Channel Watermark
      this.ctx.font = '8px "JetBrains Mono", monospace';
      this.ctx.fillStyle = 'rgba(0, 98, 255, 0.55)';
      this.ctx.fillText('▲ CHASSIS TELEMETRY BUS // 120Hz MoTeC DATA STREAM', 18, this.height - 6);

      this.animId = requestAnimationFrame(render);
    };

    render();
  }

  stop() {
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}

// Global visualizer instances
let heroAerodynamics = null;
let telemetryVisualizer = null;
let globalAmbientVisualizer = null;

function initAerodynamicsVisualizer() {
  // Global ambient engineering canvas (active across ALL views)
  if (document.getElementById('global-ambient-canvas')) {
    if (!globalAmbientVisualizer) {
      globalAmbientVisualizer = new GlobalAmbientEngineeringEngine('global-ambient-canvas');
      window.globalAmbientVisualizer = globalAmbientVisualizer;
    } else {
      globalAmbientVisualizer.resize();
    }
  }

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

