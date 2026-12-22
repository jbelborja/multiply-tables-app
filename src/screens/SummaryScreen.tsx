import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useSession } from '../context/SessionContext';
import { theme } from '../styles/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Summary'>;

export default function SummaryScreen({ route, navigation }: Props) {
  const { score, total, mode, tables, mistakes, reviewedOperations, practiceType } = route.params;
  const { addResult, saveError } = useSession();

  useEffect(() => {
    addResult({
      score,
      total,
      mode,
      tables,
      mistakes,
      reviewedOperations,
      practiceType,
    });
  }, [addResult, mode, mistakes, practiceType, reviewedOperations, score, tables, total]);

  const percentage = Math.round((score / total) * 100);

  return (
    <ScrollView
      className="flex-1 bg-[#f5f8ff]"
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 32 }}
    >
      <View className="w-full self-center" style={{ maxWidth: 620 }}>
        <View className="items-center">
          <View className="mb-4 h-[92px] w-[92px] items-center justify-center rounded-full bg-[#fff1c2]">
            <Text className="text-[50px]">{percentage >= 80 ? '🎉' : percentage >= 50 ? '👏' : '✍️'}</Text>
          </View>

          <Text className="mb-2 text-xs font-black tracking-widest text-[#7046d8]">
            {practiceType === 'errors' ? 'ENTRENAMIENTO ESPECIAL COMPLETADO' : 'MISIÓN COMPLETADA'}
          </Text>
          <Text className="mb-2 text-center text-[30px] font-black text-[#172554]">
            {score === total ? '¡Eres increíble!' : '¡Buen trabajo, héroe!'}
          </Text>
          <Text className="max-w-[460px] px-4 text-center text-base leading-6 text-[#52617f]">
            {score === total
              ? '¡Increíble! Dominas estas tablas.'
              : score > total / 2
                ? '¡Vas genial! Cada reto te hace más fuerte.'
                : '¡Sigue practicando! Aprender lleva su tiempo y tú puedes.'}
          </Text>

          <View className="mb-4 mt-6 w-full items-center rounded-3xl border border-[#e7ecf6] bg-white p-6 shadow-sm">
            <Text className="mb-1 text-base font-bold text-[#73809a]">Tu puntuación</Text>
            <Text
              className="text-[58px] font-black"
              style={{ color: percentage >= 50 ? theme.colors.success : theme.colors.error }}
            >
              {Number.isInteger(score) ? score : score.toFixed(1)}
              <Text className="text-[32px] font-bold text-[#a2acc0]"> / {total}</Text>
            </Text>
            <View className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#e8edf5]">
              <View className="h-full rounded-full bg-[#39b98b]" style={{ width: `${percentage}%` }} />
            </View>
            <Text className="mt-3 text-sm font-bold text-[#52658c]">{percentage}% de respuestas correctas</Text>
          </View>

          <View className="mb-3 w-full flex-row gap-3">
            <View className="flex-1 items-center rounded-2xl border border-[#e7ecf6] bg-white p-4">
              <Text className="mb-1 text-2xl">📚</Text>
              <Text className="text-xs font-bold uppercase tracking-wide text-[#8792a8]">Tablas</Text>
              <Text className="mt-1 text-base font-extrabold text-[#25365d]">{tables.join(', ')}</Text>
            </View>
            <View className="flex-1 items-center rounded-2xl border border-[#e7ecf6] bg-white p-4">
              <Text className="mb-1 text-2xl">{mode === 'typed' ? '✍️' : '🎯'}</Text>
              <Text className="text-xs font-bold uppercase tracking-wide text-[#8792a8]">Tu modo</Text>
              <Text className="mt-1 text-base font-extrabold text-[#25365d]">
                {mode === 'typed' ? 'Escribir' : 'Elegir'}
              </Text>
            </View>
          </View>
          {saveError ? (
            <Text className="mb-3 mt-2 text-center text-sm font-semibold text-[#c33c4a]">{saveError}</Text>
          ) : null}
        </View>

        <TouchableOpacity
          className="mt-4 min-h-[58px] flex-row items-center justify-center rounded-2xl bg-[#168f68] py-4 shadow-sm"
          onPress={() => navigation.navigate('Main')}
          activeOpacity={0.82}
        >
          <Text className="text-lg font-black text-white">¡Otra misión!</Text>
          <Text className="ml-3 text-2xl font-bold text-white">→</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
