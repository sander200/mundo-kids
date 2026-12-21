import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sanderverse.mundokids',
  appName: 'Mundo Kids',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#f7f4ec',
    webContentsDebuggingEnabled: false,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
