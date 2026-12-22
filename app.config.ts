import fs from 'fs';
import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'MultiTable Hero',
  slug: 'multitable-hero',
  version: '1.0.2',
  orientation: 'portrait',
  icon: './assets/icon.png',
  scheme: ['multitablehero'],
  userInterfaceStyle: 'light',
  platforms: ['android', 'ios', 'web'],
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#f5f8ff',
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.jbelborja.multitablehero',
    ...(fs.existsSync('./GoogleService-Info.plist')
      ? { googleServicesFile: './GoogleService-Info.plist' }
      : {}),
  },
  android: {
    package: 'com.jbelborja.multitablehero',
    versionCode: 3,
    permissions: ['android.permission.REQUEST_INSTALL_PACKAGES'],
    ...(fs.existsSync('./google-services.json')
      ? { googleServicesFile: './google-services.json' }
      : {}),
    adaptiveIcon: {
      foregroundImage: './assets/icon.png',
      backgroundColor: '#526ff2',
    },
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/favicon.png',
  },
  experiments: {
    baseUrl: '/multiply-tables-app',
  },
  plugins: [
    [
      '@jbelborja/expo-kit/plugin',
      {
        // Expo 54 / React Native 0.81 uses Kotlin 2.x; do not force Kotlin 1.9.25.
        fixKotlin: false,
        // Uses the Firebase JS SDK rather than @react-native-firebase/*.
        patchPodfile: false,
        iosDeploymentTarget: '15.1',
        firebaseNativePods: false,
        swiftVersion: '5.0',
      },
    ],
    '@react-native-google-signin/google-signin',
    './plugins/with-gradle-cache.cjs',
  ],
};

export default config;
