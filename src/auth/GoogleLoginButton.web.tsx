import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../config/firebase';
import type { GoogleLoginButtonProps } from './googleLoginButton.types';

export default function GoogleLoginButton(props: GoogleLoginButtonProps) {
  const handlePress = async () => {
    props.onBusyChange(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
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
