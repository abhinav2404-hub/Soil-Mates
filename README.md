<div align="center">

# 🌱 Soil Mates

### Better crop decisions. Clearer market choices. Stronger farm-to-buyer connections.

A mobile-first agriculture platform concept for farmers, buyers, and agri-vendors in India.

[Explore the app](#-what-soil-mates-does) · [Run locally](#-get-started) · [Mobile setup](./MOBILE_RELEASE_GUIDE.md) · [API reference](./API.md)

<br />

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-8-119eff?logo=capacitor&logoColor=white)

</div>

---

## 📱 Preview

The images below are UI illustrations to introduce the product experience. They may differ from the current app screens.

<div align="center">
  <img src="./assets/screenshots/sign-in-preview.svg" alt="Illustration of the Soil Mates sign-in experience" width="48%" />
  <img src="./assets/screenshots/crop-doctor-preview.svg" alt="Illustration of the Soil Mates crop diagnosis experience" width="48%" />
</div>

## 🌾 What Soil Mates does

Soil Mates brings crop-care guidance, mandi price trends, produce listings, and order visibility into one place. It is built with React and TypeScript, with an Express API and a Capacitor Android app.

| For | What it helps with |
| --- | --- |
| **Farmers** | Explore crop-care guidance, compare sample mandi trends, and create produce listings. |
| **Buyers** | Browse produce, review seller and batch details, and follow order progress. |
| **Agri-vendors** | Explore bulk procurement and inventory workflows. |

### Key features

- **AI Crop Doctor** — Gemini-assisted crop diagnosis and treatment guidance when the server is configured with an API key.
- **Mandi price trends** — Interactive charts compare a crop's sample history with a reference average.
- **Marketplace** — Farmer, buyer, and vendor experiences for browsing and listing produce.
- **Traceability and order flow** — Batch information and delivery progress help users follow a produce journey.
- **Voice and language options** — Language selection and voice-assisted features support different ways of interacting.
- **Mobile access** — Installable web app (PWA) and a Capacitor Android project; see [mobile setup and compatibility](./MOBILE_RELEASE_GUIDE.md).
- **Biometric sign-in** — Available on compatible devices when the device and native plugin are configured.

## 📊 Project impact and market insights

![Animated Soil Mates impact dashboard with a sample mandi-price line chart, project capability wheel, and intended farmer-to-market pathway](./assets/impact/soil-mates-impact.svg)

The dashboard connects product features to the problems they are intended to help with. **It does not report measured farmer or economic impact.** Mandi values in the app and dashboard are seeded sample data, not live market quotes. Verify prices with an official mandi source before making a transaction.

## 🧰 Built with

- **Web app:** React 19, TypeScript, Vite, Tailwind CSS
- **API:** Node.js, Express, MongoDB/Mongoose
- **AI:** Google Gemini SDK on the server
- **Mobile:** Capacitor 8 and Android
- **Charts and motion:** Recharts and Framer Motion

## 🚀 Get started

### Requirements

- Node.js 22 or newer for the current Capacitor 8 toolchain
- npm
- MongoDB for persistent database usage (or use the project's configured development fallback)

### 1. Get the code

```bash
git clone https://github.com/abhinav2404-hub/Soil-Mates.git
cd Soil-Mates
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in the values required by the services you plan to use. At minimum, configure your database and authentication settings for a persistent deployment. Add `GEMINI_API_KEY` on the **server only** to enable Gemini-backed diagnosis.

Do not commit `.env`, API keys, database credentials, or production secrets. Keep any `VITE_*` values safe to expose in browser code.

### 3. Start the app

```bash
npm run dev
```

The development server uses port `3000` by default. Open [http://localhost:3000](http://localhost:3000).

### 4. Build and check

```bash
npm run build
npm run typecheck
npm test
```

## 📲 Mobile and browser versions

- **Android:** The Capacitor Android project is included. Build and sync it with `npm run build`, `npx cap sync android`, then open it using `npx cap open android`.
- **iPhone and iPad:** The iOS Capacitor package and native project have not yet been added. iOS builds require macOS and Xcode; follow the [mobile release guide](./MOBILE_RELEASE_GUIDE.md) before starting iOS setup.
- **Mobile browser:** The PWA can be installed from a supported mobile browser when served over HTTPS. Browser support for camera, biometrics, background work, and notifications varies by platform.

The project currently uses Capacitor 8, whose documented minimum OS support is Android 7 (API 24) and iOS 15. See the [mobile compatibility guide](./MOBILE_RELEASE_GUIDE.md) for required build tools and device testing steps.

## 🔐 Security and responsible use

- Keep Gemini and database credentials on the server; never embed them in a mobile or web bundle.
- Use HTTPS for production API traffic. A phone's `localhost` refers to the phone, not your development computer.
- Crop-care output is AI-assisted information, not a guaranteed diagnosis or a replacement for local agronomist advice.
- Request camera, microphone, location, and biometric permissions only when needed and explain their purpose.

## 🗂️ Project layout

```text
src/                 React app, screens, and client services
server/              Express API, models, routes, and services
android/             Capacitor Android native project
assets/screenshots/  UI preview illustrations
assets/impact/       README impact dashboard
public/              PWA assets
scripts/              Build and maintenance scripts
```

## 📚 Project documentation

- [Mobile release and compatibility guide](./MOBILE_RELEASE_GUIDE.md)
- [API reference](./API.md)
- [Deployment guide](./DEPLOYMENT.md)
- [Architecture overview](./ARCHITECTURE.md)
- [Build guide](./BUILD_GUIDE.md)
- [Security policy](./SECURITY.md)

---

<div align="center">
  <sub>Built to explore how technology can make agricultural information and market access easier to navigate.</sub>
</div>
