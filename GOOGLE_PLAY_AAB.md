# Priprema za Android Google Play (.aab format) — Ribolovački Duh

Ova web aplikacija je u potpunosti pripremljena kao PWA (`vite-plugin-pwa`, manifest, servisni radnik, offline podrška i ikone) i sadrži konfiguraciju za pakovanje u **Android App Bundle (`.aab`)** za objavu na **Google Play Console**.

## Metoda 1 (Preporučena): Bubblewrap TWA (Trusted Web Activity)
Pretvara produkcioni sajt u nativni `.aab` fajl za Google Play (najmanja veličina, automatska sinhronizacija sa sajtom):

1. Pokrenite build produkcione verzije sajta i postavite na HTTPS domen:
   ```bash
   npm run build
   ```
2. Instalirajte Google Bubblewrap CLI na računaru (zahteva Node.js i Android SDK/JDK):
   ```bash
   npm install -g @bubblewrap/cli
   ```
3. Inicijalizujte i generišite `.aab` koristeći priloženi `twa-manifest.json`:
   ```bash
   bubblewrap init --manifest=https://VAS-DOMEN.rs/manifest.webmanifest
   bubblewrap build
   ```
4. Nakon generisanja `android.keystore`, kopirajte **SHA-256** otisak sertifikata u:
   `public/.well-known/assetlinks.json` kako bi se uklonila adresna traka pregledača na Androidu.
5. Dobijeni fajl `app-release-bundle.aab` otpremite direktno na **Google Play Console → Produkcija / Interno testiranje**.

## Metoda 2: Capacitor (Offline WebView + Nativni .aab)
Za potpunu offline `.aab` aplikaciju bez zavisnosti od eksternog domena, koristite priloženi `capacitor.config.ts`:

```bash
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
cd android && ./gradlew bundleRelease
```
Gotov `.aab` paket nalazi se na putanji:
`android/app/build/outputs/bundle/release/app-release.aab`
