import type { AuthCredential } from 'firebase/auth';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

export type GoogleLoginButtonProps = {
  disabled: boolean;
  onBusyChange: (busy: boolean) => void;
  onCredential: (credential: AuthCredential) => Promise<void>;
  onError: (error: unknown) => void;
  style: StyleProp<ViewStyle>;
  textStyle: StyleProp<TextStyle>;
};
