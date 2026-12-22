import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, useWindowDimensions } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useSession, PracticaResult } from '../context/SessionContext';
import { theme } from '../styles/theme';

export default function ProfileScreen() {
  const { user, isGuest, logout } = useAuth();
  const { history, loadingHistory, historyError, retryHistory } = useSession();
  const { width } = useWindowDimensions();
  const isWide = width >= 760;

  if (loadingHistory) {
    return (
      <View className="flex-1 items-center justify-center bg-[#f5f8ff]">
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text className="mt-2.5 text-base text-[#52617f]">Cargando historial...</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: PracticaResult }) => {
    const date = item.date instanceof Date ? item.date : new Date(item.date);

    return (
      <View className="mb-3 flex-row items-center justify-between rounded-2xl border border-[#e7ecf6] bg-white p-4">
        <View className="min-w-0 flex-1 pr-3">
          <View className="mb-1 flex-row flex-wrap items-center">
            <Text className="mr-2 text-sm font-extrabold text-[#25365d]">
              {item.practiceType === 'errors'
                ? '🧠 Repaso de errores'
                : item.mode === 'typed' ? '✍️ Escribir' : '🎯 Elegir'}
            </Text>
            <Text className="rounded-full bg-[#f0ecff] px-2 py-1 text-xs font-bold text-[#7046d8]">
              {item.tables.length === 1 ? `Tabla ${item.tables[0]}` : `${item.tables.length} tablas`}
            </Text>
          </View>
          <Text className="text-xs text-[#8792a8]">
            {date.toLocaleDateString()} - {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View className="min-w-[66px] items-center rounded-2xl bg-[#eaf9f2] px-3 py-2">
          <Text className="text-lg font-black text-[#16835e]">
            {item.score}/{item.total}
          </Text>
          <Text className="text-[10px] font-bold text-[#398b70]">aciertos</Text>
        </View>
      </View>
    );
  };

  const userInitial = user?.email ? user.email[0].toUpperCase() : '?';

  return (
    <View className="flex-1 bg-[#f5f8ff]">
      <View className="w-full flex-1 self-center" style={{ maxWidth: 1050 }}>
        <View className={`mb-4 flex-row items-center justify-between border-b border-[#e7ecf6] bg-white px-5 py-5 ${
          isWide ? 'mt-5 rounded-3xl border px-7 py-6' : ''
        }`}>
          <View className="min-w-0 flex-1 flex-row items-center">
            <View
              className="mr-4 h-14 w-14 items-center justify-center rounded-2xl"
              style={{ backgroundColor: theme.colors.secondary }}
            >
              <Text className="text-[32px] font-bold text-white">{userInitial}</Text>
            </View>
            <View className="min-w-0 flex-1">
              <Text className="mb-1 text-[10px] font-black tracking-widest text-[#7046d8]">TU ESPACIO DE HÉROE</Text>
              <Text className="text-base font-extrabold text-[#172554]" numberOfLines={1}>
                {isGuest || user?.isAnonymous ? 'Jugador invitado' : user?.email}
              </Text>
              <Text className="mt-1 text-sm font-semibold text-[#71809d]">
                🌟 {history.length} {history.length === 1 ? 'misión completada' : 'misiones completadas'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            className="ml-2 rounded-xl bg-[#fff0f0] px-3 py-2.5"
            onPress={logout}
            activeOpacity={0.8}
          >
            <Text className="text-xs font-extrabold text-[#c33c4a]">Cerrar sesión</Text>
          </TouchableOpacity>
        </View>

        <View className="flex-1 px-4 pb-4 pt-3">
          <View className="mb-4 flex-row items-center justify-between">
            <View>
              <Text className="text-xl font-black text-[#172554]">Tu historial</Text>
              <Text className="mt-1 text-sm text-[#73809a]">Mira todo lo que has conseguido</Text>
            </View>
            <Text className="text-3xl">🏆</Text>
          </View>

          {historyError ? (
            <View className="mt-4 flex-1 items-center justify-center rounded-3xl border border-[#e7ecf6] bg-white px-6 py-10">
              <Text className="text-center text-base font-extrabold text-[#52617f]">{historyError}</Text>
              <TouchableOpacity
                className="mt-4 rounded-xl bg-[#4f6df5] px-5 py-2.5"
                onPress={retryHistory}
                activeOpacity={0.82}
              >
                <Text className="text-sm font-extrabold text-white">Reintentar</Text>
              </TouchableOpacity>
            </View>
          ) : history.length === 0 ? (
            <View className="mt-4 flex-1 items-center justify-center rounded-3xl border border-[#e7ecf6] bg-white px-6 py-10">
              <Text className="mb-3 text-5xl">🗺️</Text>
              <Text className="text-center text-base font-extrabold text-[#52617f]">¡Tu aventura empieza aquí!</Text>
              <Text className="mt-2 max-w-[360px] text-center text-sm leading-5 text-[#8792a8]">
                Completa tu primera práctica y aparecerá en este historial.
              </Text>
            </View>
          ) : (
            <FlatList
              data={history}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingBottom: 24 }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
    </View>
  );
}
