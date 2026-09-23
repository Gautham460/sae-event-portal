const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'events_store.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial Seed Data mirroring SAE FISAT collegiate club & national engineering competitions
const SEED_DATA = {
  teams: [
    {
      id: "corsa",
      name: "FRC Corsa",
      vehicle_type: "Go-Kart",
      category_badge: "Go-Kart",
      competition: "FMAE & MMS (Mega Motorsports Series)",
      month: "October 4-7 & Oct 31 - Nov 4",
      color_accent: "#0062FF",
      tagline: "Precision-tuned karts engineered for maximum apex speed.",
      description: "FRC Corsa is FISAT's dedicated sprint go-kart division. Focused on lightweight chassis dynamics, high-RPM gearing, and laser-accurate telemetry for national tarmac circuits.",
      banner_url: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
      image_url: "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=800&q=80",
      specs: {
        engine: "125cc 2-Stroke Tuned",
        top_speed: "115 km/h",
        chassis: "Chromoly 4130 Spaceframe",
        weight: "84 kg (dry)",
        tires: "Vega Slick Competition Compounds"
      },
      lead_name: "Arjun Ramesh",
      lead_contact: "arjun.corsa@fisat.ac.in",
      members_count: 24,
      achievements: [
        "Best Acceleration Award - MMS 2025",
        "Top 5 Overall - National Karting Championship",
        "Best Engineering Design Trophy"
      ],
      socials: {
        instagram: "https://instagram.com",
        linkedin: "https://linkedin.com"
      }
    },
    {
      id: "forza",
      name: "FRC Forza",
      vehicle_type: "BAJA SAE",
      category_badge: "BAJA SAE",
      competition: "SAE BAJA INDIA & International BAJA",
      month: "Jan 5-10",
      color_accent: "#0284C7",
      tagline: "Purpose-built all-terrain beast that conquers rock crawls, dunes, and 4-hour endurance tracks.",
      description: "FRC Forza designs, fabricates, and races rugged single-seat ATVs engineered to survive extreme off-road punishment. Features custom locked diffs, high-travel double wishbones, and hardened roll-cages.",
      banner_url: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      image_url: "https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=800&q=80",
      specs: {
        engine: "Briggs & Stratton 10HP Vanguard",
        suspension: "Custom Fox Podium Double Wishbone (10\" travel)",
        chassis: "Continuous Seamless Tubing FIA-Spec",
        transmission: "Custom CVT with Gaged Tuned Flyweights",
        curb_weight: "162 kg"
      },
      lead_name: "Rahul Nair",
      lead_contact: "rahul.forza@fisat.ac.in",
      members_count: 32,
      achievements: [
        "Rank 4 Endurance Race - BAJA SAE India 2025",
        "1st Place Rock Crawl & Hill Climb Challenge",
        "Safest Vehicle Award - Pithampur Proving Grounds"
      ],
      socials: {
        instagram: "https://instagram.com",
        linkedin: "https://linkedin.com"
      }
    },
    {
      id: "redline",
      name: "FRC Redline",
      vehicle_type: "MotoGP Prototype",
      category_badge: "MotoGP",
      competition: "FMAE National Moto Student Championship",
      month: "Oct 31 - Nov 4",
      color_accent: "#0284C7",
      tagline: "Two-wheeled supersport prototype engineered from the ground up for high-angle lean angles.",
      description: "Redline pioneers university-level motorcycle engineering. Complete aerodynamic fairings, custom trellis chassis, and rider telemetry dialled in from computer telemetry.",
      banner_url: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80",
      image_url: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80",
      specs: {
        powertrain: "250cc DOHC Liquid Cooled",
        chassis: "Trellis Chromium Molybdenum",
        lean_angle: "58 degrees capability",
        electronics: "Custom CAN-bus with Quickshifter",
        weight: "102 kg"
      },
      lead_name: "Gautham Krishna",
      lead_contact: "gautham.redline@fisat.ac.in",
      members_count: 18,
      achievements: [
        "Pole Position - FMAE Moto Qualifying 2025",
        "Best Aerodynamic Package Innovation",
        "Fastest Lap Award - Kari Motor Speedway"
      ],
      socials: {
        instagram: "https://instagram.com",
        linkedin: "https://linkedin.com"
      }
    },
    {
      id: "zeon",
      name: "FRC Zeon",
      vehicle_type: "E-Scooter",
      category_badge: "E-Scooter",
      competition: "ETWDC (Electric Two-Wheeler Design Competition)",
      month: "Jan",
      color_accent: "#0EA5E9",
      tagline: "Clean electric mobility engineered for next-generation urban transit.",
      description: "FRC Zeon focuses on electrified micro-mobility. The team crafts custom modular lithium battery packs, in-house CAN Battery Management Systems (BMS), and regenerative braking controllers.",
      banner_url: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80",
      image_url: "https://images.unsplash.com/photo-1519750783826-e2420f4d687f?auto=format&fit=crop&w=800&q=80",
      specs: {
        motor: "4.5 kW Mid-Drive PMSM",
        battery_pack: "72V 45Ah NMC Smart Thermal Pack",
        range: "120 km per charge",
        acceleration: "0-50 km/h in 3.4 seconds",
        bms: "Custom IoT-enabled Telemetry Controller"
      },
      lead_name: "Sneha Kurian",
      lead_contact: "sneha.zeon@fisat.ac.in",
      members_count: 22,
      achievements: [
        "1st Place Overall - ETWDC National 2025",
        "Best Battery Thermal Management Innovation",
        "Clean Tech Student Patent Award"
      ],
      socials: {
        instagram: "https://instagram.com",
        linkedin: "https://linkedin.com"
      }
    },
    {
      id: "kaizen",
      name: "FRC Kaizen",
      vehicle_type: "Formula Student (F1)",
      category_badge: "Formula Student",
      competition: "Imperial & Formula Bharat",
      month: "Jan 19-24",
      color_accent: "#38BDF8",
      tagline: "Formula-style open-wheel single seater engineered for peak aerodynamic downforce.",
      description: "Kaizen represents the pinnacle of collegiate motorsport engineering at FISAT. Incorporating carbon-fiber aerofoils, undertray venturis, pushrod suspensions, and real-time motec engine management.",
      banner_url: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      image_url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
      specs: {
        engine: "KTM Duke 390 Balanced & Ported",
        aero_package: "Carbon Fiber Front & Rear Multi-element Wings",
        downforce: "85 kg @ 80 km/h",
        acceleration_0_100: "3.8 seconds",
        suspension: "Double Wishbone with Push-rod Dampers"
      },
      lead_name: "Devanand M.",
      lead_contact: "devanand.kaizen@fisat.ac.in",
      members_count: 38,
      achievements: [
        "Best Cost & Manufacturing Report - Formula Bharat",
        "3rd Place Skidpad & Dynamic Autocross",
        "Spirit of Formula Student Trophy"
      ],
      socials: {
        instagram: "https://instagram.com",
        linkedin: "https://linkedin.com"
      }
    },
    {
      id: "stellar",
      name: "FRC Stellar",
      vehicle_type: "Autonomous Drone",
      category_badge: "Drone / UAV",
      competition: "ADDC (Autonomous Drone Development Challenge)",
      month: "Oct 16-17",
      color_accent: "#2563EB",
      tagline: "Autonomous aerial platform equipped with AI perception, obstacle avoidance, and precision navigation.",
      description: "FRC Stellar designs multi-rotor and VTOL aerial platforms. Harnessing ROS2, Jetson edge AI computing, stereo vision depth mapping, and precision payload dropping systems.",
      banner_url: "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80",
      image_url: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=800&q=80",
      specs: {
        airframe: "Toray T700 Carbon Fiber Hexacopter",
        compute: "NVIDIA Jetson Orin Nano + Pixhawk 6X",
        perception: "Stereolabs ZED 2i Stereo Vision + LiDAR",
        endurance: "38 minutes hover",
        payload_capacity: "3.5 kg payload release"
      },
      lead_name: "Kavya Menon",
      lead_contact: "kavya.stellar@fisat.ac.in",
      members_count: 20,
      achievements: [
        "1st Place Autonomous Navigation - ADDC 2025",
        "Best Computer Vision Algorithm Implementation",
        "Fastest Target Recognition Award"
      ],
      socials: {
        instagram: "https://instagram.com",
        linkedin: "https://linkedin.com"
      }
    },
    {
      id: "falcon",
      name: "FRC Falcon",
      vehicle_type: "Fixed-Wing Flight Platform",
      category_badge: "Aerospace",
      competition: "DDC (Drone Development Challenge - Long Range)",
      month: "February",
      color_accent: "#1D4ED8",
      tagline: "Fixed-wing long-endurance aircraft tailored for aero-modelling and heavy payload air-drops.",
      description: "Falcon develops high-aspect ratio fixed-wing UAVs. With balsa-carbon hybrid spars, laminar flow airfoils, long-range telemetry links, and aerodynamic wind-tunnel validation.",
      banner_url: "https://images.unsplash.com/photo-1517976487507-5b3a8630248f?auto=format&fit=crop&w=1200&q=80",
      image_url: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80",
      specs: {
        wingspan: "2.4 meters",
        mtow: "6.5 kg Max Takeoff Weight",
        glide_ratio: "14:1",
        range: "25 km operational radius",
        propulsion: "High Torque Sunnysky Brushless Motor"
      },
      lead_name: "Nikhil Varma",
      lead_contact: "nikhil.falcon@fisat.ac.in",
      members_count: 16,
      achievements: [
        "Payload Fraction Champion - DDC 2025",
        "Aero Design Excellence First Runner-Up",
        "Longest Sustained Flight Record"
      ],
      socials: {
        instagram: "https://instagram.com",
        linkedin: "https://linkedin.com"
      }
    },
    {
      id: "ionix",
      name: "FRC Ionix",
      vehicle_type: "Electric Go-Kart",
      category_badge: "EV Kart",
      competition: "GKDC (Go-Kart Design Championship - EV Category)",
      month: "Feb 17-21",
      color_accent: "#0062FF",
      tagline: "Instant electric torque, regenerative braking, and track-dominating power-to-weight ratio.",
      description: "FRC Ionix pushes university electric karting to the limit. Featuring high-discharge lithium packs, liquid-cooled BLDC motors, and custom lightweight magnesium hubs.",
      banner_url: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80",
      image_url: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
      specs: {
        motor: "12 kW Liquid-Cooled Brushless Motor",
        torque: "78 Nm instantaneous torque",
        battery: "48V 60Ah High Discharge Pouch Cells",
        top_speed: "105 km/h",
        telemetry: "Live Cloud Dashboard & Lap Time Tracking"
      },
      lead_name: "Adithya Prasad",
      lead_contact: "adithya.ionix@fisat.ac.in",
      members_count: 26,
      achievements: [
        "National Champion GKDC Electric 2025",
        "Best Powertrain Innovation Award",
        "Fastest Autocross Lap Trophy"
      ],
      socials: {
        instagram: "https://instagram.com",
        linkedin: "https://linkedin.com"
      }
    }
  ],
  events: [
    {
      id: "evt-01",
      slug: "national-baja-challenge-2026",
      title: "National BAJA & All-Terrain Championship 2026",
      category: "Motorsport",
      date: "2026-10-15",
      end_date: "2026-10-18",
      time: "08:00 AM - 06:00 PM IST",
      venue: "FISAT Proving Grounds & Off-Road Track, Angamaly, Kerala",
      description: "The premier national inter-collegiate off-road challenge. 40+ engineering teams push single-seat ATVs to the limit through rock crawls, hill climbs, maneuverability courses, and a grueling 4-hour endurance finale.",
      fee: 1500,
      max_capacity: 50,
      current_capacity: 38,
      banner_url: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      status: "Registration Open",
      badge: "Flagship Event",
      prize_pool: "₹ 2,50,000",
      rules: [
        "Teams must be SAEINDIA registered collegiate members.",
        "Vehicle must pass static technical inspection and tilt test (45 degrees).",
        "Fire-retardant suit, SNELL/DOT certified helmets, and neck restraints mandatory.",
        "Team size maximum 25 students with up to 4 registered drivers."
      ],
      tiers: [
        { name: "Team Registration", price: 1500, description: "Full competition team entry including pit bay & 25 pit passes" },
        { name: "Student Spectator Pass", price: 200, description: "All-day paddock & spectator grandstand access" },
        { name: "VIP Trackside Access", price: 500, description: "Pit walk, telemetry booth access, and event merchandise pack" }
      ]
    },
    {
      id: "evt-02",
      slug: "formula-bharat-sprint-2026",
      title: "Formula Student Dynamic Autocross & Sprint Cup",
      category: "Motorsport",
      date: "2026-11-05",
      end_date: "2026-11-07",
      time: "09:00 AM - 05:30 PM IST",
      venue: "Main Track Complex, Sector A",
      description: "Formula student single-seaters go wheel-to-wheel in skidpad cornering, 75m acceleration sprint, and precision autocross slalom. Judged by automotive industry executives.",
      fee: 2000,
      max_capacity: 35,
      current_capacity: 29,
      banner_url: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      status: "Registration Open",
      badge: "High Octane",
      prize_pool: "₹ 1,75,000",
      rules: [
        "Formula student regulations apply (combustion or EV classes).",
        "Aero appendages must withstand standard structural load checks.",
        "Driver egress test under 5 seconds required before track entry."
      ],
      tiers: [
        { name: "Race Team Entry", price: 2000, description: "Formula team entry with telemetry stall" },
        { name: "General Admission", price: 150, description: "Grandstand spectator seating" }
      ]
    },
    {
      id: "evt-03",
      slug: "autonomous-drone-hackathon-2026",
      title: "AeroVision: Autonomous UAV & Perception Hackathon",
      category: "Hackathon",
      date: "2026-09-28",
      end_date: "2026-09-29",
      time: "24-Hour Non-stop Hackathon",
      venue: "FISAT Central Robotics & FabLab",
      description: "Build, train, and deploy real-time obstacle avoidance and GPS-denied navigation algorithms on simulated and physical quadcopters. Hardware kits provided by industry sponsors.",
      fee: 800,
      max_capacity: 60,
      current_capacity: 52,
      banner_url: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=1200&q=80",
      status: "Filling Fast",
      badge: "Tech & AI",
      prize_pool: "₹ 1,00,000",
      rules: [
        "Teams of 2 to 4 members.",
        "Bring your own laptops; Jetson testbeds and drones provided.",
        "Open-source code contributions will be scored for technical merit."
      ],
      tiers: [
        { name: "Hacker Team Pass (up to 4)", price: 800, description: "Includes hardware kit access, meals, and 24h lab passes" },
        { name: "Solo Observer Pass", price: 250, description: "Keynote talks & project showcase access" }
      ]
    },
    {
      id: "evt-04",
      slug: "ev-powertrain-bms-workshop-2026",
      title: "Masterclass: EV Battery Pack Engineering & BMS Design",
      category: "Workshop",
      date: "2026-10-02",
      end_date: "2026-10-03",
      time: "10:00 AM - 04:00 PM IST",
      venue: "Electrical Engineering Auditorium & Advanced EV Lab",
      description: "Hands-on industrial masterclass covering lithium-ion cell characterization, thermal runaway simulation, spot-welding module assembly, and CAN-bus microcontroller coding.",
      fee: 499,
      max_capacity: 80,
      current_capacity: 71,
      banner_url: "https://images.unsplash.com/photo-1519750783826-e2420f4d687f?auto=format&fit=crop&w=1200&q=80",
      status: "Few Spots Left",
      badge: "Certified Hands-on",
      prize_pool: "Certificate of Mastery",
      rules: [
        "Open to all engineering students and enthusiasts.",
        "Safety goggles must be worn during battery welding sessions.",
        "Individual certificate of completion provided upon project review."
      ],
      tiers: [
        { name: "Student Workshop Pass", price: 499, description: "Hands-on hardware access + certified course credential" },
        { name: "Faculty / Pro Pass", price: 999, description: "Full workshop + curriculum kits + instructor guide" }
      ]
    },
    {
      id: "evt-05",
      slug: "cfd-aerodynamics-symposium-2026",
      title: "Ansys Fluent CFD & Aerodynamics Vehicle Simulation",
      category: "Workshop",
      date: "2026-10-22",
      end_date: "2026-10-23",
      time: "09:30 AM - 04:30 PM IST",
      venue: "High Performance Computing Lab, Block 3",
      description: "Learn high-fidelity aerodynamic meshing, ground-effect modeling, and wake dissipation for motorsport wings and vehicle body panels using industrial CFD workflows.",
      fee: 399,
      max_capacity: 50,
      current_capacity: 45,
      banner_url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
      status: "Registration Open",
      badge: "Industry Certified",
      prize_pool: "Licensed Software Credits",
      rules: [
        "Basic knowledge of fluid dynamics recommended.",
        "Workstation provided; software licenses loaded on site."
      ],
      tiers: [
        { name: "Individual Seat", price: 399, description: "Workstation terminal access & training certification" }
      ]
    },
    {
      id: "evt-06",
      slug: "national-gokart-enduro-2026",
      title: "Collegiate Karting Grand Prix & 100-Lap Enduro",
      category: "Motorsport",
      date: "2026-11-18",
      end_date: "2026-11-19",
      time: "07:30 AM - 07:00 PM IST",
      venue: "FISAT Asphalt Speedway Circuit",
      description: "High-octane wheel-to-wheel sprint and 100-lap endurance challenge for internal combustion and electric karts. Timed pit-stops, tire strategy, and driver swaps.",
      fee: 1800,
      max_capacity: 40,
      current_capacity: 34,
      banner_url: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
      status: "Registration Open",
      badge: "Track Battle",
      prize_pool: "₹ 1,50,000",
      rules: [
        "Roll hoop and side-pod impact absorption compliance check.",
        "Minimum driver weight compensation ballasts checked on scales.",
        "Mandatory transponder mounting for live timing."
      ],
      tiers: [
        { name: "Team Registration", price: 1800, description: "Kart entry + 4 driver passes + mechanic crew access" },
        { name: "Spectator Day Pass", price: 100, description: "Full trackside grandstand access" }
      ]
    }
  ],
  registrations: [
    {
      id: "reg-01",
      ticket_code: "SAE-2026-A109",
      event_id: "evt-01",
      full_name: "Kiran Joseph",
      email: "kiran.j@gect.ac.in",
      phone: "+91 98471 23456",
      college: "Government Engineering College, Thrissur",
      team_name: "Torque Warriors GECT",
      ticket_tier: "Team Registration",
      amount_paid: 1500,
      checked_in: true,
      created_at: "2026-09-18T10:30:00Z"
    },
    {
      id: "reg-02",
      ticket_code: "SAE-2026-B244",
      event_id: "evt-01",
      full_name: "Meera Krishnan",
      email: "meera.k@cet.ac.in",
      phone: "+91 97455 88990",
      college: "College of Engineering, Trivandrum",
      team_name: "CET Apex Racers",
      ticket_tier: "Team Registration",
      amount_paid: 1500,
      checked_in: false,
      created_at: "2026-09-19T14:15:00Z"
    },
    {
      id: "reg-03",
      ticket_code: "SAE-2026-C891",
      event_id: "evt-03",
      full_name: "Rohan Varghese",
      email: "rohan.v@fisat.ac.in",
      phone: "+91 94470 11223",
      college: "Federal Institute of Science and Technology",
      team_name: "SkyByte AI",
      ticket_tier: "Hacker Team Pass (up to 4)",
      amount_paid: 800,
      checked_in: false,
      created_at: "2026-09-20T09:00:00Z"
    },
    {
      id: "reg-04",
      ticket_code: "SAE-2026-D402",
      event_id: "evt-04",
      full_name: "Ananya Pillai",
      email: "ananya.p@scmsgroup.org",
      phone: "+91 99955 44332",
      college: "SCMS School of Engineering",
      team_name: "Indie EV Enthusiast",
      ticket_tier: "Student Workshop Pass",
      amount_paid: 499,
      checked_in: true,
      created_at: "2026-09-21T16:45:00Z"
    }
  ],
  schedules: [
    {
      id: "sch-01",
      event_id: "evt-01",
      day: "Day 1 - Oct 15",
      time_slot: "08:30 AM - 12:00 PM",
      activity_title: "Technical Scrutineering & Safety Ingress / Egress Tests",
      speaker_host: "SAE Technical Inspection Board",
      location: "Main Pit Bay Garage"
    },
    {
      id: "sch-02",
      event_id: "evt-01",
      day: "Day 1 - Oct 15",
      time_slot: "01:30 PM - 05:00 PM",
      activity_title: "Design Evaluation & Cost Analysis Presentation",
      speaker_host: "Automotive Industry Jury Panel",
      location: "Seminar Hall Complex"
    },
    {
      id: "sch-03",
      event_id: "evt-01",
      day: "Day 2 - Oct 16",
      time_slot: "09:00 AM - 01:00 PM",
      activity_title: "Dynamic Trials: Acceleration, Brake Test & Rock Crawl",
      speaker_host: "Chief Safety Marshals",
      location: "Off-Road Proving Course B"
    },
    {
      id: "sch-04",
      event_id: "evt-01",
      day: "Day 3 - Oct 17",
      time_slot: "10:00 AM - 02:00 PM",
      activity_title: "The Great 4-Hour National Endurance Race",
      speaker_host: "Race Control & Track Marshals",
      location: "Full Circuit Arena"
    },
    {
      id: "sch-05",
      event_id: "evt-01",
      day: "Day 3 - Oct 17",
      time_slot: "03:30 PM - 05:30 PM",
      activity_title: "Podium Ceremony & Trophy Presentation",
      speaker_host: "SAE FISAT Governing Council",
      location: "Central Amphitheatre"
    }
  ],
  announcements: [
    {
      id: "ann-01",
      title: "Scrutineering Slot Bookings for National BAJA 2026 are Live",
      content: "All 40 confirmed teams can now select their preferred morning or afternoon technical inspection bay in the portal.",
      badge: "Urgent",
      date: "2026-09-21"
    },
    {
      id: "ann-02",
      title: "EV Battery Pack Masterclass limited seats remaining",
      content: "Due to safety equipment ratios, hands-on spot welding lab capacity is capped at 80 attendees.",
      badge: "Update",
      date: "2026-09-20"
    },
    {
      id: "ann-03",
      title: "FRC Zeon secures 1st Place at ETWDC Prelims",
      content: "Kudos to our student team for securing the highest dynamic score in the national qualifier!",
      badge: "Victory",
      date: "2026-09-19"
    }
  ],
  memberships: [
    {
      id: "mem-01",
      membership_id: "SAE-MEM-2026-0182",
      full_name: "Kavya Menon",
      email: "kavya.m@fisat.ac.in",
      phone: "+91 94472 88192",
      student_id: "FIT23ME045",
      college: "Federal Institute of Science and Technology",
      department: "Mechanical Engineering",
      year: "3rd Year (Semester 5)",
      preferred_division: "FRC Forza — BAJA Off-Road",
      subsystem: "Chassis & Roll-cage Dynamics",
      tier: "Racing Crew Competitor",
      amount_paid: 750,
      status: "Active / Verified",
      valid_until: "2027-08-31",
      created_at: "2026-09-01T10:00:00Z"
    },
    {
      id: "mem-02",
      membership_id: "SAE-MEM-2026-0249",
      full_name: "Rahul Nair",
      email: "rahul.n@fisat.ac.in",
      phone: "+91 97455 12001",
      student_id: "FIT22EE021",
      college: "Federal Institute of Science and Technology",
      department: "Electrical & Electronics Engineering",
      year: "4th Year (Semester 7)",
      preferred_division: "FRC Zeon — Electric Mobility",
      subsystem: "Battery Management & Thermal Sim",
      tier: "Team Captain & Executive",
      amount_paid: 1200,
      status: "Active / Verified",
      valid_until: "2027-08-31",
      created_at: "2026-09-02T11:30:00Z"
    },
    {
      id: "mem-03",
      membership_id: "SAE-MEM-2026-0315",
      full_name: "Adithya Prasad",
      email: "adithya.p@fisat.ac.in",
      phone: "+91 98950 44321",
      student_id: "FIT24CS112",
      college: "Federal Institute of Science and Technology",
      department: "Computer Science & Engineering",
      year: "2nd Year (Semester 3)",
      preferred_division: "FRC Stellar — Autonomous UAV",
      subsystem: "ROS2 & LiDAR SLAM",
      tier: "Student Apprentice",
      amount_paid: 350,
      status: "Pending Review",
      valid_until: "2027-08-31",
      created_at: "2026-09-15T15:20:00Z"
    }
  ]
};

// Database persistence manager
class DatabaseManager {
  constructor() {
    this.data = this.loadData();
  }

  loadData() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (!parsed.memberships || !Array.isArray(parsed.memberships)) {
          parsed.memberships = JSON.parse(JSON.stringify(SEED_DATA.memberships));
        }
        return parsed;
      }
    } catch (err) {
      console.warn("Could not read db file, initializing with seed data:", err.message);
    }
    this.saveData(SEED_DATA);
    return JSON.parse(JSON.stringify(SEED_DATA));
  }

  saveData(dataToSave) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave || this.data, null, 2), 'utf8');
    } catch (err) {
      console.error("Error writing database file:", err);
    }
  }

  // Events
  getEvents(filter = {}) {
    let list = [...this.data.events];
    if (filter.category && filter.category !== 'All') {
      list = list.filter(e => e.category.toLowerCase() === filter.category.toLowerCase());
    }
    if (filter.status && filter.status !== 'All') {
      list = list.filter(e => e.status.toLowerCase().includes(filter.status.toLowerCase()));
    }
    if (filter.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(e => 
        e.title.toLowerCase().includes(q) || 
        e.description.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q)
      );
    }
    return list;
  }

  getEventById(id) {
    return this.data.events.find(e => e.id === id || e.slug === id) || null;
  }

  createEvent(eventData) {
    const id = `evt-${Date.now()}`;
    const slug = (eventData.title || id).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newEvent = {
      id,
      slug,
      title: eventData.title || "Untitled Event",
      category: eventData.category || "Motorsport",
      date: eventData.date || new Date().toISOString().split('T')[0],
      end_date: eventData.end_date || eventData.date,
      time: eventData.time || "09:00 AM - 05:00 PM IST",
      venue: eventData.venue || "FISAT Campus, Angamaly",
      description: eventData.description || "",
      fee: Number(eventData.fee) || 0,
      max_capacity: Number(eventData.max_capacity) || 100,
      current_capacity: Number(eventData.current_capacity) || 0,
      banner_url: eventData.banner_url || "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
      status: eventData.status || "Registration Open",
      badge: eventData.badge || "New",
      prize_pool: eventData.prize_pool || "Trophies & Certificates",
      rules: Array.isArray(eventData.rules) ? eventData.rules : [eventData.rules || "Standard safety and code of conduct apply."],
      tiers: eventData.tiers || [
        { name: "Standard Registration", price: Number(eventData.fee) || 0, description: "Full event delegate pass" }
      ]
    };
    this.data.events.unshift(newEvent);
    this.saveData();
    return newEvent;
  }

  updateEvent(id, updateData) {
    const idx = this.data.events.findIndex(e => e.id === id || e.slug === id);
    if (idx === -1) return null;
    this.data.events[idx] = { ...this.data.events[idx], ...updateData };
    this.saveData();
    return this.data.events[idx];
  }

  deleteEvent(id) {
    const initialLen = this.data.events.length;
    this.data.events = this.data.events.filter(e => e.id !== id && e.slug !== id);
    if (this.data.events.length !== initialLen) {
      this.saveData();
      return true;
    }
    return false;
  }

  // Competition Teams
  getTeams() {
    return this.data.teams;
  }

  getTeamById(id) {
    return this.data.teams.find(t => t.id === id || t.id.toLowerCase() === id.toLowerCase()) || null;
  }

  // Registrations
  createRegistration(regData) {
    const event = this.getEventById(regData.event_id);
    if (!event) {
      throw new Error("Event not found");
    }

    if (event.current_capacity >= event.max_capacity) {
      throw new Error("Registration is closed. Event has reached maximum capacity.");
    }

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const codePrefix = event.category.substring(0, 3).toUpperCase();
    const ticketCode = `SAE-2026-${codePrefix}${randomNum}`;

    const newReg = {
      id: `reg-${Date.now()}`,
      ticket_code: ticketCode,
      event_id: event.id,
      event_title: event.title,
      full_name: regData.full_name || "Delegate",
      email: regData.email || "",
      phone: regData.phone || "",
      college: regData.college || "Engineering College",
      team_name: regData.team_name || "Individual Participant",
      ticket_tier: regData.ticket_tier || "Standard Pass",
      amount_paid: Number(regData.amount_paid) || event.fee,
      checked_in: false,
      created_at: new Date().toISOString()
    };

    this.data.registrations.unshift(newReg);

    // Update event attendance count
    event.current_capacity = (event.current_capacity || 0) + 1;
    this.saveData();

    return { registration: newReg, event };
  }

  getRegistrations(filter = {}) {
    let list = [...this.data.registrations];
    if (filter.event_id && filter.event_id !== 'All') {
      list = list.filter(r => r.event_id === filter.event_id);
    }
    if (filter.checked_in !== undefined && filter.checked_in !== 'All') {
      const isChecked = filter.checked_in === 'true' || filter.checked_in === true;
      list = list.filter(r => r.checked_in === isChecked);
    }
    if (filter.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(r => 
        r.ticket_code.toLowerCase().includes(q) ||
        r.full_name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.college.toLowerCase().includes(q) ||
        r.team_name.toLowerCase().includes(q)
      );
    }
    return list;
  }

  getRegistrationByTicket(ticketCode) {
    const reg = this.data.registrations.find(
      r => r.ticket_code.toLowerCase() === ticketCode.trim().toLowerCase()
    );
    if (!reg) return null;
    const event = this.getEventById(reg.event_id);
    return { ...reg, event };
  }

  toggleCheckIn(regId) {
    const reg = this.data.registrations.find(r => r.id === regId || r.ticket_code === regId);
    if (!reg) return null;
    reg.checked_in = !reg.checked_in;
    reg.checked_in_at = reg.checked_in ? new Date().toISOString() : null;
    this.saveData();
    return reg;
  }

  // Schedule & Announcements
  getSchedule(eventId) {
    if (eventId) {
      return this.data.schedules.filter(s => s.event_id === eventId);
    }
    return this.data.schedules;
  }

  getAnnouncements() {
    return this.data.announcements;
  }

  // Collegiate Memberships
  createMembership(memData) {
    this.data.memberships = this.data.memberships || [];
    
    // Check if email or student_id already registered
    const existing = this.data.memberships.find(m => 
      m.email.toLowerCase() === (memData.email || '').toLowerCase() ||
      (memData.student_id && m.student_id && m.student_id.toLowerCase() === memData.student_id.toLowerCase())
    );
    if (existing) {
      throw new Error(`Membership record already exists for ${memData.email} (Card ID: ${existing.membership_id})`);
    }

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const membershipId = `SAE-MEM-2026-${randomNum}`;

    const newMember = {
      id: `mem-${Date.now()}`,
      membership_id: membershipId,
      full_name: memData.full_name || 'Collegiate Member',
      email: memData.email || '',
      phone: memData.phone || '',
      student_id: (memData.student_id || '').toUpperCase(),
      college: memData.college || 'Federal Institute of Science and Technology',
      department: memData.department || 'Mechanical Engineering',
      year: memData.year || '1st Year',
      preferred_division: memData.preferred_division || 'General Automotive Engineering',
      subsystem: memData.subsystem || 'Vehicle Dynamics & Fabrication',
      tier: memData.tier || 'Collegiate Membership',
      amount_paid: Number(memData.amount_paid) || 650,
      skills_interest: memData.skills_interest || 'CAD, Fabrication, Motorsports',
      status: 'Active / Verified',
      valid_until: '2027-08-31',
      created_at: new Date().toISOString()
    };

    this.data.memberships.unshift(newMember);
    this.saveData();
    return newMember;
  }

  getMemberships(filter = {}) {
    this.data.memberships = this.data.memberships || [];
    let list = [...this.data.memberships];
    if (filter.tier && filter.tier !== 'All') {
      list = list.filter(m => m.tier.toLowerCase() === filter.tier.toLowerCase());
    }
    if (filter.status && filter.status !== 'All') {
      list = list.filter(m => m.status.toLowerCase().includes(filter.status.toLowerCase()));
    }
    if (filter.department && filter.department !== 'All') {
      list = list.filter(m => m.department.toLowerCase().includes(filter.department.toLowerCase()));
    }
    if (filter.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(m =>
        m.membership_id.toLowerCase().includes(q) ||
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.student_id && m.student_id.toLowerCase().includes(q)) ||
        m.department.toLowerCase().includes(q) ||
        m.preferred_division.toLowerCase().includes(q)
      );
    }
    return list;
  }

  getMembershipById(idOrMemberId) {
    this.data.memberships = this.data.memberships || [];
    const q = (idOrMemberId || '').trim().toLowerCase();
    return this.data.memberships.find(m =>
      m.id.toLowerCase() === q ||
      m.membership_id.toLowerCase() === q ||
      m.email.toLowerCase() === q ||
      (m.student_id && m.student_id.toLowerCase() === q)
    ) || null;
  }

  updateMembershipStatus(id, status) {
    this.data.memberships = this.data.memberships || [];
    const member = this.data.memberships.find(m => m.id === id || m.membership_id === id);
    if (!member) return null;
    member.status = status;
    this.saveData();
    return member;
  }

  // Dashboard Stats
  getStats(isAdmin = false) {
    this.data.memberships = this.data.memberships || [];
    const totalEvents = this.data.events.length;
    const totalTeams = this.data.teams.length;
    const totalRegistrations = this.data.registrations.length;
    const totalMemberships = this.data.memberships.length;
    const activeMembersCount = this.data.memberships.filter(m => m.status.includes('Active')).length;
    const checkedInCount = this.data.registrations.filter(r => r.checked_in).length;
    const totalRevenue = this.data.registrations.reduce((sum, r) => sum + (Number(r.amount_paid) || 0), 0) +
                         this.data.memberships.reduce((sum, m) => sum + (Number(m.amount_paid) || 0), 0);
    const totalMaxCapacity = this.data.events.reduce((sum, e) => sum + (Number(e.max_capacity) || 0), 0);
    const totalCurrentCapacity = this.data.events.reduce((sum, e) => sum + (Number(e.current_capacity) || 0), 0);

    const baseStats = {
      total_events: totalEvents,
      total_teams: totalTeams,
      total_registrations: totalRegistrations,
      total_members: totalMemberships,
      active_members: activeMembersCount,
      checked_in_count: checkedInCount,
      capacity_utilization: totalMaxCapacity > 0 ? Math.round((totalCurrentCapacity / totalMaxCapacity) * 100) : 0
    };

    if (isAdmin) {
      baseStats.total_revenue = totalRevenue;
      baseStats.recent_registrations = this.data.registrations.slice(0, 5);
      baseStats.recent_members = this.data.memberships.slice(0, 5);
    }

    return baseStats;
  }

  // Reset to seed
  resetDatabase() {
    this.data = JSON.parse(JSON.stringify(SEED_DATA));
    this.saveData();
    return true;
  }
}

const db = new DatabaseManager();
module.exports = db;
