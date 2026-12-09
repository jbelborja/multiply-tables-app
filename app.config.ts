import type { ExpoConfig } from 'expo/config';
import appJson from './app.json';

const clientIds = [
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
].filter((clientId): clientId is string => Boolean(clientId?.trim()));

const googleRedirectSchemes = clientIds.flatMap((clientId) => {
  const match = clientId.trim().match(/^215785578868-(.+)\.apps\.googleusercontent\.com$/);
  return match ? [`com.googleusercontent.apps.215785578868-${match[1]}`] : [];
});

const config = appJson.expo as ExpoConfig;

export default {
  ...config,
  scheme: Array.from(new Set(['multitablehero', ...googleRedirectSchemes])),
} satisfies ExpoConfig;
