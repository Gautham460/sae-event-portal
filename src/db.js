const fs = require('fs');
const path = require('path');
const os = require('os');

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME);
const SEED_DATA_DIR = path.join(__dirname, '..', 'data');
const SEED_DB_FILE = path.join(SEED_DATA_DIR, 'events_store.json');
const DATA_DIR = process.env.DATA_DIR || (IS_SERVERLESS ? path.join(os.tmpdir(), 'sae-data') : SEED_DATA_DIR);
const DB_FILE = path.join(DATA_DIR, 'events_store.json');

try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('Could not initialize DATA_DIR:', err.message);
}

// Initial Seed Data mirroring SAE FISAT collegiate club & national engineering competitions
const SEED_DATA = {
  "teams": [
    {
      "id": "corsa",
      "name": "FRC Corsa",
      "vehicle_type": "GOKART",
      "category_badge": "Go-Kart",
      "competition": "FMAE & MMS",
      "month": "OCTOBER",
      "color_accent": "#DC2626",
      "timeline_color": "#DC2626",
      "tagline": "Precision-tuned sprint go-kart division engineered for maximum apex speed.",
      "description": "FRC Corsa is FISAT's dedicated sprint go-kart division. Focused on lightweight chassis dynamics, high-RPM gearing, and laser-accurate telemetry for national tarmac circuits.",
      "banner_url": "/images/events/event-corsa.jpeg",
      "image_url": "/images/teams/team-corsa.jpeg",
      "specs": {
        "engine": "125cc 2-Stroke Tuned",
        "top_speed": "115 km/h",
        "chassis": "Chromoly 4130 Spaceframe",
        "weight": "84 kg (dry)",
        "tires": "Vega Slick Competition Compounds"
      },
      "lead_name": "Beno Shinu Baby",
      "lead_contact": "benoshinubaby19@gmail.com",
      "members_count": 30,
      "achievements": [
        "Best Acceleration Award - MMS 2025",
        "Top 5 Overall - National Karting Championship",
        "Best Engineering Design Trophy"
      ],
      "socials": {
        "instagram": "https://www.instagram.com/frc_corsa/",
        "linkedin": "https://www.linkedin.com/search/results/all/?keywords=FRC%20CORSA",
        "insta_handle": "frc_corsa",
        "linkedin_name": "FRC CORSA"
      },
      "location": "CoASTT High Performance Centre in Coimbatore, Tamil Nadu"
    },
    {
      "id": "forza",
      "name": "FRC Forza",
      "vehicle_type": "BAJA",
      "category_badge": "BAJA SAE",
      "competition": "SAE BAJA",
      "month": "FEBRUARY",
      "color_accent": "#1D4ED8",
      "timeline_color": "#1D4ED8",
      "tagline": "Purpose-built all-terrain beast that conquers rock crawls, dunes, and 4-hour endurance tracks.",
      "description": "FRC Forza designs, fabricates, and races rugged single-seat ATVs engineered to survive extreme off-road punishment. Features custom locked diffs, high-travel double wishbones, and hardened roll-cages.",
      "banner_url": "/images/events/event-forza.jpeg",
      "image_url": "/images/teams/team-forza.jpeg",
      "specs": {
        "engine": "Briggs & Stratton 10HP Vanguard",
        "suspension": "Custom Fox Podium Double Wishbone (10-inch travel)",
        "chassis": "Continuous Seamless Tubing FIA-Spec",
        "transmission": "Custom CVT with Gaged Tuned Flyweights",
        "curb_weight": "162 kg"
      },
      "lead_name": "Edwin Babu",
      "lead_contact": "edwinbabu2205@gmail.com",
      "members_count": 30,
      "achievements": [
        "Rank 4 Endurance Race - BAJA SAE India 2025",
        "1st Place Rock Crawl & Hill Climb Challenge",
        "Safest Vehicle Award - Pithampur Proving Grounds"
      ],
      "socials": {
        "instagram": "https://www.instagram.com/frc_forza/",
        "linkedin": "https://www.linkedin.com/search/results/all/?keywords=FRC%20FORZA",
        "insta_handle": "frc_forza",
        "linkedin_name": "FRC FORZA"
      },
      "location": "Hyderabad"
    },
    {
      "id": "redline",
      "name": "FRC Redline",
      "vehicle_type": "MOTOGP",
      "category_badge": "MotoGP",
      "competition": "FMAE",
      "month": "OCTOBER",
      "color_accent": "#B91C1C",
      "timeline_color": "#B91C1C",
      "tagline": "Two-wheeled supersport prototype engineered from the ground up for high-angle lean angles.",
      "description": "Redline pioneers university-level motorcycle engineering. Complete aerodynamic fairings, custom trellis chassis, and rider telemetry dialled in from computer telemetry.",
      "banner_url": "/images/events/event-redline.jpeg",
      "image_url": "/images/teams/team-redline.jpeg",
      "specs": {
        "powertrain": "250cc DOHC Liquid Cooled",
        "chassis": "Trellis Chromium Molybdenum",
        "lean_angle": "58 degrees capability",
        "electronics": "Custom CAN-bus with Quickshifter",
        "weight": "102 kg"
      },
      "lead_name": "Toms Pattara",
      "lead_contact": "pattaratoms@gmail.com",
      "members_count": 33,
      "achievements": [
        "Pole Position - FMAE Moto Qualifying 2025",
        "Best Aerodynamic Package Innovation",
        "Fastest Lap Award - Kari Motor Speedway"
      ],
      "socials": {
        "instagram": "https://www.instagram.com/frc.redline/",
        "linkedin": "https://www.linkedin.com/search/results/all/?keywords=FRC%20REDLINE",
        "insta_handle": "frc.redline",
        "linkedin_name": "FRC REDLINE"
      },
      "location": "Coimbatore"
    },
    {
      "id": "zeon",
      "name": "FRC Zeon",
      "vehicle_type": "E SCOOTER",
      "category_badge": "E-Scooter",
      "competition": "ETWDC",
      "month": "JANUARY",
      "color_accent": "#0D9488",
      "timeline_color": "#0D9488",
      "tagline": "Clean electric mobility engineered for next-generation urban transit.",
      "description": "FRC Zeon focuses on electrified micro-mobility. The team crafts custom modular lithium battery packs, in-house CAN Battery Management Systems (BMS), and regenerative braking controllers.",
      "banner_url": "/images/events/event-zeon.jpeg",
      "image_url": "/images/teams/team-zeon.jpeg",
      "specs": {
        "motor": "4.5 kW Mid-Drive PMSM",
        "battery_pack": "72V 45Ah NMC Smart Thermal Pack",
        "range": "120 km per charge",
        "acceleration": "0-50 km/h in 3.4 seconds",
        "bms": "Custom IoT-enabled Telemetry Controller"
      },
      "lead_name": "Nihal Kp",
      "lead_contact": "nihalkp005@gmail.com",
      "members_count": 10,
      "achievements": [
        "1st Place Overall - ETWDC National 2025",
        "Best Battery Thermal Management Innovation",
        "Clean Tech Student Patent Award"
      ],
      "socials": {
        "instagram": "https://www.instagram.com/frc.zeon/",
        "linkedin": "https://www.linkedin.com/search/results/all/?keywords=FRC%20ZEON",
        "insta_handle": "frc.zeon",
        "linkedin_name": "FRC ZEON"
      },
      "location": "Chennai"
    },
    {
      "id": "kaizen",
      "name": "FRC Kaizen",
      "vehicle_type": "F1",
      "category_badge": "Formula Student",
      "competition": "IMPERIAL & FORMULA BHARATH",
      "month": "NOVEMBER & JANUARY",
      "color_accent": "#D97706",
      "timeline_color": "#D97706",
      "tagline": "Formula-style open-wheel single seater engineered for peak aerodynamic downforce.",
      "description": "Kaizen represents the pinnacle of collegiate motorsport engineering at FISAT. Incorporating carbon-fiber aerofoils, undertray venturis, pushrod suspensions, and real-time motec engine management.",
      "banner_url": "/images/events/event-kaizen.jpeg",
      "image_url": "/images/teams/team-kaizen.jpeg",
      "specs": {
        "engine": "KTM Duke 390 Balanced & Ported",
        "aero_package": "Carbon Fiber Front & Rear Multi-element Wings",
        "downforce": "85 kg @ 80 km/h",
        "acceleration_0_100": "3.8 seconds",
        "suspension": "Double Wishbone with Push-rod Dampers"
      },
      "lead_name": "Pradhamesh Prasad Pillai",
      "lead_contact": "pradhameshprasad@gmail.com",
      "members_count": 35,
      "achievements": [
        "Best Cost & Manufacturing Report - Formula Bharat",
        "3rd Place Skidpad & Dynamic Autocross",
        "Spirit of Formula Student Trophy"
      ],
      "socials": {
        "instagram": "https://www.instagram.com/frc_kaizen/",
        "linkedin": "https://www.linkedin.com/search/results/all/?keywords=FRC%20KAIZEN",
        "insta_handle": "frc_kaizen",
        "linkedin_name": "FRC KAIZEN"
      },
      "location": "Kari Motor Speedway, Coimbatore"
    },
    {
      "id": "stellar",
      "name": "FRC Stellar",
      "vehicle_type": "DRONE",
      "category_badge": "Drone / UAV",
      "competition": "ADDC (AUTONOMOUS DRONE DEVELOPMENT CHALLENGE)",
      "month": "SEPTEMBER",
      "color_accent": "#7C3AED",
      "timeline_color": "#7C3AED",
      "tagline": "Autonomous aerial platform equipped with AI perception, obstacle avoidance, and precision navigation.",
      "description": "FRC Stellar designs multi-rotor and VTOL aerial platforms. Harnessing ROS2, Jetson edge AI computing, stereo vision depth mapping, and precision payload dropping systems.",
      "banner_url": "/images/events/event-stellar.jpeg",
      "image_url": "/images/teams/team-stellar.jpeg",
      "specs": {
        "airframe": "Toray T700 Carbon Fiber Hexacopter",
        "compute": "NVIDIA Jetson Orin Nano + Pixhawk 6X",
        "perception": "Stereolabs ZED 2i Stereo Vision + LiDAR",
        "endurance": "38 minutes hover",
        "payload_capacity": "3.5 kg payload release"
      },
      "lead_name": "Aaliya M A",
      "lead_contact": "aaliyakabeer05@gmail.com",
      "members_count": 10,
      "achievements": [
        "1st Place Autonomous Navigation - ADDC 2025",
        "Best Computer Vision Algorithm Implementation",
        "Fastest Target Recognition Award"
      ],
      "socials": {
        "instagram": "https://www.instagram.com/frc_stellar/",
        "linkedin": "https://www.linkedin.com/search/results/all/?keywords=FRC%20STELLAR",
        "insta_handle": "frc_stellar",
        "linkedin_name": "STELLAR"
      },
      "location": "Chengalpattu, Tamil Nadu, India"
    },
    {
      "id": "falcon",
      "name": "FRC Falcon",
      "vehicle_type": "FLIGHT",
      "category_badge": "Aerospace",
      "competition": "DDC (DRONE DEVELOPMENT CHALLENGE)",
      "month": "OCTOBER",
      "color_accent": "#EA580C",
      "timeline_color": "#EA580C",
      "tagline": "Fixed-wing long-endurance aircraft tailored for aero-modelling and heavy payload air-drops.",
      "description": "Falcon develops high-aspect ratio fixed-wing UAVs. With balsa-carbon hybrid spars, laminar flow airfoils, long-range telemetry links, and aerodynamic wind-tunnel validation.",
      "banner_url": "/images/events/event-falcon.jpeg",
      "image_url": "/images/teams/team-falcon.jpeg",
      "specs": {
        "wingspan": "2.4 meters",
        "mtow": "6.5 kg Max Takeoff Weight",
        "glide_ratio": "14:1",
        "range": "25 km operational radius",
        "propulsion": "High Torque Sunnysky Brushless Motor"
      },
      "lead_name": "Division Lead (To Be Decided)",
      "lead_contact": "saefisat@gmail.com",
      "members_count": 8,
      "achievements": [
        "Payload Fraction Champion - DDC 2025",
        "Aero Design Excellence First Runner-Up",
        "Longest Sustained Flight Record"
      ],
      "socials": {
        "instagram": "https://www.instagram.com/sae_fisat/",
        "linkedin": "https://www.linkedin.com/company/sae-fisat",
        "insta_handle": "sae_fisat",
        "linkedin_name": "SAE FISAT"
      },
      "location": "KCG College of Technology in Chennai, Tamil Nadu"
    },
    {
      "id": "ionix",
      "name": "FRC Ionix",
      "vehicle_type": "GOKART",
      "category_badge": "EV Kart",
      "competition": "GKDC",
      "month": "FEBRUARY",
      "color_accent": "#1E3A8A",
      "timeline_color": "#1E3A8A",
      "tagline": "Instant electric torque, regenerative braking, and track-dominating power-to-weight ratio.",
      "description": "FRC Ionix pushes university electric karting to the limit. Featuring high-discharge lithium packs, liquid-cooled BLDC motors, and custom lightweight magnesium hubs.",
      "banner_url": "/images/events/event-ionix.jpeg",
      "image_url": "/images/teams/team-ionix.jpeg",
      "specs": {
        "motor": "12 kW Liquid-Cooled Brushless Motor",
        "torque": "78 Nm instantaneous torque",
        "battery": "48V 60Ah High Discharge Pouch Cells",
        "top_speed": "105 km/h",
        "telemetry": "Live Cloud Dashboard & Lap Time Tracking"
      },
      "lead_name": "NIVED SUNIL N",
      "lead_contact": "nnivedsunilp@gmail.com",
      "members_count": 33,
      "achievements": [
        "National Champion GKDC Electric 2025",
        "Best Powertrain Innovation Award",
        "Fastest Autocross Lap Trophy"
      ],
      "socials": {
        "instagram": "https://www.instagram.com/frc.ionix/",
        "linkedin": "https://www.linkedin.com/search/results/all/?keywords=FRC%20IONIX",
        "insta_handle": "frc.ionix",
        "linkedin_name": "FRC IONIX"
      },
      "location": "Coimbatore"
    },
    {
      "id": "vortex",
      "name": "FRC Vortex",
      "vehicle_type": "CYCLE",
      "category_badge": "Cycle / HPVC",
      "competition": "DDC",
      "month": "OCTOBER",
      "color_accent": "#0284C7",
      "timeline_color": "#0284C7",
      "tagline": "Lightweight custom cycle engineered for human-powered efficiency and endurance challenge.",
      "description": "FRC Vortex pioneers sustainable human-powered vehicles and advanced lightweight structures. Custom formed aluminum alloy frame, disc brakes, and aerodynamically optimized rider geometry.",
      "banner_url": "/images/events/event-vortex.jpeg",
      "image_url": "/images/teams/team-vortex.jpeg",
      "specs": {
        "frame": "Custom Monocoque / Alloy Chassis",
        "drivetrain": "Precision Gear Drive with Aero Fairing",
        "braking": "Dual Mechanical Disc Rotors",
        "weight": "10.8 kg",
        "wheels": "Aerodynamic Double-Wall Rims"
      },
      "lead_name": "Nihal Kp",
      "lead_contact": "nihalkp005@gmail.com",
      "members_count": 14,
      "achievements": [
        "Best Lightweight Structural Design Award",
        "National Innovation Challenge Finalist",
        "Top Design Report - DDC / HPVC"
      ],
      "socials": {
        "instagram": "https://www.instagram.com/frc_vortex/",
        "linkedin": "https://www.linkedin.com/search/results/all/?keywords=FRC%20VORTEX",
        "insta_handle": "frc_vortex",
        "linkedin_name": "FRC VORTEX"
      },
      "location": "Kollam"
    }
  ],
  "events": [
    {
      "id": "evt-01",
      "slug": "morphin-motorsports-2026",
      "title": "Morphin Motorsports",
      "team": "FRC Corsa",
      "category": "Motorsport",
      "date": "2026-10-04",
      "end_date": "2026-10-07",
      "time": "08:30 AM - 05:30 PM IST",
      "venue": "CoASTT High Performance Centre in Coimbatore, Tamil Nadu",
      "description": "National sprint karting showdown featuring FRC Corsa at Morphin Motorsports. High-RPM cornering apex dynamics, laser telemetry data logging, and wheel-to-wheel endurance sprint cup.",
      "fee": 0,
      "max_capacity": 35,
      "current_capacity": 0,
      "banner_url": "/images/events/event-corsa.jpeg",
      "status": "Registration Open",
      "badge": "Track Battle",
      "prize_pool": "₹ 1,50,000",
      "rules": [
        "FMAE and MMS competition sporting regulations apply.",
        "Roll-hoop and side-impact absorption structure inspection mandatory.",
        "DOT/SNELL certified helmet and race suit required."
      ],
      "tiers": [
        {
          "name": "Race Team Entry",
          "price": 0,
          "description": "Kart team registration + 4 driver passes & pit crew access"
        },
        {
          "name": "Spectator Day Pass",
          "price": 0,
          "description": "Grandstand seating & paddock viewing"
        }
      ],
      "team_id": "corsa"
    },
    {
      "id": "evt-02",
      "slug": "autonomous-drone-development-challenge-2026",
      "title": "Autonomous Drone Development Challenge",
      "team": "FRC Stellar",
      "category": "Autonomous AI / UAV",
      "date": "2026-10-16",
      "end_date": "2026-10-17",
      "time": "09:00 AM - 05:00 PM IST",
      "venue": "Chengalpattu, Tamil Nadu, India",
      "description": "Autonomous aerial robotics challenge powered by FRC Stellar in the Autonomous Drone Development Challenge. Precision obstacle avoidance, LiDAR SLAM point clouds, and AI target recognition payload drop.",
      "fee": 0,
      "max_capacity": 20,
      "current_capacity": 0,
      "banner_url": "/images/events/event-stellar.jpeg",
      "status": "Registration Open",
      "badge": "AI & Aerospace",
      "prize_pool": "₹ 1,00,000",
      "rules": [
        "UAV must operate fully autonomously during mission course.",
        "Geofencing fail-safe and manual pilot kill-switch mandatory.",
        "Maximum takeoff weight under 5.0 kg."
      ],
      "tiers": [
        {
          "name": "Drone Team Entry",
          "price": 0,
          "description": "Team registration + flight paddock workbench + telemetry pass"
        },
        {
          "name": "Observer Pass",
          "price": 0,
          "description": "Ground station viewing access"
        }
      ],
      "team_id": "stellar"
    },
    {
      "id": "evt-03",
      "slug": "fmae-moto-student-championship-2026",
      "title": "FMAE National Moto Student Championship 2026",
      "team": "FRC Redline",
      "category": "Motorsport",
      "date": "2026-10-31",
      "end_date": "2026-11-04",
      "time": "08:00 AM - 06:00 PM IST",
      "venue": "Coimbatore, Tamil Nadu",
      "description": "Two-wheeled supersport university prototype challenge with FRC Redline. Trellis chassis dynamics, 58-degree lean angle telemetry, and dynamic qualifying heats.",
      "fee": 0,
      "max_capacity": 35,
      "current_capacity": 0,
      "banner_url": "/images/events/event-redline.jpeg",
      "status": "Registration Open",
      "badge": "High Octane",
      "prize_pool": "₹ 1,80,000",
      "rules": [
        "FIM technical compliance and scrutineering checks mandatory.",
        "Full leather racing suit with CE level-2 armor required.",
        "Engine displacement capped per category specs."
      ],
      "tiers": [
        {
          "name": "Racer Team Entry",
          "price": 0,
          "description": "Motorcycle prototype team entry + pit crew credential"
        },
        {
          "name": "Paddock Pass",
          "price": 0,
          "description": "Pit walk and spectator grandstand access"
        }
      ],
      "team_id": "redline"
    },
    {
      "id": "evt-04",
      "slug": "bicycle-design-challenge-2026",
      "title": "Bicycle Design Challenge",
      "team": "FRC Vortex",
      "category": "Vehicle Design",
      "date": "2026-11-15",
      "end_date": "2026-11-18",
      "time": "09:30 AM - 04:30 PM IST",
      "venue": "Kollam, Kerala",
      "description": "Pioneering lightweight custom sheet-aluminum monocoque bicycle design in the Bicycle Design Challenge with FRC Vortex. Structural stiffness analysis, sprint drag trials, and sustainable mobility innovation.",
      "fee": 0,
      "max_capacity": 10,
      "current_capacity": 0,
      "banner_url": "/images/events/event-vortex.jpeg",
      "status": "Registration Open",
      "badge": "Innovation",
      "prize_pool": "₹ 75,000",
      "rules": [
        "Frame must feature student-fabricated monocoque or hybrid structure.",
        "Dual braking system and rollover protection compliance check.",
        "Helmets mandatory for all dynamic sprint runs."
      ],
      "tiers": [
        {
          "name": "Design Team Entry",
          "price": 0,
          "description": "Full team entry + design presentation slot"
        },
        {
          "name": "Student Pass",
          "price": 0,
          "description": "Exhibition and track trial access"
        }
      ],
      "team_id": "vortex"
    },
    {
      "id": "evt-05",
      "slug": "national-baja-challenge-2027",
      "title": "National BAJA & All-Terrain Championship 2027",
      "team": "FRC Forza",
      "category": "Motorsport",
      "date": "2027-01-05",
      "end_date": "2027-01-10",
      "time": "08:00 AM - 06:00 PM IST",
      "venue": "Hyderabad, Telangana",
      "description": "The flagship national inter-collegiate off-road challenge with FRC Forza. 40+ engineering teams battle through rock crawls, hill climbs, and a grueling 4-hour endurance finale.",
      "fee": 0,
      "max_capacity": 40,
      "current_capacity": 0,
      "banner_url": "/images/events/event-forza.jpeg",
      "status": "Registration Open",
      "badge": "Flagship Event",
      "prize_pool": "₹ 2,50,000",
      "rules": [
        "Teams must be SAEINDIA registered collegiate members.",
        "Vehicle must pass static technical inspection and tilt test (45 degrees).",
        "Fire-retardant suit, SNELL/DOT certified helmets, and neck restraints mandatory.",
        "Team size maximum 25 students with up to 4 registered drivers."
      ],
      "tiers": [
        {
          "name": "Team Registration",
          "price": 0,
          "description": "Full competition team entry including pit bay & 25 pit passes"
        },
        {
          "name": "Student Spectator Pass",
          "price": 0,
          "description": "All-day paddock & spectator grandstand access"
        },
        {
          "name": "VIP Trackside Access",
          "price": 0,
          "description": "Pit walk, telemetry booth access, and event merchandise pack"
        }
      ],
      "team_id": "forza"
    },
    {
      "id": "evt-06",
      "slug": "etwdc-electric-two-wheeler-challenge-2027",
      "title": "ETWDC Electric Two-Wheeler Design Competition 2027",
      "team": "FRC Zeon",
      "category": "Electric Mobility",
      "date": "2027-01-12",
      "end_date": "2027-01-15",
      "time": "09:00 AM - 05:00 PM IST",
      "venue": "Chennai, Tamil Nadu",
      "description": "Next-generation electric scooter and micro-mobility showcase with FRC Zeon. Custom NMC modular battery packs, thermal simulation, and regenerative braking controllers.",
      "fee": 0,
      "max_capacity": 10,
      "current_capacity": 0,
      "banner_url": "/images/events/event-zeon.jpeg",
      "status": "Registration Open",
      "badge": "EV Technology",
      "prize_pool": "₹ 1,20,000",
      "rules": [
        "High-voltage electrical isolation and safety interlock validation.",
        "BMS active thermal runaway protection compliance check.",
        "Regenerative braking efficiency measurement on dyno."
      ],
      "tiers": [
        {
          "name": "EV Team Registration",
          "price": 0,
          "description": "Team entry with charging station access"
        },
        {
          "name": "Technical Delegate Pass",
          "price": 0,
          "description": "Design presentation & test track viewing"
        }
      ],
      "team_id": "zeon"
    },
    {
      "id": "evt-07",
      "slug": "formula-bharat-kaizen-2027",
      "title": "Formula Bharat & Student Imperial Championship 2027",
      "team": "FRC Kaizen",
      "category": "Motorsport",
      "date": "2027-01-19",
      "end_date": "2027-01-24",
      "time": "08:30 AM - 06:30 PM IST",
      "venue": "Kari Motor Speedway, Coimbatore, Tamil Nadu",
      "description": "Premier open-wheel Formula Student championship with FRC Kaizen / SUPRA racecar. Skidpad cornering, 75m acceleration sprint, and precision autocross slalom judged by OEM engineers.",
      "fee": 0,
      "max_capacity": 40,
      "current_capacity": 0,
      "banner_url": "/images/events/event-kaizen.jpeg",
      "status": "Registration Open",
      "badge": "Premier Formula",
      "prize_pool": "₹ 2,00,000",
      "rules": [
        "Formula student regulations apply (combustion or EV classes).",
        "Aero appendages must withstand standard structural load checks.",
        "Driver egress test under 5 seconds required before track entry."
      ],
      "tiers": [
        {
          "name": "Race Team Entry",
          "price": 0,
          "description": "Formula team entry with telemetry stall"
        },
        {
          "name": "General Admission",
          "price": 0,
          "description": "Grandstand spectator seating"
        }
      ],
      "team_id": "kaizen"
    },
    {
      "id": "evt-08",
      "slug": "ddc-drone-development-challenge-2027",
      "title": "DDC Drone Development Challenge",
      "team": "FRC Falcon",
      "category": "Aerospace",
      "date": "2027-02-08",
      "end_date": "2027-02-12",
      "time": "08:00 AM - 04:30 PM IST",
      "venue": "KCG College of Technology in Chennai, Tamil Nadu",
      "description": "High-aspect ratio fixed-wing flight competition with FRC Falcon in the DDC Drone Development Challenge. Heavy payload fraction airdrop, balsa-carbon spars, laminar flow analysis, and 25km telemetry radius navigation.",
      "fee": 0,
      "max_capacity": 10,
      "current_capacity": 0,
      "banner_url": "/images/events/event-falcon.jpeg",
      "status": "Registration Open",
      "badge": "Aero Challenge",
      "prize_pool": "₹ 1,10,000",
      "rules": [
        "Wingspan and Max Takeoff Weight verified against category regulations.",
        "Fail-safe return-to-launch (RTL) mode verification required.",
        "Target drop accuracy within 5-meter circle for maximum points."
      ],
      "tiers": [
        {
          "name": "Flight Team Entry",
          "price": 0,
          "description": "Aircraft entry + flight line pit tent pass"
        },
        {
          "name": "Spectator Pass",
          "price": 0,
          "description": "Flight line viewing area access"
        }
      ],
      "team_id": "falcon"
    },
    {
      "id": "evt-09",
      "slug": "gkdc-electric-kart-championship-2027",
      "title": "GKDC National Electric Go-Kart Championship 2027",
      "team": "FRC Ionix",
      "category": "Motorsport",
      "date": "2027-02-17",
      "end_date": "2027-02-21",
      "time": "09:00 AM - 06:00 PM IST",
      "venue": "Coimbatore, Tamil Nadu",
      "description": "High-voltage electric karting showdown with FRC Ionix. Instant 78Nm electric torque, regenerative braking calibration, and fast-paced wheel-to-wheel national sprint races.",
      "fee": 0,
      "max_capacity": 35,
      "current_capacity": 0,
      "banner_url": "/images/events/event-ionix.jpeg",
      "status": "Registration Open",
      "badge": "High Voltage",
      "prize_pool": "₹ 1,60,000",
      "rules": [
        "GKDC Electric category rules and battery safety check mandatory.",
        "Insulated master kill-switch and high-voltage indicator required.",
        "Certified race suit, gloves, and helmet mandatory."
      ],
      "tiers": [
        {
          "name": "EV Kart Team Registration",
          "price": 0,
          "description": "Kart registration + battery charging bay + 4 team passes"
        },
        {
          "name": "Paddock Spectator Pass",
          "price": 0,
          "description": "Pit walk and spectator grandstand access"
        }
      ],
      "team_id": "ionix"
    }
  ],
  "registrations": [],
  "members": [],
  "schedules": [
    {
      "id": "tl-1",
      "team": "FRC CORSA",
      "vehicle": "GOKART",
      "competition": "FMAE & MMS",
      "month": "OCTOBER",
      "color": "#DC2626",
      "day": "OCTOBER",
      "time_slot": "FMAE & MMS",
      "activity_title": "FRC CORSA — GOKART",
      "location": "CoASTT High Performance Centre in Coimbatore, Tamil Nadu",
      "speaker_host": "SAE FISAT FRC CORSA"
    },
    {
      "id": "tl-2",
      "team": "FRC FORZA",
      "vehicle": "BAJA",
      "competition": "SAE BAJA",
      "month": "FEBRUARY",
      "color": "#1D4ED8",
      "day": "FEBRUARY",
      "time_slot": "SAE BAJA",
      "activity_title": "FRC FORZA — BAJA",
      "location": "Hyderabad",
      "speaker_host": "SAE FISAT FRC FORZA"
    },
    {
      "id": "tl-3",
      "team": "FRC REDLINE",
      "vehicle": "MOTOGP",
      "competition": "FMAE",
      "month": "OCTOBER",
      "color": "#B91C1C",
      "day": "OCTOBER",
      "time_slot": "FMAE",
      "activity_title": "FRC REDLINE — MOTOGP",
      "location": "Coimbatore",
      "speaker_host": "SAE FISAT FRC REDLINE"
    },
    {
      "id": "tl-4",
      "team": "FRC ZEON",
      "vehicle": "E SCOOTER",
      "competition": "ETWDC",
      "month": "JANUARY",
      "color": "#0D9488",
      "day": "JANUARY",
      "time_slot": "ETWDC",
      "activity_title": "FRC ZEON — E SCOOTER",
      "location": "Chennai",
      "speaker_host": "SAE FISAT FRC ZEON"
    },
    {
      "id": "tl-5",
      "team": "FRC KAIZEN",
      "vehicle": "F1",
      "competition": "IMPERIAL & FORMULA BHARATH",
      "month": "NOVEMBER & JANUARY",
      "color": "#D97706",
      "day": "NOVEMBER & JANUARY",
      "time_slot": "IMPERIAL & FORMULA BHARATH",
      "activity_title": "FRC KAIZEN — F1",
      "location": "Kari Motor Speedway, Coimbatore",
      "speaker_host": "SAE FISAT FRC KAIZEN"
    },
    {
      "id": "tl-6",
      "team": "FRC STELLAR",
      "vehicle": "DRONE",
      "competition": "ADDC (AUTONOMOUS DRONE DEVELOPMENT CHALLENGE)",
      "month": "SEPTEMBER",
      "color": "#7C3AED",
      "day": "SEPTEMBER",
      "time_slot": "ADDC (AUTONOMOUS DRONE DEVELOPMENT CHALLENGE)",
      "activity_title": "FRC STELLAR — DRONE",
      "location": "Chengalpattu, Tamil Nadu, India",
      "speaker_host": "SAE FISAT FRC STELLAR"
    },
    {
      "id": "tl-7",
      "team": "FRC FALCON",
      "vehicle": "FLIGHT",
      "competition": "DDC (DRONE DEVELOPMENT CHALLENGE)",
      "month": "OCTOBER",
      "color": "#EA580C",
      "day": "OCTOBER",
      "time_slot": "DDC (DRONE DEVELOPMENT CHALLENGE)",
      "activity_title": "FRC FALCON — FLIGHT",
      "location": "KCG College of Technology in Chennai, Tamil Nadu",
      "speaker_host": "SAE FISAT FRC FALCON"
    },
    {
      "id": "tl-8",
      "team": "FRC IONIX",
      "vehicle": "GOKART",
      "competition": "GKDC",
      "month": "FEBRUARY",
      "color": "#1E3A8A",
      "day": "FEBRUARY",
      "time_slot": "GKDC",
      "activity_title": "FRC IONIX — GOKART",
      "location": "Coimbatore",
      "speaker_host": "SAE FISAT FRC IONIX"
    },
    {
      "id": "tl-9",
      "team": "FRC VORTEX",
      "vehicle": "CYCLE",
      "competition": "DDC",
      "month": "OCTOBER",
      "color": "#0284C7",
      "day": "OCTOBER",
      "time_slot": "DDC",
      "activity_title": "FRC VORTEX — CYCLE",
      "location": "Kollam",
      "speaker_host": "SAE FISAT FRC VORTEX"
    }
  ],
  "timeline": [
    {
      "team": "FRC CORSA",
      "vehicle": "GOKART",
      "competition": "FMAE & MMS",
      "month": "OCTOBER",
      "color": "#DC2626",
      "location": "CoASTT High Performance Centre in Coimbatore, Tamil Nadu"
    },
    {
      "team": "FRC FORZA",
      "vehicle": "BAJA",
      "competition": "SAE BAJA",
      "month": "FEBRUARY",
      "color": "#1D4ED8",
      "location": "Hyderabad"
    },
    {
      "team": "FRC REDLINE",
      "vehicle": "MOTOGP",
      "competition": "FMAE",
      "month": "OCTOBER",
      "color": "#B91C1C",
      "location": "Coimbatore"
    },
    {
      "team": "FRC ZEON",
      "vehicle": "E SCOOTER",
      "competition": "ETWDC",
      "month": "JANUARY",
      "color": "#0D9488",
      "location": "Chennai"
    },
    {
      "team": "FRC KAIZEN",
      "vehicle": "F1",
      "competition": "IMPERIAL & FORMULA BHARATH",
      "month": "NOVEMBER & JANUARY",
      "color": "#D97706",
      "location": "Kari Motor Speedway, Coimbatore"
    },
    {
      "team": "FRC STELLAR",
      "vehicle": "DRONE",
      "competition": "ADDC (AUTONOMOUS DRONE DEVELOPMENT CHALLENGE)",
      "month": "SEPTEMBER",
      "color": "#7C3AED",
      "location": "Chengalpattu, Tamil Nadu, India"
    },
    {
      "team": "FRC FALCON",
      "vehicle": "FLIGHT",
      "competition": "DDC (DRONE DEVELOPMENT CHALLENGE)",
      "month": "OCTOBER",
      "color": "#EA580C",
      "location": "KCG College of Technology in Chennai, Tamil Nadu"
    },
    {
      "team": "FRC IONIX",
      "vehicle": "GOKART",
      "competition": "GKDC",
      "month": "FEBRUARY",
      "color": "#1E3A8A",
      "location": "Coimbatore"
    },
    {
      "team": "FRC VORTEX",
      "vehicle": "CYCLE",
      "competition": "DDC",
      "month": "OCTOBER",
      "color": "#0284C7",
      "location": "Kollam"
    }
  ],
  "memberships": [
    {
      "id": "mem-seed-1",
      "membership_id": "SAE-MEM-2026-1001",
      "sae_id": "724018291",
      "full_name": "Arjun Sharma",
      "email": "arjun.sharma@fisat.ac.in",
      "phone": "+91 98470 12345",
      "student_id": "FIT23ME045",
      "college": "Federal Institute of Science and Technology",
      "department": "Mechanical Engineering",
      "year": "3rd Year (Sem 5-6)",
      "preferred_division": "SAE Collegiate Member (Full Chapter Access)",
      "tier": "Collegiate Membership Pass",
      "annual_fee": 650,
      "status": "Active / Verified",
      "sae_id_entered_by": "Chapter Chairman",
      "sae_id_assigned_at": "2026-09-01T10:00:00.000Z",
      "created_at": "2026-09-01T09:30:00.000Z"
    },
    {
      "id": "mem-seed-2",
      "membership_id": "SAE-MEM-2026-1002",
      "sae_id": "724019482",
      "full_name": "Devika Nambiar",
      "email": "devika.nambiar@fisat.ac.in",
      "phone": "+91 94471 88321",
      "student_id": "FIT23EE012",
      "college": "Federal Institute of Science and Technology",
      "department": "Electrical & Electronics",
      "year": "2nd Year (Sem 3-4)",
      "preferred_division": "SAE Collegiate Member (Full Chapter Access)",
      "tier": "Collegiate Membership Pass",
      "annual_fee": 650,
      "status": "Active / Verified",
      "sae_id_entered_by": "Chapter Chairman",
      "sae_id_assigned_at": "2026-09-05T11:00:00.000Z",
      "created_at": "2026-09-05T10:15:00.000Z"
    }
  ],
  "execom_members": Array.from({ length: 25 }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    if (i === 0) {
      return {
        id: "execom-01",
        slug: "execom-01",
        slot_number: 1,
        name: "Beno Shinu Baby",
        role: "Chapter Chairman",
        department: "Mechanical Engineering",
        year: "4th Year",
        photo_url: "/images/leadership/chairman-beno-shinu-baby.jpg",
        phone: "+91 73062 74473",
        email: "benoshinubaby19@gmail.com",
        instagram: "https://www.instagram.com/sae_fisat/",
        linkedin: "https://www.linkedin.com/search/results/all/?keywords=Beno%20Shinu%20Baby"
      };
    }
    return {
      id: `execom-${num}`,
      slug: `execom-${num}`,
      slot_number: i + 1,
      name: `Execom Member ${num}`,
      role: "Executive Committee Member",
      department: "SAE FISAT Chapter",
      year: "2026-27",
      photo_url: "",
      phone: "",
      email: "",
      instagram: "",
      linkedin: ""
    };
  })
};

class DatabaseManager {
  constructor() {
    this.data = this.loadData();
  }

  loadData() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        let changed = false;
        if (!parsed.memberships || !Array.isArray(parsed.memberships) || parsed.memberships.length === 0) {
          parsed.memberships = JSON.parse(JSON.stringify(SEED_DATA.memberships));
          changed = true;
        }
        if (!parsed.execom_members || !Array.isArray(parsed.execom_members) || parsed.execom_members.length === 0) {
          parsed.execom_members = JSON.parse(JSON.stringify(SEED_DATA.execom_members));
          changed = true;
        }
        if (changed) this.saveData(parsed);
        return parsed;
      }
      if (IS_SERVERLESS && fs.existsSync(SEED_DB_FILE)) {
        const raw = fs.readFileSync(SEED_DB_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (!parsed.memberships || !Array.isArray(parsed.memberships) || parsed.memberships.length === 0) {
          parsed.memberships = JSON.parse(JSON.stringify(SEED_DATA.memberships));
        }
        if (!parsed.execom_members || !Array.isArray(parsed.execom_members) || parsed.execom_members.length === 0) {
          parsed.execom_members = JSON.parse(JSON.stringify(SEED_DATA.execom_members));
        }
        this.saveData(parsed);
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
    const q = (id || '').toLowerCase();
    return this.data.teams.find(t => t.id.toLowerCase() === q || (q === 'vortex' && t.id === 'velox') || (q === 'velox' && t.id === 'vortex')) || null;
  }

  getTeamMembers(teamId) {
    const team = this.getTeamById(teamId);
    if (!team) return [];
    if (!Array.isArray(team.members)) {
      team.members = [];
    }
    return team.members;
  }

  addTeamMember(teamId, memberData) {
    const team = this.getTeamById(teamId);
    if (!team) throw new Error(`Team '${teamId}' not found`);
    if (!Array.isArray(team.members)) {
      team.members = [];
    }
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newMember = {
      id: memberData.id || `tm-${Date.now()}-${randomNum}`,
      unique_id: memberData.unique_id || `TM-2026-${randomNum}`,
      name: memberData.name || memberData.full_name || 'Team Member',
      role: memberData.role || memberData.subsystem || 'Team Engineer',
      department: memberData.department || 'Mechanical Engineering',
      academic_year: memberData.academic_year || memberData.year || '2nd Year',
      email: memberData.email || '',
      phone: memberData.phone || '',
      added_at: new Date().toISOString()
    };
    team.members.push(newMember);
    team.members_count = team.members.length;
    this.saveData();
    return newMember;
  }

  removeTeamMember(teamId, memberId) {
    const team = this.getTeamById(teamId);
    if (!team || !Array.isArray(team.members)) return false;
    const initialLen = team.members.length;
    team.members = team.members.filter(m => m.id !== memberId && m.unique_id !== memberId);
    if (team.members.length !== initialLen) {
      team.members_count = team.members.length;
      this.saveData();
      return true;
    }
    return false;
  }

  updateTeam(id, teamData) {
    const idx = this.data.teams.findIndex(t => t.id === id || t.id.toLowerCase() === id.toLowerCase());
    if (idx === -1) return null;
    this.data.teams[idx] = {
      ...this.data.teams[idx],
      ...teamData,
      id: this.data.teams[idx].id // preserve id
    };
    this.saveData();
    return this.data.teams[idx];
  }

  // Execom Members & Individual QR Profiles
  _normalizeSocialUrl(val, type) {
    const raw = String(val || '').trim();
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw)) return raw;
    if (type === 'instagram') {
      const handle = raw.replace(/^@/, '').replace(/^instagram\.com\//i, '').replace(/\/+$/, '');
      return `https://www.instagram.com/${handle}/`;
    }
    if (type === 'linkedin') {
      if (/linkedin\.com/i.test(raw)) return `https://${raw.replace(/^\/+/, '')}`;
      return `https://www.linkedin.com/in/${raw.replace(/^@/, '')}`;
    }
    return raw;
  }

  _slugify(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  getExecomMembers(filter = {}) {
    if (!Array.isArray(this.data.execom_members)) {
      this.data.execom_members = JSON.parse(JSON.stringify(SEED_DATA.execom_members));
    }
    let list = [...this.data.execom_members].sort((a, b) => (a.slot_number || 999) - (b.slot_number || 999));
    if (filter.search) {
      const q = String(filter.search).toLowerCase().trim();
      list = list.filter(m =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.role || '').toLowerCase().includes(q) ||
        (m.department || '').toLowerCase().includes(q) ||
        (m.phone || '').toLowerCase().includes(q) ||
        (m.id || '').toLowerCase().includes(q)
      );
    }
    return list;
  }

  getExecomMember(idOrSlug) {
    if (!Array.isArray(this.data.execom_members)) {
      this.data.execom_members = JSON.parse(JSON.stringify(SEED_DATA.execom_members));
    }
    const q = decodeURIComponent(String(idOrSlug || '')).toLowerCase().trim();
    return this.data.execom_members.find(m =>
      (m.id && m.id.toLowerCase() === q) ||
      (m.slug && m.slug.toLowerCase() === q)
    ) || null;
  }

  createExecomMember(data) {
    if (!Array.isArray(this.data.execom_members)) {
      this.data.execom_members = [];
    }
    const nextNum = this.data.execom_members.length + 1;
    const pad = String(nextNum).padStart(2, '0');
    const id = `execom-${pad}-${Date.now().toString().slice(-4)}`;
    const baseSlug = this._slugify(data.slug || data.name) || id;
    const slug = this.getExecomMember(baseSlug) ? `${baseSlug}-${pad}` : baseSlug;

    const newMember = {
      id,
      slug,
      slot_number: Number(data.slot_number) || nextNum,
      name: (data.name || `Execom Member ${pad}`).trim(),
      role: (data.role || 'Executive Committee Member').trim(),
      department: (data.department || 'SAE FISAT Chapter').trim(),
      year: (data.year || '2026-27').trim(),
      photo_url: data.photo_url || '',
      phone: (data.phone || '').trim(),
      email: (data.email || '').trim(),
      instagram: this._normalizeSocialUrl(data.instagram, 'instagram'),
      linkedin: this._normalizeSocialUrl(data.linkedin, 'linkedin'),
      updated_at: new Date().toISOString()
    };
    this.data.execom_members.push(newMember);
    this.saveData();
    return newMember;
  }

  updateExecomMember(idOrSlug, data) {
    const member = this.getExecomMember(idOrSlug);
    if (!member) return null;

    if (data.name !== undefined) member.name = String(data.name).trim() || member.name;
    if (data.role !== undefined) member.role = String(data.role).trim() || member.role;
    if (data.department !== undefined) member.department = String(data.department).trim();
    if (data.year !== undefined) member.year = String(data.year).trim();
    if (data.photo_url !== undefined) member.photo_url = String(data.photo_url).trim();
    if (data.phone !== undefined) member.phone = String(data.phone).trim();
    if (data.email !== undefined) member.email = String(data.email).trim();
    if (data.instagram !== undefined) member.instagram = this._normalizeSocialUrl(data.instagram, 'instagram');
    if (data.linkedin !== undefined) member.linkedin = this._normalizeSocialUrl(data.linkedin, 'linkedin');
    if (data.slot_number !== undefined) member.slot_number = Number(data.slot_number) || member.slot_number;
    if (data.slug !== undefined && String(data.slug).trim()) {
      const candidateSlug = this._slugify(data.slug);
      const conflict = this.getExecomMember(candidateSlug);
      if (!conflict || conflict.id === member.id) {
        member.slug = candidateSlug;
      }
    }
    member.updated_at = new Date().toISOString();
    this.saveData();
    return member;
  }

  bulkUpsertExecomMembers(rows = []) {
    if (!Array.isArray(this.data.execom_members)) {
      this.data.execom_members = JSON.parse(JSON.stringify(SEED_DATA.execom_members));
    }
    const updated = [];
    rows.forEach((row, idx) => {
      const slot = Number(row.slot_number) || (idx + 1);
      const target = (row.id && this.getExecomMember(row.id)) ||
                     this.data.execom_members.find(m => m.slot_number === slot);
      if (target) {
        updated.push(this.updateExecomMember(target.id, { ...row, slot_number: slot }));
      } else {
        updated.push(this.createExecomMember({ ...row, slot_number: slot }));
      }
    });
    return updated;
  }

  deleteExecomMember(idOrSlug) {
    if (!Array.isArray(this.data.execom_members)) return false;
    const target = this.getExecomMember(idOrSlug);
    if (!target) return false;
    this.data.execom_members = this.data.execom_members.filter(m => m.id !== target.id);
    this.saveData();
    return true;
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

    const member = (regData.sae_id ? this.getMemberBySaeId(regData.sae_id) : null) || 
                   this.getMemberships().find(m => 
                     (regData.email && m.email && m.email.toLowerCase() === regData.email.toLowerCase()) ||
                     (regData.student_id && m.student_id && m.student_id.toLowerCase() === regData.student_id.toLowerCase())
                   ) || null;

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const codePrefix = event.category.substring(0, 3).toUpperCase();
    const passCode = `SAE-PASS-${codePrefix}${randomNum}`;

    // Resolve associated division / team and team lead
    const teams = this.getTeams();
    const eventTeamName = (event.team || '').toLowerCase();
    const eventTeamId = (event.team_id || '').toLowerCase();
    const team = teams.find(t => 
      (eventTeamId && t.id.toLowerCase() === eventTeamId) ||
      t.name.toLowerCase() === eventTeamName || 
      t.id.toLowerCase() === eventTeamName ||
      eventTeamName.includes(t.name.toLowerCase()) ||
      t.name.toLowerCase().includes(eventTeamName) ||
      (t.id === 'vortex' && (eventTeamName.includes('velox') || eventTeamName.includes('vortex') || eventTeamName.includes('bicycle'))) ||
      (t.id === 'corsa' && eventTeamName.includes('corsa')) ||
      (t.id === 'stellar' && eventTeamName.includes('stellar')) ||
      (t.id === 'redline' && eventTeamName.includes('redline')) ||
      (t.id === 'forza' && eventTeamName.includes('forza')) ||
      (t.id === 'zeon' && eventTeamName.includes('zeon')) ||
      (t.id === 'kaizen' && eventTeamName.includes('kaizen')) ||
      (t.id === 'falcon' && eventTeamName.includes('falcon')) ||
      (t.id === 'ionix' && eventTeamName.includes('ionix'))
    ) || null;

    const newReg = {
      id: `reg-${Date.now()}`,
      unique_id: passCode,
      candidate_id: passCode,
      pass_code: passCode,
      ticket_code: passCode,
      event_id: event.id,
      event_title: event.title,
      team_id: team ? team.id : null,
      team_name_division: team ? team.name : event.team,
      team_lead_name: team ? team.lead_name : null,
      team_lead_email: team ? team.lead_contact : null,
      member_id: member ? member.id : null,
      member_status: member ? 'Collegiate Member' : 'Registered Attendee',
      full_name: regData.full_name || (member ? member.full_name : "Delegate"),
      email: regData.email || (member ? member.email : ""),
      phone: regData.phone || (member ? member.phone : ""),
      college: regData.college || (member ? member.college : "Federal Institute of Science and Technology"),
      team_name: regData.team_name || "Individual Participant",
      delegation_size: Number(regData.delegation_size) || 1,
      pass_category: regData.pass_category || regData.ticket_tier || "Delegate Pass",
      ticket_tier: regData.pass_category || regData.ticket_tier || "Delegate Pass",
      area_of_interest: regData.area_of_interest || "General Motorsport",
      experience: regData.experience || "",
      past_activities: regData.past_activities || "",
      department: regData.department || (member ? member.department : ""),
      academic_year: regData.academic_year || (member ? member.year : ""),
      amount_paid: 0,
      payment_screenshot: null,
      transaction_id: null,
      payment_status: 'Complimentary Pass',
      email_sent_to_admin: 'saefisat@gmail.com',
      email_sent_to_chairman: 'benoshinubaby19@gmail.com',
      email_sent_to_lead: team ? team.lead_contact : null,
      email_sent_to_user: regData.email || (member ? member.email : ''),
      email_status: 'Delivered / Synced',
      checked_in: false,
      created_at: new Date().toISOString()
    };

    this.data.registrations.unshift(newReg);

    // Update event attendance count
    event.current_capacity = (event.current_capacity || 0) + 1;
    this.saveData();

    return { registration: newReg, event, team, member };
  }

  createTeamRegistration(regData) {
    const teams = this.getTeams();
    const team = teams.find(t => 
      t.id.toLowerCase() === (regData.team_id || '').toLowerCase() || 
      t.name.toLowerCase() === (regData.team_id || '').toLowerCase() ||
      (t.id === 'vortex' && (regData.team_id || '').toLowerCase().includes('velox'))
    );
    if (!team) {
      throw new Error(`Team '${regData.team_id}' not found`);
    }

    if (!regData.full_name || !regData.email) {
      throw new Error("Full name and email address are required to apply for competition teams.");
    }

    const member = (regData.sae_id ? this.getMemberBySaeId(regData.sae_id) : null) || 
                   this.getMemberships().find(m => 
                     (regData.email && m.email && m.email.toLowerCase() === regData.email.toLowerCase()) ||
                     (regData.student_id && m.student_id && m.student_id.toLowerCase() === regData.student_id.toLowerCase())
                   ) || null;

    // Generate a unique person ID for each candidate
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const candidateUniqueId = `TM-2026-${randomNum}`;

    const newReg = {
      id: `team-reg-${Date.now()}`,
      unique_id: candidateUniqueId,
      candidate_id: candidateUniqueId,
      pass_code: candidateUniqueId,
      ticket_code: candidateUniqueId,
      type: 'Team Application',
      event_id: null,
      event_title: `${team.name} Division Recruitment`,
      team_id: team.id,
      team_name_division: team.name,
      team_lead_name: team.lead_name,
      team_lead_email: team.lead_contact,
      member_id: member ? member.id : null,
      member_status: member ? 'Collegiate Member' : 'Team Candidate',
      full_name: regData.full_name || (member ? member.full_name : "Applicant"),
      email: regData.email || (member ? member.email : ""),
      phone: regData.phone || (member ? member.phone : ""),
      college: regData.college || (member ? member.college : "Federal Institute of Science and Technology"),
      department: regData.department || (member ? member.department : ""),
      academic_year: regData.academic_year || (member ? member.year : ""),
      experience: regData.experience || "",
      area_of_interest: regData.area_of_interest || "General Motorsport",
      past_activities: regData.past_activities || "",
      pass_category: "Competition Division Recruitment",
      ticket_tier: "Competition Division Recruitment",
      amount_paid: 0,
      payment_status: 'Complimentary Application',
      email_sent_to_admin: 'saefisat@gmail.com',
      email_sent_to_chairman: 'benoshinubaby19@gmail.com',
      email_sent_to_lead: team.lead_contact,
      email_sent_to_user: regData.email || (member ? member.email : ''),
      email_status: 'Delivered / Synced',
      checked_in: false,
      created_at: new Date().toISOString()
    };

    this.data.registrations.unshift(newReg);
    this.saveData();

    return { registration: newReg, team, member };
  }

  updateRegistrationEmailStatus(id, emailMeta) {
    const reg = this.data.registrations.find(r => r.id === id || r.ticket_code === id);
    if (!reg) return null;
    reg.email_sent_to_admin = emailMeta.email_sent_to_admin || 'saefisat@gmail.com';
    reg.email_sent_to_chairman = emailMeta.email_sent_to_chairman || reg.email_sent_to_chairman || 'benoshinubaby19@gmail.com';
    reg.email_sent_to_lead = emailMeta.email_sent_to_lead || reg.team_lead_email || null;
    reg.email_sent_to_user = emailMeta.email_sent_to_user || reg.email;
    reg.email_status = emailMeta.email_status || 'Delivered';
    reg.email_sent_at = emailMeta.email_sent_at || new Date().toISOString();
    this.saveData();
    return reg;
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
        (r.sae_id && r.sae_id.toLowerCase().includes(q)) ||
        (r.ticket_code && r.ticket_code.toLowerCase().includes(q)) ||
        (r.full_name && r.full_name.toLowerCase().includes(q)) ||
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.college && r.college.toLowerCase().includes(q)) ||
        (r.team_name && r.team_name.toLowerCase().includes(q))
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

    const cleanSaeId = (memData.sae_id || '').trim().replace(/\D/g, '');
    const saeId = cleanSaeId && cleanSaeId.length >= 7 
      ? cleanSaeId 
      : null;
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const membershipId = `SAE-MEM-2026-${randomNum}`;

    const newMember = {
      id: `mem-${Date.now()}`,
      membership_id: membershipId,
      sae_id: saeId,
      full_name: memData.full_name || 'Collegiate Member',
      email: memData.email || '',
      phone: memData.phone || '',
      student_id: (memData.student_id || '').toUpperCase(),
      college: memData.college || 'Federal Institute of Science and Technology',
      department: memData.department || 'Mechanical Engineering',
      year: memData.year || '1st Year',
      preferred_division: memData.preferred_division || 'SAE Collegiate Member (Full Chapter Access)',
      subsystem: memData.subsystem || 'Universal Access (All 9 Engineering Divisions & Labs)',
      tier: memData.tier || 'Collegiate Membership',
      amount_paid: Number(memData.amount_paid) || 650,
      payment_screenshot: memData.payment_screenshot || null,
      transaction_id: memData.transaction_id || null,
      skills_interest: memData.skills_interest || 'CAD, Fabrication, Motorsports',
      status: saeId ? 'Active / Verified' : 'Pending Chairman SAE ID',
      email_sent_to_admin: 'saefisat@gmail.com',
      email_sent_to_user: memData.email || '',
      email_status: 'Delivered / Synced',
      valid_until: '2027-08-31',
      created_at: new Date().toISOString()
    };

    this.data.memberships.unshift(newMember);
    this.saveData();
    return newMember;
  }

  updateMembershipEmailStatus(id, emailMeta) {
    this.data.memberships = this.data.memberships || [];
    const mem = this.data.memberships.find(m => m.id === id || m.membership_id === id);
    if (!mem) return null;
    mem.email_sent_to_admin = emailMeta.email_sent_to_admin || 'saefisat@gmail.com';
    mem.email_sent_to_user = emailMeta.email_sent_to_user || mem.email;
    mem.email_status = emailMeta.email_status || 'Delivered';
    mem.email_sent_at = emailMeta.email_sent_at || new Date().toISOString();
    this.saveData();
    return mem;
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
        (m.sae_id && m.sae_id.toLowerCase().includes(q)) ||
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
      (m.sae_id && m.sae_id.toLowerCase() === q) ||
      m.membership_id.toLowerCase() === q ||
      m.email.toLowerCase() === q ||
      (m.student_id && m.student_id.toLowerCase() === q)
    ) || null;
  }

  getMemberBySaeId(saeId) {
    this.data.memberships = this.data.memberships || [];
    if (!saeId) return null;
    const q = String(saeId).trim().toLowerCase();
    const digitsOnly = q.replace(/\D/g, '');
    if (!digitsOnly && !q) return null;

    return this.data.memberships.find(m => {
      // Member MUST have an official SAE ID entered by Chairman!
      if (!m.sae_id || m.sae_id === 'null' || m.sae_id === 'undefined') return false;
      const mSaeId = String(m.sae_id).trim().toLowerCase();
      const mDigits = mSaeId.replace(/\D/g, '');
      return (
        (digitsOnly && mDigits && mDigits === digitsOnly) ||
        (mSaeId && mSaeId === q)
      );
    }) || null;
  }

  updateMemberSaeId(id, saeId, status) {
    this.data.memberships = this.data.memberships || [];
    this.data.registrations = this.data.registrations || [];

    const member = this.data.memberships.find(m => 
      m.id === id || 
      m.membership_id === id || 
      m.email.toLowerCase() === String(id).toLowerCase() ||
      (m.student_id && m.student_id.toLowerCase() === String(id).toLowerCase())
    );
    if (!member) return null;

    const cleanSaeId = String(saeId || '').trim().replace(/\D/g, '');
    if (!cleanSaeId || cleanSaeId.length < 5) {
      throw new Error('Please enter a valid official 9-digit SAE India Member ID (from saeindia.org).');
    }

    member.sae_id = cleanSaeId;
    member.status = status || 'Active / Verified';
    member.sae_id_entered_at = new Date().toISOString();
    member.sae_id_entered_by = 'Chapter Chairman';

    // Also update any existing registrations by this member that lacked an SAE ID
    this.data.registrations.forEach(r => {
      if (
        (r.email && r.email.toLowerCase() === member.email.toLowerCase()) ||
        (r.member_id && r.member_id === member.id)
      ) {
        if (!r.sae_id || r.sae_id === 'N/A' || r.sae_id === 'Pending') {
          r.sae_id = cleanSaeId;
        }
      }
    });

    this.saveData();
    return member;
  }

  updateRegistrationSaeId(id, saeId) {
    this.data.registrations = this.data.registrations || [];
    const reg = this.data.registrations.find(r => r.id === id || r.ticket_code === id);
    if (!reg) return null;

    const cleanSaeId = String(saeId || '').trim().replace(/\D/g, '');
    if (!cleanSaeId || cleanSaeId.length < 5) {
      throw new Error('Please provide a valid official SAE India Member ID.');
    }

    reg.sae_id = cleanSaeId;
    reg.sae_id_updated_at = new Date().toISOString();
    this.saveData();
    return reg;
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
