/* ============================================================
   LUMINAX — Hybrid Solar-Wind Streetlight
   script.js  |  GALACTIC EDITION — All interactivity & data
   ============================================================ */

'use strict';

/* =========================================================
   1. STAR FIELD — Canvas-based twinkling + shooting stars
   ========================================================= */
(function initStarField() {
  const canvas = document.getElementById('stars-canvas');
  const ctx    = canvas.getContext('2d');
  let stars    = [];
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildStars();
  }

  function buildStars() {
    stars = [];
    const count = Math.floor((W * H) / 4000);   // density scales with viewport
    for (let i = 0; i < count; i++) {
      stars.push({
        x:       Math.random() * W,
        y:       Math.random() * H,
        r:       Math.random() * 1.8 + 0.2,
        phase:   Math.random() * Math.PI * 2,
        speed:   Math.random() * 0.006 + 0.001,
        // some stars have colour tints
        hue:     Math.random() < 0.15
                   ? (Math.random() < 0.5 ? '200,220,255' : '255,220,150')
                   : '220,235,255',
      });
    }
  }

  function drawStars() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.phase += s.speed;
      const alpha = 0.25 + 0.75 * ((Math.sin(s.phase) + 1) / 2);
      // tiny glow for bigger stars
      if (s.r > 1.2) {
        const grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 3);
        grd.addColorStop(0,   `rgba(${s.hue},${alpha * 0.5})`);
        grd.addColorStop(1,   `rgba(${s.hue},0)`);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.hue},${alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(drawStars);
  }

  window.addEventListener('resize', resize);
  resize();
  drawStars();
})();

/* =========================================================
   2. SHOOTING STARS
   ========================================================= */
(function initShootingStars() {
  function spawnShootingStar() {
    const el = document.createElement('div');
    el.className = 'shooting-star';
    const topPct   = Math.random() * 60;
    const rightPct = Math.random() * 80;
    const dur      = 0.6 + Math.random() * 0.8;
    el.style.cssText = `
      top:${topPct}vh; right:${rightPct}vw;
      animation-duration:${dur}s;
      width:${120 + Math.random() * 140}px;
      opacity:${0.5 + Math.random() * 0.5};
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000 + 100);
  }

  // staggered spawns
  setInterval(spawnShootingStar, 2800);
  setTimeout(() => setInterval(spawnShootingStar, 4200), 1400);
})();

/* =========================================================
   3. AURORA LAYER
   ========================================================= */
(function addAurora() {
  const aurora = document.createElement('div');
  aurora.className = 'aurora';
  document.body.prepend(aurora);
})();

/* =========================================================
   4. MATERIALS DATA
   ========================================================= */
const MATERIALS = [
  // ── A. Solar Power ──────────────────────────────────────
  {
    cat: 'solar', catLabel: 'A · Solar Power', emoji: '🌞',
    name: '150W Solar Panel',
    spec: '150 Watts · 12V Monocrystalline · η ≈ 21%',
    desc: 'The primary energy harvester. Converts sunlight (photons) into direct current (DC) electricity via the photovoltaic effect. Monocrystalline silicon cells deliver the highest efficiency per square metre of any commercial panel type.',
    role: 'Generates up to 150 W of clean DC electricity from sunlight. It is the single largest power contributor to LUMINAX, charging the battery throughout the day and directly powering the charge controller during peak sun hours.'
  },
  {
    cat: 'solar', catLabel: 'A · Solar Power', emoji: '🔩',
    name: 'Solar Panel Mounting Frame',
    spec: 'Rotating Type · Hot-dip Galvanised Steel',
    desc: 'A rigid galvanised-steel frame that holds the solar panel securely while allowing rotational movement. The rotating design is essential for interfacing with the Arduino solar-tracking subsystem.',
    role: 'Physically supports the 150 W panel at the top of the LUMINAX pole and enables the servo-driven single-axis rotation, boosting daily energy harvest by up to 35 % compared to a fixed-tilt mount.'
  },
  {
    cat: 'solar', catLabel: 'A · Solar Power', emoji: '🔌',
    name: 'MC4 Connectors',
    spec: 'Pair · IP67 Weatherproof · 30A rated',
    desc: 'Industry-standard push-and-lock solar connectors. Polarised design prevents reverse-polarity wiring errors; UV-stabilised nylon housing survives decades of outdoor exposure without cracking.',
    role: 'Create the safe, weatherproof electrical joint between the solar panel output leads and the DC cable running down the pole — keeping moisture and dust out of the connection permanently.'
  },
  {
    cat: 'solar', catLabel: 'A · Solar Power', emoji: '🔴',
    name: 'Solar DC Cable',
    spec: 'Red & Black · 4 mm² or 6 mm² · PV1-F rated',
    desc: 'Dedicated solar-rated double-insulated cables (red = +ve, black = −ve) engineered to carry high DC currents outdoors. UV-resistant outer sheath and tinned copper conductors prevent corrosion.',
    role: 'Carries the solar-generated current from the panel down the pole to the charge controller. The colour-coding is a critical safety feature — a reversed polarity connection could destroy the controller instantly.'
  },
  {
    cat: 'solar', catLabel: 'A · Solar Power', emoji: '🔒',
    name: 'DC Isolator Switch',
    spec: 'Optional · 20 A · 250 V DC · IP65',
    desc: 'A heavy-duty DC-rated disconnect switch that allows the solar circuit to be safely broken for maintenance without touching live terminals. Unlike AC switches, this is rated for the arcing behaviour of DC.',
    role: 'Safety device — lets a technician completely de-energise the solar panel circuit before opening any enclosure or touching wiring, preventing arc flash or electric shock during servicing.'
  },

  // ── B. Wind Turbine ─────────────────────────────────────
  {
    cat: 'wind', catLabel: 'B · Wind Turbine', emoji: '⚙️',
    name: 'DC Motor / Alternator',
    spec: '12 V – 24 V · Permanent Magnet · ≥500 RPM',
    desc: 'A permanent-magnet DC motor repurposed as a generator (alternator). When external force spins the shaft, the rotating magnets induce a voltage in the stator windings — converting mechanical kinetic energy directly into electricity.',
    role: 'The electromechanical heart of the wind turbine subsystem. Transforms blade rotation into electrical energy that — after rectification — charges the battery whenever wind is present, day or night.'
  },
  {
    cat: 'wind', catLabel: 'B · Wind Turbine', emoji: '🌀',
    name: 'PVC Pipe Blades (DIY)',
    spec: '3-blade · PVC Schedule 40 · hand-carved airfoil',
    desc: 'Curved blades cut from thick-wall PVC pipe sections and shaped into an airfoil cross-section. The pressure differential above and below each blade in moving air creates lift, spinning the hub — the same principle as aircraft wings.',
    role: 'Capture the kinetic energy of the wind and convert it to torque on the motor shaft. Blade pitch, span, and number of blades directly determine how much power the turbine extracts from any given wind speed.'
  },
  {
    cat: 'wind', catLabel: 'B · Wind Turbine', emoji: '🔵',
    name: 'Turbine Hub and Bearings',
    spec: 'Steel Hub · Sealed Ball Bearings · weatherproof',
    desc: 'The central hub clamps the three blades at equal 120° spacing and connects to the motor shaft. Sealed ball bearings carry the full radial and axial loads of the spinning assembly with minimal friction even in rain or dust.',
    role: 'The mechanical pivot of the entire wind turbine. Low-friction bearings allow startup in near-calm winds and eliminate the energy losses that would prevent battery charging in light-breeze conditions.'
  },
  {
    cat: 'wind', catLabel: 'B · Wind Turbine', emoji: '⚡',
    name: 'Bridge Rectifier',
    spec: 'KBPC4010 · 40 A · 400 V · Full-wave',
    desc: 'Four power diodes arranged in a bridge configuration perform full-wave rectification — converting the alternating current (AC) output of the spinning alternator into pulsating direct current (DC) that can flow into the battery.',
    role: 'An absolutely critical conversion stage. Without rectification the AC output of the turbine would oscillate positive and negative and could never charge the battery. Every watt the wind generates must pass through this component.'
  },
  {
    cat: 'wind', catLabel: 'B · Wind Turbine', emoji: '🔥',
    name: 'Dump Load Resistor',
    spec: '12 V · 100 W – 200 W · Ceramic wirewound',
    desc: 'A high-wattage resistor that converts surplus electrical energy into heat safely. The charge controller switches it in when the battery reaches full charge, providing the turbine with a load to spin against and preventing dangerous over-speed.',
    role: 'Critical safety valve for the wind subsystem. A fully charged battery with no dump load forces the turbine to spin freely and unloaded — it overspeeds, produces runaway voltages, and can tear itself apart. This resistor prevents that.'
  },
  {
    cat: 'wind', catLabel: 'B · Wind Turbine', emoji: '🏗️',
    name: 'Turbine Mounting Bracket',
    spec: 'Hot-rolled steel · welded or bolted · M12 bolts',
    desc: 'A purpose-made bracket that attaches the turbine assembly to the main pole at a height where airflow is unobstructed. Designed to withstand the gyroscopic and vibration forces generated by a spinning turbine in high winds.',
    role: 'Structurally secures the wind generator at the optimal elevation on the LUMINAX pole, ensuring it faces into prevailing winds while being positioned to avoid turbulence from the solar panel or LED arm.'
  },
  {
    cat: 'wind', catLabel: 'B · Wind Turbine', emoji: '📐',
    name: 'Guy Wires / Support Wires',
    spec: '3 – 4 mm · Galvanised steel strand · 3 or 4 runs',
    desc: 'Tensioned steel wire ropes running from the pole at roughly two-thirds height to ground-level anchor stakes, forming a triangulated support structure. Hot-dip galvanised to resist corrosion for decades.',
    role: 'Prevent the pole from swaying or toppling under the combined wind loading of the solar panel, wind turbine, and LED arm. Especially critical during typhoons or sustained high-wind events.'
  },

  // ── C. Hybrid Charging & Storage ────────────────────────
  {
    cat: 'storage', catLabel: 'C · Hybrid Charging & Storage', emoji: '🖥️',
    name: 'Hybrid Solar–Wind Charge Controller',
    spec: '20 A – 30 A · 12 V / 24 V auto · MPPT or PWM',
    desc: 'A combined solar+wind charge controller accepts inputs from both energy sources simultaneously. It regulates charge current to protect the battery, provides load outputs for the LED and USB circuits, and controls the dump load relay for the wind turbine.',
    role: 'The intelligence hub of the entire LUMINAX electrical system. It merges, regulates, and distributes every watt from sun and wind — ensuring the battery is never overcharged, never over-discharged, and always supplying clean power to all loads.'
  },
  {
    cat: 'storage', catLabel: 'C · Hybrid Charging & Storage', emoji: '🔋',
    name: '12V 65Ah Deep Cycle Battery',
    spec: '12 V · 65 Ah · AGM sealed · Deep-cycle rated',
    desc: 'An Absorbent Glass Mat (AGM) deep-cycle battery engineered for repeated partial discharge and recharge — unlike car batteries which are damaged by deep discharge. AGM is sealed, spill-proof, and virtually maintenance-free.',
    role: 'Stores every joule harvested during the day and releases it through the night. At 12 V × 65 Ah = 780 Wh usable capacity (to 50% DOD), it delivers ≈ 390 Wh — enough for ≈ 8 – 10 hours of 40 W LED operation plus USB charging.'
  },
  {
    cat: 'storage', catLabel: 'C · Hybrid Charging & Storage', emoji: '🔴',
    name: 'Battery Cables',
    spec: 'Tinned copper · 4 AWG (25 mm²) · ultra-flexible',
    desc: 'Extra-flexible heavy-gauge tinned-copper cables with ring-terminal lugs, designed for the short but high-current runs between battery terminals and charge controller. Tinned conductors resist corrosion in humid climates.',
    role: 'Carry peak currents up to 30 A between the battery and controller. Undersized cables drop voltage as heat, reducing system efficiency — correct gauge is non-negotiable for both performance and fire safety.'
  },
  {
    cat: 'storage', catLabel: 'C · Hybrid Charging & Storage', emoji: '🛡️',
    name: 'Battery Fuse and Holder',
    spec: '40 A – 60 A · ANL or blade · waterproof holder',
    desc: 'An inline fuse installed in the positive battery cable within 15 cm of the battery terminal — the international standard for off-grid DC systems. The fuse element is rated to blow under fault conditions before wiring reaches dangerous temperatures.',
    role: 'The last line of defence against fire. In the event of a wiring fault or short circuit, this fuse sacrifices itself in milliseconds, breaking the circuit before the battery\'s enormous short-circuit current can ignite insulation or components.'
  },
  {
    cat: 'storage', catLabel: 'C · Hybrid Charging & Storage', emoji: '📦',
    name: 'Electrical Enclosure',
    spec: 'IP65 · ABS polymer or powder-coated steel · DIN rail',
    desc: 'A sealed junction box that houses the charge controller and mounts near the battery on the pole. IP65 rating guarantees total protection against dust ingress and water jets from any direction — fully outdoor-rated.',
    role: 'Shields the most expensive and sensitive electronics in LUMINAX from rain, insects, condensation, and UV degradation. Proper enclosure is the single biggest factor in system lifespan in a tropical climate.'
  },

  // ── D. LED Streetlight ───────────────────────────────────
  {
    cat: 'led', catLabel: 'D · LED Streetlight', emoji: '💡',
    name: '40–50W DC LED Flood / Street Light',
    spec: '40 – 50 W · 12 V DC · 4000 – 6500 K · 4500+ lm',
    desc: 'A high-lumen, long-life DC LED luminaire designed for outdoor street or flood lighting. No inverter required — operates directly from the 12 V battery. LED efficiency of 90 – 110 lm/W vastly outperforms older sodium-vapour or fluorescent streetlights.',
    role: 'The primary mission-critical output of LUMINAX. Illuminates roads, pathways, and public spaces all night from stored renewable energy. Running at 40 W it consumes only 1.3 Wh of battery per 2 minutes of operation.'
  },
  {
    cat: 'led', catLabel: 'D · LED Streetlight', emoji: '👁️',
    name: 'Photocell Day–Night Sensor',
    spec: '12 V DC · threshold ≈ 10 – 50 lux · SPDT relay',
    desc: 'A sealed cadmium-sulphide (CdS) or silicon photodiode sensor with integrated relay. Compares ambient light against a preset threshold and switches the LED circuit automatically — on at dusk, off at dawn.',
    role: 'Enables fully autonomous, zero-human-intervention operation. LUMINAX turns on the moment it gets dark and shuts off at sunrise every single day without a clock, timer, or manual switch. Also maximises battery reserve by preventing accidental daytime operation.'
  },
  {
    cat: 'led', catLabel: 'D · LED Streetlight', emoji: '🦾',
    name: 'Streetlight Mounting Arm / Bracket',
    spec: 'Steel arm · 0.5 – 1 m · angle-adjustable · galvanised',
    desc: 'A curved outreach arm that extends the LED luminaire laterally from the pole, positioning it over the road surface. Angle-adjustable at both the pole clamp and luminaire mount for optimal distribution of the light pattern.',
    role: 'Critical for effective street illumination — positions the LED directly above the road centre rather than at the pole edge, doubling usable light coverage and minimising dark zones between poles.'
  },

  // ── E. Public Charging Station ───────────────────────────
  {
    cat: 'usb', catLabel: 'E · Public Charging Station', emoji: '🔄',
    name: 'DC–DC Buck Converter',
    spec: '12 V in → 5 V out · 5 A – 10 A · 93 % efficiency',
    desc: 'A switch-mode step-down (buck) regulator. Uses a high-frequency switching transistor, inductor, and capacitor to efficiently reduce 12 V to a regulated 5 V DC with up to 93 % energy conversion efficiency — far better than linear regulators.',
    role: 'Provides the correct USB charging voltage (5 V) from the 12 V battery. Without this, connecting USB devices directly to the battery would deliver 12 V and instantly destroy them. The high efficiency means minimal battery power is wasted as heat.'
  },
  {
    cat: 'usb', catLabel: 'E · Public Charging Station', emoji: '📱',
    name: 'Dual USB Charging Module',
    spec: '2 × USB-A · 5 V · 2.4 A each · QC 2.0 compatible',
    desc: 'A compact USB charging board integrating two Type-A ports, each delivering up to 2.4 A (12 W) at 5 V — sufficient to fast-charge contemporary smartphones in 1 – 2 hours. Built-in short-circuit, overvoltage, and overtemperature protection.',
    role: 'Transforms LUMINAX from a streetlight into a public utility node. Any passerby can charge a phone, tablet, or portable device for free, powered entirely by harvested solar and wind energy — a tangible daily community benefit.'
  },
  {
    cat: 'usb', catLabel: 'E · Public Charging Station', emoji: '🏠',
    name: 'Waterproof Plastic Enclosure',
    spec: 'IP66 · polycarbonate · lockable · clear lid option',
    desc: 'A polycarbonate enclosure mounted on the smart bench that houses the USB module and buck converter. IP66 rating means it is completely protected against dust and powerful water jets. Often fitted with a hasp for anti-vandal padlocking.',
    role: 'Protects the USB charging electronics from rain, insects, and physical tampering. A clear lid version lets users see indicator LEDs inside without opening the enclosure, confirming charging availability before sitting down.'
  },
  {
    cat: 'usb', catLabel: 'E · Public Charging Station', emoji: '🛡️',
    name: 'USB Rubber Covers / Port Caps',
    spec: 'Silicone · push-fit · IP54 when capped',
    desc: 'Flexible silicone caps that snap over each USB-A port when not in use. They form a basic seal against rain, condensation, and insects entering the port housing — where even a small amount of moisture can bridge contacts and corrode the connector.',
    role: 'Extend the working life of the USB module. Port corrosion is the most common failure mode of outdoor USB stations in tropical climates; these inexpensive covers can double the interval between module replacements.'
  },

  // ── F. Solar Tracking System ─────────────────────────────
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '🤖',
    name: 'Arduino Nano (or Uno)',
    spec: 'ATmega328P · 5 V · 16 MHz · 8 analogue inputs',
    desc: 'A small open-source microcontroller board. Its 8 10-bit ADC channels read the four LDR voltage-dividers simultaneously; a simple differential algorithm in the uploaded sketch decides direction and drives the servo or motor driver accordingly.',
    role: 'The embedded brain of the solar tracking loop. Runs continuously, sampling LDR sensors ≈ 20 times per second and issuing PWM servo commands to keep the solar panel within ≈ 5° of the sun\'s position throughout the day — maximising every minute of generation.'
  },
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '👀',
    name: 'LDR Sensors',
    spec: 'GL5528 type · 4 pcs · 10 kΩ @ 10 lux · 5–10 MΩ dark',
    desc: 'Light Dependent Resistors (photoresistors) made of cadmium sulphide. Resistance drops dramatically — from megaohms in darkness to a few kilohms in bright sun. Mounted in a four-quadrant holder so each one faces a different compass bearing.',
    role: 'The "eyes" of LUMINAX. By comparing the resistance of all four LDRs in real time, the Arduino determines which direction is brighter and rotates the panel toward it, providing continuous closed-loop solar tracking without any GPS or clock required.'
  },
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '🔢',
    name: '10 kΩ Resistors',
    spec: '10,000 Ω · ¼W · ±1% metal film · 4 pcs',
    desc: 'Fixed resistors forming the lower leg of each LDR voltage-divider circuit. As the LDR resistance changes with light intensity, the voltage at the midpoint of each divider changes proportionally — the Arduino\'s ADC reads these midpoint voltages.',
    role: 'Enable the Arduino to "measure" light intensity from each LDR as a voltage (0–5 V) rather than a resistance. Without the pull-down resistors, the ADC input would be floating and unreadable — the tracking algorithm could not function.'
  },
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '➕',
    name: 'Sensor Holder / Cross Divider',
    spec: 'Cross-shaped · 3D-printed PLA or aluminium · 4 bays',
    desc: 'A cross-shaped housing with four chambers pointing in four orthogonal directions. Each LDR sits in its own bay, shielded by the divider walls from the light seen by its neighbours. This optical isolation is what makes the directional comparison meaningful.',
    role: 'Without physical separation between the LDRs, all four sensors would read approximately the same value regardless of sun position (since diffuse sky light comes from everywhere). The divider makes directional detection accurate and repeatable.'
  },
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '⚙️',
    name: 'High-Torque Servo / 12V DC Gear Motor',
    spec: 'MG996R servo (10 kg·cm) or 12 V 30–60 RPM gear motor',
    desc: 'A servo motor provides digitally commanded angular positioning via PWM signal directly from the Arduino. For heavier panels a 12 V DC gear motor with the L298N driver is used instead — internal gearing multiplies torque at the cost of speed.',
    role: 'Physically rotates the solar panel mount in direct response to the Arduino\'s tracking calculations. Must develop enough torque to overcome panel weight and wind resistance without stalling — a stall in direct sun would stop energy maximisation immediately.'
  },
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '🎛️',
    name: 'L298N Motor Driver',
    spec: 'Dual H-bridge · 2 A / channel · up to 46 V · 5 V logic',
    desc: 'A classic H-bridge IC module that accepts low-current 5 V logic signals from the Arduino and switches a separate 12 V motor power supply to drive the DC gear motor in either direction with variable speed (via PWM).',
    role: 'Acts as a power amplifier between the Arduino\'s 40 mA output pins and the 12 V, up to 2 A DC gear motor. Without this driver the Arduino GPIO pins would be instantly destroyed by attempting to source motor current directly.'
  },
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '🛑',
    name: 'Limit Switches',
    spec: 'Micro SPDT · 2 pcs · 5 A · 250 VAC rated',
    desc: 'Mechanical momentary switches that are physically triggered when the rotating panel frame reaches either end of its permitted travel range (full east or full west). Wired into the motor circuit or Arduino interrupt pins.',
    role: 'Hard safety stops for the solar tracking mechanism. Without them, a software bug or sensor failure could command the motor to drive the panel continuously until wiring is ripped out or the mechanism is physically destroyed.'
  },
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '🔄',
    name: 'Lazy Susan / Turntable Bearing',
    spec: '100 – 150 mm dia. · steel ball race · rated 50 kg+',
    desc: 'A precision-made circular bearing consisting of two concentric rings separated by ball bearings. Allows smooth, low-friction 360° rotation between the fixed pole structure and the rotating panel frame — handling the full static weight of the panel.',
    role: 'The mechanical heart of the tracking mechanism. Supports the entire solar panel weight while allowing smooth rotation with a fraction of a Newton-metre of breakaway torque, enabling a small servo motor to rotate a 4 kg panel with ease.'
  },
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '🔧',
    name: 'Hinges / Metal Brackets',
    spec: 'Stainless steel · heavy-duty · 4 – 6 pcs',
    desc: 'Heavy-duty stainless steel hinges and L-brackets used to build the tilting/rotating frame that holds the solar panel. Must be stainless to resist rust without surface treatment in the outdoor environment.',
    role: 'Structural fasteners that connect the motor mount, the lazy-susan bearing housing, and the solar panel frame into a single rigid but rotatable assembly capable of handling wind loads.'
  },
  {
    cat: 'tracker', catLabel: 'F · Solar Tracking System', emoji: '🔗',
    name: 'Shaft Coupler / Motor Mount',
    spec: 'Aluminium · 6 – 8 mm bore · rigid or flexible jaw type',
    desc: 'Connects the output shaft of the motor to the rotating platform shaft. A rigid coupler maximises torque transmission; a flexible jaw (spider) coupler absorbs minor misalignment to prevent bearing side-loading and shaft wobble.',
    role: 'The critical mechanical link between the motor and the panel rotation axis. Misalignment or slippage here causes hunting oscillation (panel vibrating rather than tracking smoothly) and dramatically increases motor wear.'
  },

  // ── G. Electrical Protection & Wiring ───────────────────
  {
    cat: 'wiring', catLabel: 'G · Electrical Protection', emoji: '🔴',
    name: 'Electrical Wires (various gauges)',
    spec: '14 AWG · 16 AWG · 18 AWG · stranded tinned copper',
    desc: 'Stranded tinned-copper cables in multiple gauges for different current paths. Stranded wire is more flexible and vibration-resistant than solid wire; tinning prevents oxidation of individual strands in humid air.',
    role: 'The circulatory system of LUMINAX — carries electricity between every component. Correct gauge selection is essential: oversized adds cost and weight; undersized creates dangerous heat buildup that can melt insulation and cause fire.'
  },
  {
    cat: 'wiring', catLabel: 'G · Electrical Protection', emoji: '🔩',
    name: 'Wire Connectors and Terminal Blocks',
    spec: 'Screw-type & spring-clamp · rated 10 A – 30 A · DIN-rail',
    desc: 'Reusable mechanical connectors that join conductors without soldering. Terminal blocks provide an organised "patch-panel" inside the enclosure where multiple circuits can be safely connected, labelled, and re-terminated without cutting wires.',
    role: 'Create vibration-resistant, serviceable electrical joints throughout the system. DIN-rail terminal blocks in the enclosure allow a technician to re-route or upgrade circuits by simply loosening a screw — no wire cutting or soldering required.'
  },
  {
    cat: 'wiring', catLabel: 'G · Electrical Protection', emoji: '⚫',
    name: 'Electrical Tape',
    spec: 'PVC self-amalgamating · UV-resistant · −10 to 80 °C',
    desc: 'UV-resistant PVC insulating tape for securing heat-shrink, bundling wires, and providing additional mechanical protection over joints. Self-amalgamating tape fuses to itself to create a truly waterproof wrap.',
    role: 'Primary secondary insulation over all exposed connections and a bundling medium for wire groups routed along the pole. UV resistance ensures the tape does not crack and expose live conductors after months of direct sunlight.'
  },
  {
    cat: 'wiring', catLabel: 'G · Electrical Protection', emoji: '🔴',
    name: 'Heat Shrink Tubing',
    spec: 'Polyolefin · 2:1 ratio · various diameters · 125 °C rated',
    desc: 'Pre-cut sections of thermoplastic tubing that shrink to half their diameter when heated with a heat gun, forming a tight, adhesive-lined sleeve over solder joints or crimped connections. Far more durable than tape alone.',
    role: 'Provides the most professional and long-lasting insulation finish on all soldered joints and crimped connections. The adhesive-lined variety also creates a watertight seal — essential where wires exit the enclosure through grommets.'
  },
  {
    cat: 'wiring', catLabel: 'G · Electrical Protection', emoji: '🔒',
    name: 'Cable Ties (Zip Ties)',
    spec: 'UV-stabilised nylon 66 · natural / black · 100 – 300 mm',
    desc: 'One-directional locking plastic strips used to bundle wire groups and fix them to the pole at regular intervals. Black UV-stabilised nylon retains tensile strength in direct sunlight for years; natural nylon yellows and fails within months.',
    role: 'Organise all wiring along the pole and inside the enclosure so wires cannot flap in wind, chafe against metal edges, or create tripping hazards. A tidy cable run also makes future troubleshooting dramatically faster.'
  },
  {
    cat: 'wiring', catLabel: 'G · Electrical Protection', emoji: '🛡️',
    name: 'Inline Fuse Holder',
    spec: 'Waterproof · ATC blade type · 10 A – 30 A',
    desc: 'A weatherproof fuse holder inserted in the positive wire of each sub-circuit (LED, USB module, tracker). Accepts standard automotive ATC blade fuses that can be field-replaced in under a minute.',
    role: 'Provides individual overcurrent protection for each branch circuit. If the LED fixture short-circuits, this fuse blows and disconnects only the LED circuit — the battery, controller, USB station, and tracker remain fully operational.'
  },
  {
    cat: 'wiring', catLabel: 'G · Electrical Protection', emoji: '🌱',
    name: 'Ground Rod and Ground Wire',
    spec: '6 ft copper-clad steel rod · 6 AWG bare copper wire',
    desc: 'A pointed copper-clad steel rod driven vertically into the earth at the pole base and bonded to the system negative bus, the metal pole, and the enclosure with bare copper wire. Low-resistance earth electrode.',
    role: 'Lightning and fault current protection. During a nearby lightning strike or a DC wiring fault, the ground rod provides the lowest-resistance path for hazardous currents to safely dissipate into the earth — protecting both hardware and anyone touching the pole.'
  },

  // ── H. Pole & Structural Materials ──────────────────────
  {
    cat: 'structure', catLabel: 'H · Pole & Structure', emoji: '🏛️',
    name: '8–10 ft Steel Pole',
    spec: 'Schedule 40 · 3-inch NPS · hot-dip galvanised · ≥ 3 mm wall',
    desc: 'The main vertical mast carrying all LUMINAX subsystems. Schedule 40 pipe has a 3.18 mm minimum wall thickness, providing excellent strength-to-weight ratio. Hot-dip galvanising deposits a 80–100 µm zinc layer that protects steel for 40+ years outdoors.',
    role: 'The structural backbone of the entire LUMINAX assembly — must simultaneously support the static weights of the panel (3 kg), turbine (2 kg), LED arm (2 kg), and battery box (20 kg), plus the dynamic wind loads on all projecting components.'
  },
  {
    cat: 'structure', catLabel: 'H · Pole & Structure', emoji: '⬛',
    name: 'Steel Base Plate',
    spec: '6 mm plate · 200 × 200 mm · 4 × bolt holes · welded',
    desc: 'A thick flat steel plate welded perpendicular to the pole base. The anchor bolts protrude through the four corner holes and are secured with heavy nuts and washers above. The plate distributes the bending moment from the pole into the concrete over a wider area.',
    role: 'Converts the concentrated point load at the pole\'s base into a distributed bearing pressure on the concrete foundation, preventing the pole from punching through or rotating in the footing even in extreme wind conditions.'
  },
  {
    cat: 'structure', catLabel: 'H · Pole & Structure', emoji: '⚓',
    name: 'Anchor Bolts',
    spec: 'M16 or M20 · L-type · 300 mm embedment · galvanised',
    desc: 'Bent (L-shaped) threaded rods cast into the concrete with the threaded end projecting above the slab surface. The 90° foot of the "L" mechanically keys the bolt into the concrete, resisting pullout and rotation.',
    role: 'The structural connection between the concrete foundation and the steel pole — the single joint that must resist 100 % of the overturning wind force. Correctly sized and embedded bolts are the difference between a standing light and a fallen one in a storm.'
  },
  {
    cat: 'structure', catLabel: 'H · Pole & Structure', emoji: '🏗️',
    name: 'Concrete Materials',
    spec: 'Portland cement · washed sand · 10 mm gravel · 1:2:3 mix',
    desc: 'Standard structural concrete mixed at a 1:2:3 volumetric ratio (cement:sand:coarse aggregate) with a water-cement ratio of ≈ 0.5. This mix achieves ≈ 20 MPa (2900 psi) compressive strength at 28 days — adequate for a lighting pole foundation.',
    role: 'The permanent earth anchor for the entire LUMINAX system. The mass and bonding of the cured concrete block resists the overturning moment and horizontal shear forces imposed by wind on the pole and its projecting components for decades.'
  },

  // ── I. Smart Bench ───────────────────────────────────────
  {
    cat: 'bench', catLabel: 'I · Smart Bench', emoji: '📐',
    name: 'Angle Bars / Square Tubing Frame',
    spec: '25 × 25 × 3 mm steel · or 40 × 40 × 2 mm SHS · welded',
    desc: 'Square hollow sections (SHS) or angle bars welded into a rectangular bench frame around the LUMINAX pole base. Steel tubing provides the best stiffness-to-material ratio and excellent weld-ability for a stable public-use bench.',
    role: 'The structural skeleton of the smart bench — carries the weight of seated users (up to 250 kg distributed load), supports the USB enclosure mounting points, and can be painted and treated for multi-decade outdoor use.'
  },
  {
    cat: 'bench', catLabel: 'I · Smart Bench', emoji: '🪵',
    name: 'Wooden Slats / Marine Plywood Seat',
    spec: 'Teak, acacia, or 18 mm marine-grade plywood · treated',
    desc: 'Hardwood timber slats or marine plywood panels form the seating and backrest surfaces. Marine-grade plywood uses phenol-formaldehyde (waterproof) adhesive between layers, preventing delamination even after prolonged rain exposure.',
    role: 'Provides a comfortable, weather-durable, thermally comfortable sitting surface. Unlike bare metal seating, timber does not conduct heat painfully in direct sun, making the LUMINAX bench genuinely pleasant to use during tropical daytime hours.'
  },
  {
    cat: 'bench', catLabel: 'I · Smart Bench', emoji: '🔩',
    name: 'Screws and Bolts',
    spec: 'Stainless steel 316 · M6 – M10 · hex head + washer',
    desc: 'Grade 316 stainless steel fasteners containing molybdenum for exceptional marine-environment corrosion resistance. Hex-head bolts with flat and spring washers prevent loosening from vibration and allow disassembly for timber replacement.',
    role: 'Fasten the timber slats to the steel frame and connect the frame modules together. Stainless steel is the only acceptable material here — cheaper zinc-plated bolts rust visibly within 6–12 months in tropical outdoor conditions, staining the timber permanently.'
  },
  {
    cat: 'bench', catLabel: 'I · Smart Bench', emoji: '🎨',
    name: 'Outdoor / Anti-Rust Paint',
    spec: '2K epoxy primer + PU topcoat · or Rustoleum equiv.',
    desc: 'A two-stage coating system: an epoxy primer for adhesion and rust-barrier properties, followed by a UV-stable polyurethane or alkyd enamel topcoat in the chosen colour. Two-part systems last 5–10× longer than single-stage paints outdoors.',
    role: 'Protects every steel component — pole, bench frame, brackets, turbine mount — from oxidation. In a salt-air or high-humidity tropical environment, uncoated steel can lose 1–2 mm of thickness per year to corrosion; proper paint stops this entirely.'
  },

  // ── J. Tools & Testing Equipment ────────────────────────
  {
    cat: 'tools', catLabel: 'J · Tools & Testing', emoji: '📏',
    name: 'Multimeter',
    spec: 'Digital auto-ranging · DC/AC 600 V · 10 A DC · CAT III',
    desc: 'An essential electrical test instrument measuring voltage (V), current (A), and resistance (Ω) in both DC and AC circuits. A CAT III safety rating is important for working with the battery bank which can deliver thousands of amps in a fault.',
    role: 'The diagnostic backbone of the build. Used to verify solar panel open-circuit voltage, confirm battery state of charge, measure actual LED current consumption, check wiring continuity, and diagnose any fault in the system at any stage of construction or maintenance.'
  },
  {
    cat: 'tools', catLabel: 'J · Tools & Testing', emoji: '🔧',
    name: 'Screwdrivers and Wrenches',
    spec: 'Phillips/flathead/Torx set · metric combination wrenches + socket set',
    desc: 'A comprehensive hand-tool set covering all fastener types in the LUMINAX build. Metric combination wrenches (8 – 19 mm) and a ratchet socket set handle structural bolts; precision screwdrivers handle terminal block screws and Arduino shield headers.',
    role: 'Required for literally every mechanical assembly step from terminal block wiring (tiny flathead) to tightening the M16 anchor bolt nuts (19 – 24 mm socket). No single project on this list requires fewer than 12 different screwdriver and wrench sizes.'
  },
  {
    cat: 'tools', catLabel: 'J · Tools & Testing', emoji: '🔨',
    name: 'Drill (with Metal & Masonry Bits)',
    spec: '18 V cordless · or 750 W corded · HSS + SDS masonry set',
    desc: 'A power drill with a full set of HSS (High Speed Steel) metal bits for enclosure knockouts, bracket holes, and pole-mount penetrations. A separate SDS masonry set (or hammer setting) is needed for drilling into the cured concrete base.',
    role: 'Used to create every drilled hole in the project — entry glands in the electrical enclosure, pilot holes in steel brackets, the anchor-bolt holes in the concrete pad for anchor bolt templates, and wood pilot holes in the bench slats to prevent splitting.'
  },
  {
    cat: 'tools', catLabel: 'J · Tools & Testing', emoji: '🔥',
    name: 'Soldering Iron and Solder',
    spec: '60 W temperature-controlled station · 63/37 Sn/Pb or SAC305 lead-free',
    desc: 'A temperature-controlled soldering station (ideally 320–380 °C tip temperature) with high-quality resin-core solder. Temperature control prevents cold joints (too cold) and component damage (too hot). Flux pen for pre-treating pads.',
    role: 'Creates the permanent low-resistance electrical joints for all Arduino-side circuitry: soldering LDR leads, 10 kΩ resistors, header pins, and USB module wire terminations — connections that must survive years of vibration and thermal cycling outdoors.'
  },
];

/* =========================================================
   5. CATEGORY ICON MAP
   ========================================================= */
const CAT_ICONS = {
  solar:     'assets/icon-solar.svg',
  wind:      'assets/icon-wind.svg',
  storage:   'assets/icon-battery.svg',
  led:       'assets/icon-led.svg',
  usb:       'assets/icon-usb.svg',
  tracker:   'assets/icon-tracker.svg',
  wiring:    'assets/icon-wiring.svg',
  structure: 'assets/icon-pole.svg',
  bench:     'assets/icon-bench.svg',
  tools:     'assets/icon-tools.svg',
};

/* =========================================================
   6. RENDER MATERIAL CARDS
   ========================================================= */
function renderCards(filter) {
  const grid = document.getElementById('mat-grid');
  grid.innerHTML = '';
  const list = filter === 'all'
    ? MATERIALS
    : MATERIALS.filter(m => m.cat === filter);

  list.forEach((m, i) => {
    const card = document.createElement('div');
    card.className = 'mat-card';
    card.style.transitionDelay = `${(i % 9) * 55}ms`;

    card.innerHTML = `
      <div class="mat-card-img">
        <div class="mat-img-bg"></div>
        <div class="mat-img-grid"></div>
        <div class="mat-img-glow"></div>
        <object class="mat-svg" data="${CAT_ICONS[m.cat]}" type="image/svg+xml"
                aria-label="${m.name}"></object>
        <span class="mat-badge">${m.emoji}</span>
      </div>
      <div class="mat-body">
        <div class="mat-cat">${m.catLabel}</div>
        <div class="mat-name">${m.name}</div>
        <div class="mat-spec">${m.spec}</div>
        <div class="mat-desc">${m.desc}</div>
        <div class="mat-role">
          <div class="mat-role-label">⚡ Role in LUMINAX</div>
          <p>${m.role}</p>
        </div>
      </div>
    `;

    /* mouse-track glow effect */
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });

    grid.appendChild(card);
    // trigger visible after small delay so transition fires
    requestAnimationFrame(() => requestAnimationFrame(() => {
      card.classList.add('visible');
    }));
  });

  observeCards();
}

/* =========================================================
   7. CATEGORY FILTER BUTTONS
   ========================================================= */
document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCards(btn.dataset.cat);
  });
});

/* =========================================================
   8. INTERSECTION OBSERVER — card reveal on scroll
   ========================================================= */
function observeCards() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.mat-card').forEach(c => {
    if (!c.classList.contains('visible')) io.observe(c);
  });
}

// Initial render
renderCards('all');

/* =========================================================
   9. COUNTER ANIMATION — stats section
   ========================================================= */
function animateCounters() {
  document.querySelectorAll('.counter').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    if (target === 0) { el.textContent = '0'; return; }
    let current  = 0;
    const frames = 80;
    const step   = target / frames;
    const timer  = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.round(current);
      if (current >= target) clearInterval(timer);
    }, 18);
  });
}

const statsSection = document.getElementById('stats');
const statsIo = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    animateCounters();
    statsIo.disconnect();
  }
}, { threshold: 0.25 });
statsIo.observe(statsSection);

/* =========================================================
   10. FLOW NODES — staggered reveal
   ========================================================= */
const flowSection = document.getElementById('how');
const flowIo = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    document.querySelectorAll('.reveal-node').forEach((n, i) => {
      n.style.opacity    = '0';
      n.style.transform  = 'translateY(30px)';
      setTimeout(() => {
        n.style.transition = 'opacity .6s ease, transform .6s ease';
        n.style.opacity    = '1';
        n.style.transform  = 'translateY(0)';
      }, i * 120);
    });
    flowIo.disconnect();
  }
}, { threshold: 0.15 });
flowIo.observe(flowSection);

/* =========================================================
   11. SYSTEM STEPS — slide-in reveal
   ========================================================= */
const stepIo = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity   = '1';
      e.target.style.transform = 'translateX(0)';
      stepIo.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.step').forEach((s, i) => {
  s.style.opacity    = '0';
  s.style.transform  = 'translateX(-40px)';
  s.style.transition = `opacity .7s ${i * 130}ms, transform .7s ${i * 130}ms`;
  stepIo.observe(s);
});

/* =========================================================
   12. NAV — scroll opacity
   ========================================================= */
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    nav.style.background = 'rgba(1,2,8,.97)';
    nav.style.boxShadow  = '0 1px 30px rgba(0,0,0,.6)';
  } else {
    nav.style.background = 'rgba(1,2,8,.85)';
    nav.style.boxShadow  = 'none';
  }
}, { passive: true });

/* =========================================================
   13. HERO CLICK — particle burst
   ========================================================= */
document.getElementById('hero').addEventListener('click', e => {
  const colours = ['#ffc140', '#00e5ff', '#a855f7', '#00ff88', '#ec4899'];
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    const size  = 4 + Math.random() * 5;
    const colour = colours[Math.floor(Math.random() * colours.length)];
    p.style.cssText = `
      position:fixed; width:${size}px; height:${size}px; border-radius:50%;
      pointer-events:none; z-index:9999;
      left:${e.clientX}px; top:${e.clientY}px;
      background:${colour};
      box-shadow: 0 0 ${size * 2}px ${colour};
      transition: transform ${0.5 + Math.random() * 0.7}s cubic-bezier(.16,1,.3,1),
                  opacity .7s ease-out;
    `;
    document.body.appendChild(p);
    const angle = (i / 20) * Math.PI * 2;
    const dist  = 80 + Math.random() * 120;
    requestAnimationFrame(() => {
      p.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(0)`;
      p.style.opacity   = '0';
    });
    setTimeout(() => p.remove(), 1200);
  }
});

/* =========================================================
   14. SECTION HEADER — glitch effect on hover
   ========================================================= */
document.querySelectorAll('.section-title').forEach(el => {
  el.addEventListener('mouseenter', () => {
    el.style.animation = 'titleShimmer .4s ease forwards';
    setTimeout(() => el.style.animation = '', 400);
  });
});

/* =========================================================
   15. STAT CARDS — magnetic hover (subtle tilt)
   ========================================================= */
document.querySelectorAll('.stat-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r  = card.getBoundingClientRect();
    const cx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
    const cy = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
    card.style.transform = `translateY(-12px) scale(1.04) rotateX(${-cy * 8}deg) rotateY(${cx * 8}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* =========================================================
   16. ENERGY TICKER — duplicate content for seamless loop
   (HTML already has duplicate items; this ensures JS
   doesn't need to touch the ticker at all)
   ========================================================= */

/* =========================================================
   17. KEYBOARD NAV helper — section skip
   ========================================================= */
document.addEventListener('keydown', e => {
  const sections = ['hero','how','materials','system','stats'];
  const idx      = sections.findIndex(id =>
    document.getElementById(id)?.getBoundingClientRect().top >= -100
  );
  if (e.key === 'ArrowDown' && idx < sections.length - 1) {
    document.getElementById(sections[idx + 1])?.scrollIntoView({ behavior: 'smooth' });
  }
  if (e.key === 'ArrowUp' && idx > 0) {
    document.getElementById(sections[idx - 1])?.scrollIntoView({ behavior: 'smooth' });
  }
});

/* =========================================================
   18. HOW IT WORKS — Interactive Scenario Diagram
   ========================================================= */
(function initScenarioDiagram() {

  /* ── Scenario definitions ────────────────────────────── */
  const SCENARIOS = {
    sunny: {
      desc: "It's a clear afternoon. The tracking system keeps the panel pointed straight at the sun, feeding the hybrid controller directly. The turbine spins lazily in the light breeze — it's not doing much right now, and it doesn't need to. The streetlight stays off; the photocell knows it's still daylight. Any extra solar power tops up the battery for tonight.",
      activeNodes:  ['hn-solar','hn-tracker','hn-ctrl','hn-batt'],
      dimNodes:     ['hn-led'],
      windActive:   false,
      windSpeed:    'slow',   // slow | fast | off
      battLevel:    90,
      arrows: [
        { from:'hn-solar',   to:'hn-ctrl',  type:'solar',  animated:true  },
        { from:'hn-tracker', to:'hn-solar', type:'ctrl',   animated:true  },
        { from:'hn-ctrl',    to:'hn-batt',  type:'solar',  animated:true  },
        { from:'hn-wind',    to:'hn-rect',  type:'wind',   animated:false },
        { from:'hn-rect',    to:'hn-ctrl',  type:'wind',   animated:false },
        { from:'hn-batt',    to:'hn-usb',   type:'solar',  animated:true  },
      ],
    },
    windy: {
      desc: "It's midnight and a storm is rolling in. No solar — but the wind turbine is screaming, spinning fast and pouring current through the rectifier into the controller. The streetlight blazes at full power, lighting the rain-swept street. The USB ports are live. The battery is holding steady, drawing down slowly.",
      activeNodes:  ['hn-wind','hn-rect','hn-ctrl','hn-batt','hn-led','hn-usb'],
      dimNodes:     ['hn-solar','hn-tracker'],
      windActive:   true,
      windSpeed:    'fast',
      battLevel:    60,
      arrows: [
        { from:'hn-wind',  to:'hn-rect', type:'wind',  animated:true },
        { from:'hn-rect',  to:'hn-ctrl', type:'wind',  animated:true },
        { from:'hn-ctrl',  to:'hn-batt', type:'wind',  animated:true },
        { from:'hn-batt',  to:'hn-led',  type:'wind',  animated:true },
        { from:'hn-batt',  to:'hn-usb',  type:'wind',  animated:true },
      ],
    },
    cloudy: {
      desc: "Three overcast days in a row, barely any wind. The solar panel is getting fragments of diffuse light; the turbine is barely turning. The hybrid controller is carefully rationing what little charge comes in. The streetlight still comes on every night — the 65Ah battery has enough reserve to keep it going. Charging station still works, just slower.",
      activeNodes:  ['hn-solar','hn-tracker','hn-ctrl','hn-batt','hn-led','hn-usb'],
      dimNodes:     [],
      windActive:   false,
      windSpeed:    'slow',
      battLevel:    28,
      arrows: [
        { from:'hn-solar',   to:'hn-ctrl',  type:'solar', animated:true  },
        { from:'hn-tracker', to:'hn-solar', type:'ctrl',  animated:true  },
        { from:'hn-wind',    to:'hn-rect',  type:'wind',  animated:false },
        { from:'hn-rect',    to:'hn-ctrl',  type:'wind',  animated:false },
        { from:'hn-ctrl',    to:'hn-batt',  type:'solar', animated:true  },
        { from:'hn-batt',    to:'hn-led',   type:'solar', animated:true  },
        { from:'hn-batt',    to:'hn-usb',   type:'solar', animated:true  },
      ],
    },
  };

  const ARROW_COLORS = {
    solar: '#ffc140',
    wind:  '#00e5ff',
    ctrl:  '#a855f7',
  };

  let currentScenario = 'sunny';

  /* ── Get node centre relative to canvas ─────────────── */
  function nodeCenter(id) {
    const canvas = document.getElementById('hiw-canvas');
    const node   = document.getElementById(id);
    if (!canvas || !node) return null;
    const cr = canvas.getBoundingClientRect();
    const nr = node.getBoundingClientRect();
    return {
      x: (nr.left + nr.width  / 2) - cr.left,
      y: (nr.top  + nr.height / 2) - cr.top,
    };
  }

  /* ── Draw arrows ─────────────────────────────────────── */
  function drawArrows(scenario) {
    const svg = document.getElementById('hiw-arrows');
    if (!svg) return;
    svg.innerHTML = '';

    // defs for markers
    const defs = document.createElementNS('http://www.w3.org/2000/svg','defs');
    ['solar','wind','ctrl'].forEach(type => {
      const col = ARROW_COLORS[type];
      const marker = document.createElementNS('http://www.w3.org/2000/svg','marker');
      marker.setAttribute('id',        `arr-${type}`);
      marker.setAttribute('markerWidth',  '8');
      marker.setAttribute('markerHeight', '8');
      marker.setAttribute('refX',         '6');
      marker.setAttribute('refY',         '3');
      marker.setAttribute('orient',       'auto');
      const poly = document.createElementNS('http://www.w3.org/2000/svg','polygon');
      poly.setAttribute('points', '0 0, 8 3, 0 6');
      poly.setAttribute('fill', col);
      marker.appendChild(poly);
      defs.appendChild(marker);
    });
    svg.appendChild(defs);

    const sc = SCENARIOS[scenario];
    sc.arrows.forEach(a => {
      const from = nodeCenter(a.from);
      const to   = nodeCenter(a.to);
      if (!from || !to) return;

      const col  = ARROW_COLORS[a.type];
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');

      // slight curve
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const cx1 = from.x + dx * .4;
      const cy1 = from.y + dy * .1;
      const cx2 = from.x + dx * .6;
      const cy2 = from.y + dy * .9;
      path.setAttribute('d', `M${from.x},${from.y} C${cx1},${cy1} ${cx2},${cy2} ${to.x},${to.y}`);
      path.setAttribute('fill',          'none');
      path.setAttribute('stroke',        col);
      path.setAttribute('stroke-width',  '2');
      path.setAttribute('marker-end',    `url(#arr-${a.type})`);
      path.setAttribute('opacity',       a.animated ? '0.9' : '0.35');

      if (a.animated) {
        const len = path.getTotalLength ? 100 : 120;
        path.setAttribute('stroke-dasharray',  '8 5');
        path.setAttribute('stroke-dashoffset', '0');
        const anim = document.createElementNS('http://www.w3.org/2000/svg','animate');
        anim.setAttribute('attributeName', 'stroke-dashoffset');
        anim.setAttribute('from',          '0');
        anim.setAttribute('to',            '-26');
        anim.setAttribute('dur',           '.7s');
        anim.setAttribute('repeatCount',   'indefinite');
        path.appendChild(anim);

        // glowing orb
        const circle = document.createElementNS('http://www.w3.org/2000/svg','circle');
        circle.setAttribute('r', '4');
        circle.setAttribute('fill', col);
        circle.setAttribute('filter', 'url(#orb-glow)');

        const orbAnim = document.createElementNS('http://www.w3.org/2000/svg','animateMotion');
        orbAnim.setAttribute('dur',          '1.5s');
        orbAnim.setAttribute('repeatCount',  'indefinite');
        const mpath = document.createElementNS('http://www.w3.org/2000/svg','mpath');
        // clone path for motion
        const pathForMotion = path.cloneNode(false);
        pathForMotion.setAttribute('id', `mp-${a.from}-${a.to}`);
        svg.appendChild(pathForMotion);
        mpath.setAttribute('href', `#mp-${a.from}-${a.to}`);
        orbAnim.appendChild(mpath);
        circle.appendChild(orbAnim);

        const opAnim = document.createElementNS('http://www.w3.org/2000/svg','animate');
        opAnim.setAttribute('attributeName', 'opacity');
        opAnim.setAttribute('values', '0;1;1;0');
        opAnim.setAttribute('dur', '1.5s');
        opAnim.setAttribute('repeatCount', 'indefinite');
        circle.appendChild(opAnim);
        svg.appendChild(circle);
      }

      svg.appendChild(path);
    });

    // orb glow filter
    if (!document.getElementById('orb-glow')) {
      const fd = document.createElementNS('http://www.w3.org/2000/svg','defs');
      const fil = document.createElementNS('http://www.w3.org/2000/svg','filter');
      fil.setAttribute('id', 'orb-glow');
      const blur = document.createElementNS('http://www.w3.org/2000/svg','feGaussianBlur');
      blur.setAttribute('stdDeviation','3'); blur.setAttribute('result','b');
      const merge = document.createElementNS('http://www.w3.org/2000/svg','feMerge');
      ['b','SourceGraphic'].forEach(inp => {
        const mn = document.createElementNS('http://www.w3.org/2000/svg','feMergeNode');
        if (inp !== 'SourceGraphic') mn.setAttribute('in', inp);
        merge.appendChild(mn);
      });
      fil.appendChild(blur); fil.appendChild(merge);
      fd.appendChild(fil);
      svg.insertBefore(fd, svg.firstChild);
    }
  }

  /* ── Apply a scenario ────────────────────────────────── */
  function applyScenario(key) {
    currentScenario = key;
    const sc = SCENARIOS[key];

    // node states
    const allNodes = document.querySelectorAll('.hiw-node');
    allNodes.forEach(n => {
      n.classList.remove('active-node','wind-active','dim-node');
    });
    sc.activeNodes.forEach(id => {
      const n = document.getElementById(id);
      if (n) n.classList.add(id === 'hn-wind' && sc.windActive ? 'wind-active' : 'active-node');
    });
    sc.dimNodes.forEach(id => {
      const n = document.getElementById(id);
      if (n) n.classList.add('dim-node');
    });

    // wind turbine speed
    const windIcon = document.getElementById('wind-icon');
    if (windIcon) {
      windIcon.style.animationDuration = sc.windSpeed === 'fast' ? '.4s'
                                       : sc.windSpeed === 'slow' ? '3s'
                                       : '999s';
    }

    // battery bar
    const bar = document.getElementById('batt-bar');
    if (bar) bar.style.width = sc.battLevel + '%';

    // description
    const desc = document.getElementById('hiw-desc-text');
    if (desc) {
      desc.style.opacity = '0';
      setTimeout(() => { desc.textContent = sc.desc; desc.style.opacity = '1'; }, 200);
    }

    // arrows (slight delay so layout settles)
    setTimeout(() => drawArrows(key), 50);
  }

  /* ── Scenario button clicks ──────────────────────────── */
  document.querySelectorAll('.scenario-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scenario-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected','false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected','true');
      applyScenario(btn.dataset.scenario);
    });
  });

  /* ── Init + redraw on resize ─────────────────────────── */
  applyScenario('sunny');
  window.addEventListener('resize', () => drawArrows(currentScenario), { passive: true });

})();

/* =========================================================
   19. MATERIALS — Compact / Full view toggle
   ========================================================= */
(function initViewToggle() {
  const btn   = document.getElementById('view-toggle');
  const label = document.getElementById('view-label');
  const grid  = document.getElementById('mat-grid');
  if (!btn || !grid) return;

  let compact = false;

  btn.addEventListener('click', () => {
    compact = !compact;
    grid.classList.toggle('compact', compact);
    label.textContent = compact ? 'Expanded' : 'Compact';

    // swap icon between grid and list icon
    const icon = document.getElementById('view-icon');
    if (compact) {
      icon.innerHTML = `
        <rect x="1" y="1" width="18" height="4" rx="1.5"/>
        <rect x="1" y="8" width="18" height="4" rx="1.5"/>
        <rect x="1" y="15" width="18" height="4" rx="1.5"/>`;
    } else {
      icon.innerHTML = `
        <rect x="1" y="1" width="7" height="7" rx="1.5"/>
        <rect x="12" y="1" width="7" height="7" rx="1.5"/>
        <rect x="1" y="12" width="7" height="7" rx="1.5"/>
        <rect x="12" y="12" width="7" height="7" rx="1.5"/>`;
    }
  });
})();

/* =========================================================
   20. FLOWCHART — scroll reveal + feedback SVG line
   ========================================================= */
(function initFlowchart() {

  /* ── Staggered reveal of all fc-node cards ── */
  const nodes = document.querySelectorAll('.fc-node');
  if (!nodes.length) return;

  const revealIo = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        // find index among siblings in same row for stagger
        const allInParent = Array.from(e.target.parentElement.querySelectorAll('.fc-node'));
        const idx = allInParent.indexOf(e.target);
        setTimeout(() => {
          e.target.classList.add('fc-visible');
        }, idx * 120);
        revealIo.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  nodes.forEach(n => revealIo.observe(n));

  /* ── Feedback SVG curved line: Servo → Solar Panel ── */
  function drawFeedback() {
    const wrap    = document.getElementById('fc-wrap');
    const servo   = document.getElementById('fn-servo');
    const solar   = document.getElementById('fn-solar');
    const svg     = document.getElementById('fc-feedback-svg');
    const pathEl  = document.getElementById('fc-fb-path');

    if (!wrap || !servo || !solar || !svg || !pathEl) return;

    const wr = wrap.getBoundingClientRect();
    const sr = servo.getBoundingClientRect();
    const pr = solar.getBoundingClientRect();

    // start: left-middle of servo node
    const x1 = sr.left - wr.left;
    const y1 = sr.top  - wr.top + sr.height / 2;

    // end: left-middle of solar panel node
    const x2 = pr.left - wr.left;
    const y2 = pr.top  - wr.top + pr.height / 2;

    // sweep out left, arc up
    const cx1 = x1 - 60;
    const cy1 = y1;
    const cx2 = x2 - 60;
    const cy2 = y2;

    pathEl.setAttribute('d', `M${x1},${y1} C${cx1},${cy1} ${cx2},${cy2} ${x2},${y2}`);
  }

  // draw after layout settles
  setTimeout(drawFeedback, 400);
  window.addEventListener('resize', drawFeedback, { passive: true });

  /* ── Hover tooltip on nodes ── */
  const tooltips = {
    'fn-solar':   'Converts sunlight to DC electricity via photovoltaic effect.',
    'fn-wind':    'Captures wind kinetic energy; generates AC via DC motor/alternator.',
    'fn-scc':     'Regulates solar charging voltage to protect the battery.',
    'fn-rect':    'Full-wave bridge rectifier converts wind AC output to DC.',
    'fn-ctrl':    'Smart controller merges both energy sources and regulates battery charging.',
    'fn-batt':    '65Ah AGM deep-cycle battery stores all harvested energy.',
    'fn-led':     '40–50W DC LED flood light — auto on/off via photocell sensor.',
    'fn-usb':     'Buck converter steps 12V to 5V for dual USB public charging.',
    'fn-tracker': 'Arduino + 4 LDRs track sun position; drives servo for panel rotation.',
    'fn-ground':  'Copper-clad ground rod protects against lightning & fault currents.',
    'fn-servo':   'Servo motor physically rotates the solar panel toward the sun.',
  };

  // create tooltip el
  const tip = document.createElement('div');
  tip.id = 'fc-tooltip';
  tip.style.cssText = `
    position:fixed; z-index:9999; pointer-events:none; opacity:0;
    background:rgba(5,8,16,.95); border:1px solid rgba(255,193,64,.4);
    color:#c0d0e0; font-family:'Share Tech Mono',monospace;
    font-size:.68rem; line-height:1.5; letter-spacing:.5px;
    padding:10px 14px; border-radius:8px; max-width:240px;
    box-shadow:0 0 20px rgba(255,193,64,.15);
    transition:opacity .2s;
    backdrop-filter:blur(10px);
  `;
  document.body.appendChild(tip);

  Object.entries(tooltips).forEach(([id, text]) => {
    const el = document.getElementById(id);
    if (!el) return;

    el.addEventListener('mouseenter', e => {
      tip.textContent = text;
      tip.style.opacity = '1';
    });
    el.addEventListener('mousemove', e => {
      tip.style.left = (e.clientX + 16) + 'px';
      tip.style.top  = (e.clientY - 10) + 'px';
    });
    el.addEventListener('mouseleave', () => {
      tip.style.opacity = '0';
    });
  });

  /* ── Arrow orb stagger (already done via CSS animation-delay on inline style)
     Just pulse the arrow lines on section enter ── */
  const section = document.getElementById('how');
  const arrowIo = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      document.querySelectorAll('.fc-arrow-down, .fc-converge-arrow').forEach((a, i) => {
        a.style.opacity = '0';
        setTimeout(() => {
          a.style.transition = 'opacity .5s ease';
          a.style.opacity = '1';
        }, 300 + i * 80);
      });
      arrowIo.disconnect();
    }
  }, { threshold: 0.1 });
  if (section) arrowIo.observe(section);

})();
