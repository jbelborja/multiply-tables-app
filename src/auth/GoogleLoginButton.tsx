import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { GoogleAuthProvider } from 'firebase/auth';
import {
  GoogleSignin,
  isCancelledResponse,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import type { GoogleLoginButtonProps } from './googleLoginButton.types';

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
const hasValidClientId =
  !!webClientId && /^215785578868-.+\.apps\.googleusercontent\.com$/.test(webClientId);

if (hasValidClientId) {
  GoogleSignin.configure({ webClientId });
}

export default function GoogleLoginButton(props: GoogleLoginButtonProps) {
  const handlePress = async () => {
    props.onBusyChange(true);
    try {
      if (!hasValidClientId) {
        throw new Error(
          webClientId
            ? 'El cliente OAuth debe pertenecer al proyecto MultiTable Hero (215785578868).'
            : 'Falta configurar EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID para MultiTable Hero.',
        );
      }

      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      if (isCancelledResponse(response)) return;
      if (!isSuccessResponse(response)) return;

      const idToken = response.data.idToken;
      if (!idToken) throw new Error('Google no devolvió un token de inicio de sesión.');

      await props.onCredential(GoogleAuthProvider.credential(idToken));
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
      disabled={props.disabled}
    >
      {props.disabled ? (
        <ActivityIndicator />
      ) : (
        <Text style={props.textStyle}>Google</Text>
      )}
    </TouchableOpacity>
  );
}
