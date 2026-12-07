const config = {
  appId: 'com.eurofishhub.app',
  appName: 'EuroFishHub',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    backgroundColor: '#F7F8F5',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#134E3A',
      showSpinner: false,
    },
    StatusBar: {
      backgroundColor: '#134E3A',
      style: 'DARK',
    },
  },
};

export default config;
