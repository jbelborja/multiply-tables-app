import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import heroIcon from '../../assets/icon.png';
import { RootStackParamList } from '../navigation/types';
import { useSession } from '../context/SessionContext';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

type Props = {
  navigation: HomeScreenNavigationProp;
};

export default function HomeScreen({ navigation }: Props) {
  const [selectedTables, setSelectedTables] = useState<number[]>([1]);
  const [mode, setMode] = useState<'choice' | 'typed'>('choice');
  const { recentMistakes } = useSession();
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  const toggleTable = (num: number) => {
    if (selectedTables.includes(num)) {
      if (selectedTables.length > 1) {
        setSelectedTables(selectedTables.filter(n => n !== num));
      }
    } else {
      setSelectedTables([...selectedTables, num].sort((a, b) => a - b));
    }
  };

  const handleStart = () => {
    navigation.navigate('Practica', { mode, tables: selectedTables });
  };

  const handleReviewMistakes = () => {
    const tables = [...new Set(recentMistakes.map(mistake => mistake.a))].sort((a, b) => a - b);
    navigation.navigate('Practica', { mode, tables, reviewMistakes: recentMistakes });
  };

  return (
    <ScrollView className="flex-1 bg-[#f5f8ff]" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, paddingTop: 20 }}>
      <View className="w-full self-center" style={{ maxWidth: 1120 }}>
        <View className="mb-6 flex-row items-center justify-between overflow-hidden rounded-[28px] bg-[#e7f1ff] px-5 py-6">
          <View className="flex-1">
            <Text className="mb-2 text-sm font-bold text-[#315b9a]">🚀 ¡Tu próxima misión!</Text>
            <Text className="mb-2 text-[32px] font-black text-[#172554]">¡A por las tablas!</Text>
            <Text className="max-w-[520px] text-base leading-6 text-[#465779]">
              Elige tus tablas y prepárate para convertirte en una estrella de las mates.
            </Text>
          </View>
          <View className="ml-2 h-[100px] w-[100px] items-center justify-center rounded-full bg-[#d5e7ff]">
            <Image
              source={heroIcon}
              className="h-[76px] w-[76px] rounded-2xl"
              accessibilityLabel="Icono de MultiTable Hero"
            />
          </View>
        </View>

        <View className={`gap-5 ${isWide ? 'flex-row items-start' : ''}`}>
          <View className={`mb-5 rounded-3xl border border-[#e7ecf6] bg-white p-5 shadow-sm ${isWide ? 'flex-1' : ''}`}>
            <View className="mb-5 flex-row items-center">
              <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-[#dff8ef]">
                <Text className="text-lg font-black text-[#16835e]">1</Text>
              </View>
              <View>
                <Text className="text-lg font-extrabold text-[#172554]">Elige tus tablas</Text>
                <Text className="mt-0.5 text-sm text-[#73809a]">Puedes elegir más de una</Text>
              </View>
            </View>
            <View className="flex-row flex-wrap justify-between gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                const selected = selectedTables.includes(num);
                return (
                  <TouchableOpacity
                    key={num}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className={`aspect-square w-[30%] items-center justify-center rounded-2xl border-2 ${
                      selected
                        ? 'border-[#4f6df5] bg-[#4f6df5] shadow-md'
                        : 'border-[#e7ecf6] bg-[#f8faff]'
                    }`}
                    onPress={() => toggleTable(num)}
                    activeOpacity={0.78}
                  >
                    <Text className={`text-2xl font-black ${selected ? 'text-white' : 'text-[#52658c]'}`}>
                      {num}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text className="mt-4 text-sm font-bold text-[#52658c]">
              ⭐ {selectedTables.length} {selectedTables.length === 1 ? 'tabla elegida' : 'tablas elegidas'}
            </Text>
          </View>

          <View className="flex-1">
            <View className="mb-5 rounded-3xl border border-[#e7ecf6] bg-white p-5 shadow-sm">
              <View className="mb-5 flex-row items-center">
                <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-[#eee7ff]">
                  <Text className="text-lg font-black text-[#16835e]">2</Text>
                </View>
                <View>
                  <Text className="text-lg font-extrabold text-[#172554]">¿Cómo quieres jugar?</Text>
                  <Text className="mt-0.5 text-sm text-[#73809a]">Escoge tu reto favorito</Text>
                </View>
              </View>
              <View className="gap-3">
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ selected: mode === 'choice' }}
                  className={`mb-1 flex-row flex-wrap items-center rounded-2xl border-2 p-4 ${
                    mode === 'choice' ? 'border-[#8b6cf6] bg-[#f5f1ff]' : 'border-[#e7ecf6] bg-[#fbfcff]'
                  }`}
                  onPress={() => setMode('choice')}
                  activeOpacity={0.8}
                >
                  <Text className="mr-3 text-3xl">🎯</Text>
                  <Text className={`text-base font-extrabold ${mode === 'choice' ? 'text-[#7046d8]' : 'text-[#465779]'}`}>
                    Elegir respuesta
                  </Text>
                  <Text className="ml-12 mt-1 w-full text-sm text-[#73809a]">¡Acierta entre varias!</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ selected: mode === 'typed' }}
                  className={`mb-1 flex-row flex-wrap items-center rounded-2xl border-2 p-4 ${
                    mode === 'typed' ? 'border-[#8b6cf6] bg-[#f5f1ff]' : 'border-[#e7ecf6] bg-[#fbfcff]'
                  }`}
                  onPress={() => setMode('typed')}
                  activeOpacity={0.8}
                >
                  <Text className="mr-3 text-3xl">✍️</Text>
                  <Text className={`text-base font-extrabold ${mode === 'typed' ? 'text-[#7046d8]' : 'text-[#465779]'}`}>
                    Escribir respuesta
                  </Text>
                  <Text className="ml-12 mt-1 w-full text-sm text-[#73809a]">¡Tú sabes el resultado!</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View className="mb-5 flex-row items-start rounded-2xl bg-[#fff6da] p-4">
              <Text className="mr-3 text-2xl">💡</Text>
              <View className="flex-1">
                <Text className="mb-1 text-sm font-extrabold text-[#815c00]">Truco de héroe</Text>
                <Text className="text-sm leading-5 text-[#78653a]">
                  Practica las tablas en distinto orden para que se queden en tu memoria.
                </Text>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity
          className="mt-1 min-h-[58px] flex-row items-center justify-center rounded-2xl bg-[#19a879] px-5 py-4 shadow-md"
          onPress={handleStart}
          activeOpacity={0.82}
        >
          <Text className="text-lg font-black text-white">¡Empezar misión!</Text>
          <Text className="ml-3 text-2xl font-bold text-white">→</Text>
        </TouchableOpacity>

        {recentMistakes.length > 0 && (
          <TouchableOpacity
            className="mt-3 flex-row items-center rounded-2xl border-2 border-[#d9cef9] bg-[#f5f1ff] p-4"
            onPress={handleReviewMistakes}
            activeOpacity={0.82}
          >
            <Text className="mr-3 text-3xl">🧠</Text>
            <View className="flex-1">
              <Text className="text-base font-extrabold text-[#5236a6]">Entrenar mis retos difíciles</Text>
              <Text className="mt-1 text-sm text-[#75659f]">
                Practica {recentMistakes.length} {recentMistakes.length === 1 ? 'operación que quieres dominar' : 'operaciones que quieres dominar'}.
              </Text>
            </View>
            <Text className="ml-2 text-2xl font-bold text-[#7046d8]">→</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}
