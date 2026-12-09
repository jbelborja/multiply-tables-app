import React from 'react';
import { ActivityIndicator, Platform, Text, TouchableOpacity } from 'react-native';
import { GoogleAuthProvider } from 'firebase/auth';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import type { GoogleLoginButtonProps } from './googleLoginButton.types';

WebBrowser.maybeCompleteAuthSession();

const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?.trim();
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();

export default function GoogleLoginButton(props: GoogleLoginButtonProps) {
  const clientId = Platform.OS === 'ios' ? iosClientId : androidClientId;

  if (!clientId || !/^215785578868-.+\.apps\.googleusercontent\.com$/.test(clientId)) {
    const variableName = Platform.OS === 'ios'
      ? 'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID'
      : 'EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID';
    const message = clientId
      ? 'El cliente OAuth debe pertenecer al proyecto MultiTable Hero (215785578868).'
      : `Falta configurar ${variableName} con el cliente OAuth de MultiTable Hero.`;

    return (
      <TouchableOpacity
        style={props.style}
        disabled={props.disabled}
        onPress={() => props.onError(new Error(message))}
      >
        <Text style={props.textStyle}>Google</Text>
      </TouchableOpacity>
    );
  }

  return (
    <ConfiguredGoogleLoginButton
      {...props}
      androidClientId={androidClientId}
      iosClientId={iosClientId}
      clientId={clientId}
    />
  );
}

type ConfiguredGoogleLoginButtonProps = GoogleLoginButtonProps & {
  androidClientId?: string;
  iosClientId?: string;
  clientId: string;
};

function ConfiguredGoogleLoginButton({
  androidClientId,
  iosClientId,
  clientId,
  ...props
}: ConfiguredGoogleLoginButtonProps) {
  const idPrefix = clientId.replace(/\.apps\.googleusercontent\.com$/, '');
  const redirectUri = `com.googleusercontent.apps.${idPrefix}:/oauth2redirect`;
  const [request, , promptAsync] = Google.useAuthRequest({
    androidClientId,
    iosClientId,
    redirectUri,
    scopes: ['openid', 'profile', 'email'],
  });

  const handlePress = async () => {
    if (!request) return;

    props.onBusyChange(true);
    try {
      const response = await promptAsync();
      if (response.type === 'error') {
        throw response.error;
      }
      if (response.type !== 'success') return;

      const idToken = response.authentication?.idToken ?? response.params.id_token ?? null;
      const accessToken = response.authentication?.accessToken ?? response.params.access_token;
      if (!idToken && !accessToken) {
        throw new Error('Google no devolvió un token de inicio de sesión.');
      }

      await props.onCredential(GoogleAuthProvider.credential(idToken, accessToken));
    } catch (error) {
      props.onError(error);
    } finally {
      props.onBusyChange(false);
    }
  };

  return (
    <TouchableOpacity
      style={props.style}
      onPress={handlePress}
      disabled={!request || props.disabled}
    >
      {props.disabled ? (
        <ActivityIndicator />
      ) : (
        <Text style={props.textStyle}>Google</Text>
      )}
    </TouchableOpacity>
  );
}
