# ShopFloor Lite — Cross-Platform Mobile Challenge

A lightweight shop-floor management mobile application built using **Expo (React Native + TypeScript)**.  
The app focuses on **offline-first workflows**, **role-based access**, and **operational visibility** for Operators and Supervisors.

---

## Tech Stack

- Expo (React Native + TypeScript)
- Expo Router
- AsyncStorage (offline persistence)
- Expo Crypto
- NetInfo (network detection)

---

## Setup & Run Instructions

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn
- Expo CLI
- Android Emulator or physical device with Expo Go

### Installation
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd shopfloor-lite
npm install
```

### Run the App
```bash
npx expo start
```

- Press **a** to open on Android emulator  
- Or scan the QR code using **Expo Go** on your phone

---

## Authentication & Roles (Mocked)

- Accepts any email for login
- Generates and persists a mock JWT
- User selects role on first login:
  - Operator
  - Supervisor
- A `tenant_id` is injected at authentication and propagated into all data objects

Authentication state persists across app restarts.

---

## Machine Dashboard

- Displays at least **3 machines** using seeded data
- Shows machine status (`RUN`, `IDLE`, `OFF`)
- Tapping a machine opens a **machine-specific action screen**

---

## Downtime Capture (Operator)

**Flow**
```
Start Downtime → Select Reason (2-level tree) → End Downtime
```

- Downtime is machine-specific and tenant-scoped
- Data is persisted offline using AsyncStorage
- If offline, entries are queued locally
- Auto-sync occurs when connectivity is restored

---

## Maintenance Checklist (Operator)

- Each machine has a seeded maintenance checklist
- Checklist items support:
  - DUE
  - DONE
- Operator can mark items as complete with a text note
- Checklist data:
  - Persists offline
  - Is machine-specific
  - Survives app restarts
  - Is sync-ready

---

## Alert Management (Supervisor)

Alerts are generated from **long downtimes (>5 minutes)**.

### Alert Lifecycle
```
CREATED → ACKNOWLEDGED → CLEARED
```

- Alerts are generated once and persisted locally
- Supervisor can acknowledge and clear alerts
- Tracks:
  - Acknowledged by (email)
  - Timestamps for each state
- Works offline and persists across restarts

---

## Summary Reports — Current Shift KPIs

### Shift Definition
- Current shift is defined as the **last 8 hours (rolling window)**

### KPIs Displayed
- Total Downtimes  
- Total Downtime Duration  
- Average Downtime Duration  
- Long Downtimes (>5 minutes)

### KPI Rationale
These KPIs were chosen because they provide the most actionable insights for a Shop Floor Manager:
- **Frequency** of disruptions (Total Downtimes)
- **Impact** on productivity (Total Duration)
- **Severity** of issues (Average Duration)
- **Critical events** requiring attention (Long Downtimes)

KPIs are **derived dynamically** from downtime data rather than stored, ensuring consistency and offline safety.

---

## Offline & Sync Strategy

- AsyncStorage is used as the local source of truth
- All operational data (downtimes, alerts, checklists) is persisted locally
- Network status is monitored using NetInfo
- When connectivity is restored:
  - Queued downtimes are synced
  - Alerts are generated if conditions are met
- This ensures uninterrupted operation in low-connectivity environments

---

## Testing Notes

- Thresholds were temporarily reduced during development for faster testing
- Final configuration uses:
  - 5 minutes for long downtime alerts
  - 8 hours for current shift KPIs

---

## Build / Live Artifact

- **APK Download:**  
         https://drive.google.com/file/d/1OY50l5N1o9oiYWTa00xLmFX_5FOngrXn/view?usp=sharing

  Open this link on your Android devices to install the app:     
      https://expo.dev/accounts/maheshkumarsuresh/projects/shopfloor-lite/builds/c155b042-300a-4754-9ff5-bf5b4db304c7

---

## 🎥 Video Demo (90 seconds)

The demo walkthrough includes:
- Offline downtime capture
- Network restoration triggering sync
- Supervisor alert acknowledgement and clearing

   url: https://drive.google.com/file/d/1BXl8t214jXms1j7QPt4tbrSMHnOdBDfR/view?usp=sharing

---

## Known Limitations

- Authentication is mocked (no backend integration)
- Photo attachment for downtimes is optional and not implemented
- Sync is simulated without a real backend API

---

## Conclusion

This project demonstrates:
- Offline-first mobile architecture
- Role-based operational workflows
- Thoughtful KPI selection and derivation
- Clean, extensible design suitable for real-world shop-floor environments
