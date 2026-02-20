# 🩸 BloodLink Hospital (Mobile)

The **BloodLink Hospital Mobile App** is a companion tool designed for medical professionals and staff on the floor. It enables rapid verification of donor identity and swift creation of emergency broadcast appeals.

## 🚀 Key Features

* **Real-time Inventory Control:** Instantly verify arriving donors or subtract units.
* **Emergency Broadcasts:** Push alerts simultaneously generated across the Donor network for specific blood group needs in real time.
* **QR Scanning Integration:** Quickly onboard donors.
* **Atomic Transactions:** Ensures no race conditions occur between a donor claiming an emergency and inventory fulfillment.

## 🛠️ Tech Stack

* React Native
* Expo & Expo Router
* NativeWind
* Custom API Hooks

## 🏃‍♂️ Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start Metro Bundler:**
   ```bash
   npx expo start -c
   ```
3. Scan the generated QR code with the **Expo Go** app on your device.

## 📦 Building via EAS

```bash
eas build -p android --profile preview
```
