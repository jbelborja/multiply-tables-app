import type { ExpoConfig } from 'expo/config';
import appJson from './app.json';

const config = appJson.expo as ExpoConfig;

export default {
  ...config,
  scheme: ['multitablehero'],
  android: {
    ...config.android,
    googleServicesFile: './google-services.json',
  },
  ios: {
    ...config.ios,
    googleServicesFile: './GoogleService-Info.plist',
  },
  plugins: [
    ...(config.plugins ?? []),
    '@react-native-google-signin/google-signin',
    './plugins/with-gradle-cache.cjs',
  ],
} satisfies ExpoConfig;
