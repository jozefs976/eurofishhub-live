# EuroFishHub — Priprema za Android Studio i Google Play (`.aab`)

Ova aplikacija je u potpunosti pripremljena za **Android Studio** (Capacitor) i za **Bubblewrap TWA** kako bi napravio potpisan **Android App Bundle (`.aab`)** za Google Play Console.

- **Naziv aplikacije:** `EuroFishHub`
- **Application ID / Package Name:** `com.eurofishhub.app`
- **Web build folder:** `dist` (već pripremljen sa PWA manifestom, ikonama i offline podrškom)

---

## Metoda 1 (Preporučena za Android Studio): Capacitor → `.aab`

Najjednostavniji put ako želiš da otvoriš projekat direktno u **Android Studiju**, testiraš na telefonu/emulatoru i generišeš potpisan `.aab`:

### Korak 1 — Priprema Android projekta na računaru
Potrebni su **Node.js (v20+)** i **Android Studio** (sa instaliranim Android SDK-om).
Raspakuj preuzeti ZIP projekta, otvori terminal u tom folderu i pokreni:

```bash
npm install
npm run android:init
```

*(Na Windows-u možeš jednostavno pokrenuti i priloženi fajl `PRIPREMI-ANDROID-STUDIO.bat`.)*

Ova komanda instalira Capacitor Android modul, pravi najsvežiji produkcioni web build (`dist/`) i generiše kompletan `android/` projekat spreman za Android Studio.

### Korak 2 — Otvaranje u Android Studiju
```bash
npm run android:open
```
(ili u Android Studiju izaberi **File → Open** i otvori podfolder **`android/`**).

Sačekaj da se završi **Gradle Sync** u donjem desnom uglu Android Studija.

### Korak 3 — Generisanje potpisanog `.aab` fajla za Google Play
1. U gornjem meniju Android Studija klikni: **Build → Generate Signed App Bundle or APK...**
2. Izaberi **Android App Bundle** → **Next**.
3. Klikni **Create new...** da napraviš svoj potpisni ključ (npr. `eurofishhub-release.jks`, alias `eurofishhub-key`).
   - **VAŽNO:** Sačuvaj `.jks` fajl i lozinke na sigurnom mestu (USB / Cloud bekap) — bez njega kasnije nećeš moći da objaviš ažuriranja aplikacije na Google Play!
4. Izaberi varijantu **release** i klikni **Create / Finish**.
5. Gotov `.aab` fajl nalazi se u:
   `android/app/release/app-release.aab` (ili `android/app/build/outputs/bundle/release/app-release.aab`).

### Kasnija ažuriranja aplikacije
Kad god preuzmeš novu verziju sajta, dovoljno je da pokreneš:
```bash
npm run android:sync
npm run android:open
```
U fajlu `android/app/build.gradle` povećaj `versionCode` (npr. `1` → `2`) i `versionName` (npr. `"1.0.0"` → `"1.0.1"`), pa ponovo uradi **Build → Generate Signed App Bundle**.

### Podešavanja u Android Studiju pre objave (provera)
- **Dozvole u `android/app/src/main/AndroidManifest.xml`** (dodaj ako već nisu prisutne):
  - `android.permission.INTERNET`
  - `android.permission.ACCESS_FINE_LOCATION` i `android.permission.ACCESS_COARSE_LOCATION` (za mapu, najbliže radnje i GPS tačke)
  - `android.permission.CAMERA` (za skeniranje QR kodova i slikanje ulova)
- **Ikonica aplikacije:** U Android Studiju desni klik na `app` → **New → Image Asset** i učitaj `/public/pwa-512x512.png` (ili `/public/pwa-maskable-512x512.png`).
- **Firebase prijava (Google/Email Auth):** U **Firebase Console → Project Settings → Your apps → Android** registruj paket `com.eurofishhub.app` i upiši **SHA-1** i **SHA-256** otiske iz Google Play Console (App Integrity) ili svog keystore-a.
- **Google Ads (samo u `.aab` aplikaciji):** Google oglasi su potpuno isključeni u web/PWA verziji, a automatski ostaju aktivni isključivo kada aplikacija radi kao Android `.aab` (Capacitor ili Google Play TWA).
- **Nadzorne kamere (iCSee / Hik-Connect / EZVIZ / DMSS / Tuya / Reolink):** Za direktno otvaranje instaliranih aplikacija kamera na Android 11+ uređajima iz `.aab` paketa, dodaj sledeći blok unutar `<manifest>` taga u `android/app/src/main/AndroidManifest.xml`:
  ```xml
  <queries>
    <package android:name="com.xm.csee" />
    <package android:name="com.connect.enduser" />
    <package android:name="com.ezviz" />
    <package android:name="com.mm.android.DMSS" />
    <package android:name="com.tuya.smartlife" />
    <package android:name="com.mcu.reolink" />
  </queries>
  ```
  (Javne kamere revira preko YouTube Live, HLS `.m3u8` i live snapshot slike rade direktno unutar same aplikacije u oba režima — PWA i `.aab`.)


---

## Metoda 2 (Alternativa): Bubblewrap TWA (automatski prati live sajt)

Ako želiš da aplikacija na Google Play uvek automatski prikazuje najnoviju verziju tvog live HTTPS sajta bez ponovnog pakovanja:

1. Objavi sajt na svoj HTTPS domen (npr. `https://eurofishhub.app`).
2. U fajlu `twa-manifest.json` zameni `"host"` svojim pravim domenom.
3. Pokreni na računaru:
   ```bash
   npm install -g @bubblewrap/cli
   bubblewrap init --manifest=https://TVOJ-DOMEN/manifest.webmanifest
   bubblewrap build
   ```
4. Kopiraj **SHA-256** otisak sertifikata u `public/.well-known/assetlinks.json` i ponovo objavi sajt kako bi se uklonila adresna traka pregledača.
5. Dobijeni `app-release-bundle.aab` otpremi u **Google Play Console**.
