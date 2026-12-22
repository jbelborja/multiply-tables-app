import React, { useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { theme } from '../styles/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      setError('Por favor, completa todos los campos.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await signUp(email, password);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Este correo ya está registrado.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Correo electrónico no válido.');
      } else {
        setError('Error al registrarse: ' + (err.message || ''));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-[#f9fafb]"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 24 }}>
        <View className="w-full self-center" style={{ maxWidth: 500 }}>
          <View className="mb-5 items-center rounded-3xl bg-[#e7f1ff] px-5 py-5">
            <Text className="mb-1 text-[42px]">🌈</Text>
            <Text className="text-[10px] font-black tracking-widest text-[#7046d8]">ÚNETE A LA AVENTURA</Text>
            <Text className="mb-1 mt-1 text-center text-[28px] font-black text-[#172554]">¡Crea tu cuenta!</Text>
            <Text className="text-center text-sm text-[#52617f]">Guarda tus misiones y celebra todo lo que aprendes.</Text>
          </View>

          <View className="rounded-3xl border border-[#e7ecf6] bg-white p-5 shadow-sm">
            {error ? (
              <Text className="mb-4 rounded-xl bg-[#fff1f2] p-3 text-center font-semibold text-[#c33c4a]">{error}</Text>
            ) : null}

            <View className="mb-4">
              <Text className="mb-2 text-sm font-bold text-[#465779]">Correo electrónico</Text>
              <TextInput
                className="min-h-[52px] rounded-xl border border-[#dce4f2] bg-[#fbfcff] px-4 py-3 text-base text-[#172554]"
                placeholder="ejemplo@correo.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View className="mb-4">
              <Text className="mb-2 text-sm font-bold text-[#465779]">Contraseña</Text>
              <TextInput
                className="min-h-[52px] rounded-xl border border-[#dce4f2] bg-[#fbfcff] px-4 py-3 text-base text-[#172554]"
                placeholder="Al menos 6 caracteres"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <View className="mb-4">
              <Text className="mb-2 text-sm font-bold text-[#465779]">Repite tu contraseña</Text>
              <TextInput
                className="min-h-[52px] rounded-xl border border-[#dce4f2] bg-[#fbfcff] px-4 py-3 text-base text-[#172554]"
                placeholder="Escríbela otra vez"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              className={`mt-2 min-h-[54px] items-center justify-center rounded-xl bg-[#168f68] p-4 shadow-sm ${loading ? 'opacity-70' : ''}`}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.82}
            >
              {loading ? (
                <ActivityIndicator color={theme.colors.white} />
              ) : (
                <Text className="text-base font-black text-white">¡Crear cuenta!</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              className="mt-4 items-center py-2"
              onPress={() => navigation.navigate('Login')}
            >
              <Text className="font-semibold text-[#4f46e5]">¿Ya tienes cuenta? Entra aquí</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
