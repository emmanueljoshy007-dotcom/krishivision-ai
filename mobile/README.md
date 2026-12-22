# KrishiVision AI — Mobile App (React Native + Expo)

## Run Locally
```powershell
cd d:\KRISHIVISION\mobile
npm install
npx expo start
```

Press `a` for Android Emulator, or scan the QR code with **Expo Go** on your phone.

## Connecting to Local Spring Boot Backend
- **Android Emulator:** `http://10.0.2.2:8080` (default)
- **Physical Phone on Same Wi-Fi:** Set `EXPO_PUBLIC_API_BASE_URL=http://<YOUR_PC_IP>:8080` in `.env`.
