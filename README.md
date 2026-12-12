# 🌱 Soil Mates - Native Android AgriTech App

**Soil Mates** is a modern Android application built natively in **Kotlin & Jetpack Compose (Material 3)**. It directly connects Indian farmers (Kisans), consumers, mandi vendors, and APMC administrators with AI-powered crop disease diagnosis, live APMC Mandi market price intelligence, cold-chain IoT order tracking, and blockchain produce traceability.

---

## 📱 Features

- **Direct Farmer-to-Consumer Marketplace**: Order fresh farmgate harvest (Desi Tomatoes, Palak Spinach, Chandramukhi Potatoes, MP Sharbati Wheat, Gir Cow A2 Milk, Nashik Onions) directly from verified Kisans with zero middlemen markups.
- **AI Kisan Crop Doctor**: Computer vision crop pathology detector. Point your camera at crop leaves to identify fungal/bacterial diseases (Early Blight, Yellow Rust, Leaf Curl), view ICAR bio-remedies vs chemical remedies, exact dosage, and listen to bilingual voice advisories (Hindi & English).
- **APMC Mandi Price Intelligence**: Live modal price tickers and trends across major Indian Mandis (Azadpur, Vashi, Bhopal, Lasalgaon, Agra, Indore) with demand indicators (High, Stable, Low) and price change percentages.
- **Kisan Farmgate Hub**: Dedicated farmer dashboard to list new harvest batches, track active cold-chain pickup riders, verify farmgate handover OTPs, and receive instant UPI payouts.
- **IoT Cold-Chain & Blockchain Traceability**: Real-time temperature sensor monitoring (e.g., 4.2°C maintained in transit), Aadhaar KYC verification, laboratory chemical residue audit (0.00 PPM), and cryptographic batch verification.
- **Multilingual Support**: Supports 15+ Indian languages (Hindi, English, Marathi, Tamil, Telugu, Bengali, Gujarati, Punjabi, Kannada, Malayalam, Odia, Assamese, Urdu, Nepali, Sanskrit).
- **Role Switching**: Instantly switch modes between Consumer/Buyer, Kisan/Farmer, Mandi Vendor, and APMC Admin.

---

## 🛠️ Architecture & Tech Stack

- **UI Framework**: Jetpack Compose (100% declarative UI) with Material 3 Design System
- **Language**: Kotlin 2.4.21
- **Target Platform**: Android SDK 36 (Min SDK 24)
- **Build System**: Gradle 9.3.1 (Kotlin DSL) with Android Gradle Plugin (AGP) 9.1.1
- **Architecture**: MVVM (Model-View-ViewModel) + Single Source of Truth Repository
- **State Management**: Kotlin Coroutines `StateFlow` + `collectAsStateWithLifecycle`
- **Adaptive Icon**: Custom Material adaptive launcher icon with solid background `#183D2A` and safe-zone foreground

---

## 🚀 Building & Running

To build the debug APK using Gradle:

```bash
./gradlew assembleDebug
```

The output APK will be generated at:
```
app/build/outputs/apk/debug/app-debug.apk
```
