import React, { useState } from 'react';
import { Text, View, TouchableOpacity, ActivityIndicator, TextInput, KeyboardAvoidingView, ScrollView, Platform, useWindowDimensions } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import GoogleLoginButton from '../auth/GoogleLoginButton';
import { theme } from '../styles/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const googleButtonStyle = {
  minHeight: 50,
  flex: 1,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: '#dce4f2',
  backgroundColor: '#ffffff',
  paddingVertical: 12,
};

const googleButtonTextStyle = {
  fontWeight: '600' as const,
  color: '#111827',
};

export default function LoginScreen({ navigation }: Props) {
  const { signInAnonymously, signInWithGoogleCredential, signInWithEmail, loading } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailSignIn = async () => {
    if (!email || !password) {
      setError('Por favor, ingresa tu correo y contraseña.');
      return;
    }

    setError('');
    setAuthLoading(true);
    try {
      await signInWithEmail(email, password);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Correo o contraseña incorrectos.');
      } else {
        setError('Error al iniciar sesión: ' + (err.message || 'Error desconocido'));
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleAuthError = (authError: unknown) => {
    console.error('Google sign in failed:', authError);
    const message = authError instanceof Error ? authError.message : String(authError);
    setError(`Error al iniciar con Google: ${message}`);
  };

  const handleAnonymousSignIn = async () => {
    try {
      await signInAnonymously();
    } catch (error: any) {
      console.error('Anonymous sign in failed', error);
      alert(`Error de inicio anónimo: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#f9fafb]">
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-[#f9fafb]"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 24 }}>
        <View
          className={`w-full self-center ${isWide ? 'flex-row items-center' : ''}`}
          style={{ maxWidth: isWide ? 940 : 480 }}
        >
          <View className={`mb-5 items-center rounded-3xl bg-[#e7f1ff] px-5 py-5 ${isWide ? 'mr-6 flex-1 px-8 py-12' : ''}`}>
            <View className="mb-2 h-[64px] w-[64px] items-center justify-center rounded-2xl bg-white">
              <Text className="text-[40px]">🦸‍♀️</Text>
            </View>
            <Text className="mt-1 text-[10px] font-black tracking-widest text-[#7046d8]">¡LISTO PARA JUGAR!</Text>
            <Text className="mt-1 text-center text-[30px] font-black text-[#172554]">¡Hola, héroe!</Text>
            <Text className="mt-1 text-center text-sm text-[#52617f]">Entra y sigue entrenando tu súper cerebro.</Text>
          </View>

          <View className={`rounded-3xl border border-[#e7ecf6] bg-white p-5 shadow-sm ${isWide ? 'flex-1 p-7' : ''}`}>
            <Text className="mb-5 text-center text-xl font-black text-[#172554]">Entra a tu cuenta</Text>

            {error ? <Text className="mb-4 text-center font-semibold text-[#ef4444]">{error}</Text> : null}

            <View className="mb-4">
              <Text className="mb-1 text-sm font-bold text-[#4b5563]">Correo Electrónico</Text>
              <TextInput
                className="min-h-[52px] rounded-xl border border-[#dce4f2] bg-[#fbfcff] px-4 py-3 text-base text-[#172554]"
                placeholder="tu@correo.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View className="mb-4">
              <Text className="mb-1 text-sm font-bold text-[#4b5563]">Contraseña</Text>
              <TextInput
                className="min-h-[52px] rounded-xl border border-[#dce4f2] bg-[#fbfcff] px-4 py-3 text-base text-[#172554]"
                placeholder="Tu contraseña"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            <TouchableOpacity
              className="mb-4 self-end px-1 py-1"
              onPress={() => navigation.navigate('ForgotPassword')}
            >
              <Text className="text-sm font-semibold text-[#4f46e5]">¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`min-h-[52px] items-center justify-center rounded-xl bg-[#168f68] py-3 shadow-sm ${authLoading ? 'opacity-70' : ''}`}
              onPress={handleEmailSignIn}
              disabled={authLoading}
            >
              {authLoading ? (
                <ActivityIndicator color={theme.colors.white} />
              ) : (
                <Text className="text-base font-bold text-white">Entrar</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              className="mt-4 items-center py-2"
              onPress={() => navigation.navigate('Register')}
            >
              <Text className="text-sm text-[#4b5563]">
                ¿Primera vez por aquí? <Text className="font-bold text-[#4f46e5]">Crea tu cuenta</Text>
              </Text>
            </TouchableOpacity>

            <View className="my-5 flex-row items-center">
              <View className="h-px flex-1 bg-[#e5e7eb]" />
              <Text className="mx-2.5 text-xs text-[#9ca3af]">o continúa con</Text>
              <View className="h-px flex-1 bg-[#e5e7eb]" />
            </View>

            <View className="flex-row gap-3">
              <GoogleLoginButton
                style={googleButtonStyle}
                textStyle={googleButtonTextStyle}
                disabled={authLoading}
                onBusyChange={(busy) => {
                  setAuthLoading(busy);
                  if (busy) setError('');
                }}
                onCredential={signInWithGoogleCredential}
                onError={handleGoogleAuthError}
              />

              <TouchableOpacity
                className="min-h-[50px] flex-1 items-center justify-center rounded-xl bg-[#7154d9] py-3 shadow-sm"
                onPress={handleAnonymousSignIn}
              >
                <Text className="font-semibold text-white">Probar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
