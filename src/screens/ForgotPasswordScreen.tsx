import React, { useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { theme } from '../styles/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleReset = async () => {
    if (!email) {
      setError('Escribe tu correo electrónico para poder ayudarte.');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setMessage('¡Listo! Te enviamos un enlace para crear una contraseña nueva. Revisa tu correo.');
    } catch (err: any) {
      console.error(err);
      setError('No pudimos enviar el correo. Comprueba la dirección e inténtalo otra vez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-[#f5f8ff]"
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 24 }}
    >
      <View className="w-full self-center" style={{ maxWidth: 500 }}>
        <View className="items-center">
          <Text className="mb-2 text-[48px]">🔐</Text>
          <Text className="text-[10px] font-black tracking-widest text-[#7046d8]">NO TE PREOCUPES</Text>
          <Text className="mb-2 mt-1 text-center text-[26px] font-black text-[#172554]">¿Olvidaste tu contraseña?</Text>
          <Text className="mb-5 max-w-[390px] text-center text-sm leading-5 text-[#52617f]">
            Escribe tu correo y te enviaremos un enlace para volver a entrar.
          </Text>

          <View className="w-full rounded-3xl border border-[#e7ecf6] bg-white p-5 shadow-sm">
            {error ? (
              <Text className="mb-4 rounded-xl bg-[#fff1f2] p-3 text-sm font-semibold text-[#c33c4a]">{error}</Text>
            ) : null}
            {message ? (
              <Text className="mb-4 rounded-xl bg-[#eaf9f2] p-3 text-sm font-semibold text-[#16835e]">{message}</Text>
            ) : null}
            <Text className="mb-2 text-sm font-bold text-[#465779]">Correo electrónico</Text>
            <TextInput
              className="mb-4 min-h-[52px] rounded-xl border border-[#dce4f2] bg-[#fbfcff] px-4 py-3 text-base text-[#172554]"
              placeholder="tu@correo.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TouchableOpacity
              className={`min-h-[54px] items-center justify-center rounded-xl bg-[#168f68] p-4 shadow-sm ${loading ? 'opacity-70' : ''}`}
              onPress={handleReset}
              disabled={loading}
              activeOpacity={0.82}
            >
              {loading ? (
                <ActivityIndicator color={theme.colors.white} />
              ) : (
                <Text className="text-base font-black text-white">Enviar enlace</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              className="mt-4 items-center py-2"
              onPress={() => navigation.navigate('Login')}
            >
              <Text className="font-bold text-[#6045c5]">Volver a iniciar sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
