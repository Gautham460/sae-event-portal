# SAE FISAT Collegiate Event Management & Membership Portal

Official web application for **SAEINDIA Collegiate Chapter FISAT** (Federal Institute of Science and Technology, Angamaly, Kerala) — featuring collegiate motorsport engineering, dedicated event registration with official SAE 9-digit member validation, zero-fee delegate passes, and synchronized multi-party email dispatches.

---

## 🏎️ The 9 Competition Divisions & Events

SAE FISAT students engineer, fabricate, test, and race high-performance prototypes across national championship circuits:

1. **FRC Corsa** — *Sprint Go-Kart* (Morphin Motorsports & FMAE Series)
2. **FRC Forza** — *BAJA SAE All-Terrain ATV* (SAE BAJA India & International BAJA)
3. **FRC Redline** — *Supersport Motorcycle Prototype* (FMAE National Moto Student Championship)
4. **FRC Zeon** — *Electric Scooter & Battery Systems* (ETWDC Electric Two-Wheeler Design Challenge)
5. **FRC Kaizen** — *Formula Student / SUPRA Single-Seater* (Formula Bharat & Imperial Formula)
6. **FRC Stellar** — *Autonomous Aerial Robotics & AI* (Autonomous Drone Development Challenge)
7. **FRC Falcon** — *Long-Range Fixed-Wing UAV* (DDC Drone Development Challenge)
8. **FRC Ionix** — *High-Torque Electric Go-Kart* (GKDC Electric Karting Championship)
9. **FRC Vortex** — *Bicycle Engineering & Aerodynamics* (Bicycle Design Challenge)

---

## 🌟 Key Features & Architecture

### 1. Dedicated Event Registration with Official 9-Digit SAE Member ID
- **No Payment Required**: Event registrations are completely complimentary (₹0 fee) for active chapter members. No UPI QR code or screenshot proof is required.
- **Official SAE 9-Digit ID Check**: Delegates enter their official 9-digit Member ID (generated via `saeindia.org`).
- **Instant Database Verification**: The portal validates the ID against the chapter database via `GET /api/members/verify/:saeId`.
- **Auto-Population**: Attendee details (name, email, phone, college) are automatically filled from their verified member profile.
- **Access Control**: Non-members or unlisted IDs are strictly blocked with an inline prompt to join the SAE collegiate chapter first.

### 2. Automated Multi-Party Email Notifications
Every event registration triggers 3 automated email notifications (with live outbox sync and SMTP integration):
1. **Division Team Lead Notification**: Dispatched directly to the division lead (e.g., `beno.corsa@fisat.ac.in`) with `[SAE-ID: <9-digit-id>]` in the subject line, full delegate credentials, institution, and contact details.
2. **Attendee Entry Pass**: Official digital entry pass delivered to the attendee with their verified SAE ID badge and pit gate check-in instructions.
3. **Chapter Headquarters Alert**: Sent to `saefisat@gmail.com` for centralized roster synchronization.

### 3. Collegiate Chapter Membership Portal
- Universal membership recruitment form with optional official 9-digit SAE Member ID input.
- Membership dues payment workflow (UPI QR Code + UTR / transaction receipt upload).
- Immediate automated welcome and congratulatory notification dispatched to the newly enrolled student and HQ.

### 4. Marshall & Admin Operations Dashboard
- **Attendee Roster**: Real-time table displaying attendee credentials, **Official SAE 9-Digit ID**, active member eligibility, and one-click gate check-in.
- **Membership Roster**: Chapter membership table featuring 9-digit SAE ID codes, roll numbers, departments, dues receipts, and review toggles.
- **Division Lead Roster**: Editable division leads, contacts, and vehicle technical specifications.
- **CSV Data Exports**: One-click roster exports for both attendee registrations and collegiate memberships with official SAE 9-digit ID columns.
- **Real-Time Search**: Instant search by attendee name, college, division, or 9-digit SAE ID.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)

### Run the Application

```bash
# Start the server (runs on port 3000)
node src/server.js
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛡️ Admin Portal Credentials

- **URL**: `http://localhost:3000/#admin`
- **Passcode**: `sae@fisat2026`

---

## 📞 Official Chapter Contact Information

- **Email**: `saefisat@gmail.com`
- **Phone**: `+91 73062 74473`
- **Campus**: Federal Institute of Science and Technology (FISAT), Hormis Nagar, Mookkannoor, Angamaly, Kerala — 683577
