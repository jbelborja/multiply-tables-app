import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { PracticaEngine, PracticeMistake, Question } from '../utils/PracticaEngine';

type Props = NativeStackScreenProps<RootStackParamList, 'Practica'>;

const STANDARD_QUESTION_COUNT = 10;

export default function PracticaScreen({ navigation, route }: Props) {
  const { mode, tables, reviewMistakes } = route.params;
  const isReviewMode = Boolean(reviewMistakes?.length);
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const [engine] = useState(() => new PracticaEngine());
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [options, setOptions] = useState<number[]>([]);

  const [userAnswer, setUserAnswer] = useState('');
  const [questionCount, setQuestionCount] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState<PracticeMistake[]>([]);
  const [reviewedOperations, setReviewedOperations] = useState<string[]>([]);
  const [status, setStatus] = useState<'answering' | 'correct' | 'incorrect'>('answering');
  const [feedback, setFeedback] = useState('');

  const loadNextQuestion = (nextIndex: number, currentQuestions: Question[]) => {
    if (nextIndex >= currentQuestions.length) {
      navigation.replace('Summary', {
        score,
        total: currentQuestions.length,
        mode,
        tables,
        mistakes,
        reviewedOperations,
        practiceType: isReviewMode ? 'errors' : 'standard',
      });
      return;
    }

    const q = currentQuestions[nextIndex];
    setCurrentQuestion(q);

    if (mode === 'choice') {
      setOptions(engine.generateOptions(q, 4, tables));
      setUserAnswer('');
    } else {
      setUserAnswer('');
    }

    setStatus('answering');
    setFeedback('');
    setQuestionCount(nextIndex + 1);
  };

  useEffect(() => {
    const generated = isReviewMode && reviewMistakes
      ? engine.generateQuestionsFromMistakes(reviewMistakes)
      : engine.generateUniqueQuestions(tables, STANDARD_QUESTION_COUNT);
    setQuestions(generated);
    if (generated.length > 0) {
      loadNextQuestion(0, generated);
    }
  }, []);

  const submitAnswer = (choiceAnswer?: number | string) => {
    if (!currentQuestion || status !== 'answering') return;

    const answerToUse = choiceAnswer !== undefined ? choiceAnswer : userAnswer;
    const isCorrect = engine.checkAnswer(currentQuestion, answerToUse);
    if (isReviewMode) {
      setReviewedOperations(prev => [...prev, `${currentQuestion.a}x${currentQuestion.b}`]);
    }

    if (isCorrect) {
      setScore(prev => prev + 1);
      setStatus('correct');
      setFeedback('¡Muy bien! ¡Correcto!');
    } else {
      setStatus('incorrect');
      setFeedback(`Vaya... La respuesta era: ${currentQuestion.correctAnswer}`);
      setMistakes(prev => [...prev, {
        a: currentQuestion.a,
        b: currentQuestion.b,
        answer: String(answerToUse),
        correctAnswer: currentQuestion.correctAnswer,
      }]);
    }
  };

  const handleNext = () => {
    loadNextQuestion(questionCount, questions);
  };

  if (!currentQuestion) return null;

  const totalQuestions = questions.length;
  const progress = questionCount / totalQuestions;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-[#f5f8ff]"
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, paddingTop: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full self-center" style={{ maxWidth: 880 }}>
          <View className="mb-5">
            <View className="mb-3 flex-row items-center justify-between">
              <View>
                <Text className="mb-1 text-sm font-bold text-[#7046d8]">
                  {isReviewMode ? '🧠 ¡Entrenamiento especial!' : '⚡ ¡Misión en marcha!'}
                </Text>
                <Text className="text-base font-extrabold text-[#172554]">
                  Pregunta {questionCount} de {totalQuestions}
                </Text>
              </View>
              <View className="rounded-full bg-[#fff1c2] px-4 py-2">
                <Text className="text-sm font-extrabold text-[#815c00]">
                  ⭐ {score} {score === 1 ? 'acierto' : 'aciertos'}
                </Text>
              </View>
            </View>
            <View className="h-3 overflow-hidden rounded-full bg-[#e4eaf5]">
              <View className="h-full rounded-full bg-[#52c79a]" style={{ width: `${progress * 100}%` }} />
            </View>
          </View>

          <View className={`rounded-3xl border border-[#e7ecf6] bg-white shadow-sm ${isWide ? 'p-8' : 'p-5'}`}>
            <View className="flex-row items-center justify-between">
              <Text className="text-xs font-extrabold tracking-widest text-[#73809a]">RESUELVE EL RETO</Text>
              <Text className="text-xl">✖️</Text>
            </View>
            <Text className={`text-center font-black text-[#172554] ${isWide ? 'my-5 text-[56px]' : 'my-4 text-[42px]'}`}>
              {currentQuestion.prompt}
            </Text>

            <View className="mb-5 h-px bg-[#edf0f7]" />

            {mode === 'typed' ? (
              <View className="mb-5">
                <Text className="mb-3 text-center text-sm font-semibold text-[#73809a]">
                  Escribe el resultado aquí
                </Text>
                <TextInput
                  className={`min-h-[64px] rounded-2xl border-2 p-4 text-center text-3xl font-bold text-[#172554] ${
                    status === 'correct'
                      ? 'border-[#35b989] bg-[#effbf6]'
                      : status === 'incorrect'
                        ? 'border-[#ee7480] bg-[#fff2f3]'
                        : 'border-[#dce4f2] bg-[#f8faff]'
                  }`}
                  value={userAnswer}
                  onChangeText={setUserAnswer}
                  placeholder="Tu respuesta"
                  keyboardType="number-pad"
                  autoFocus={true}
                  editable={status === 'answering'}
                  onSubmitEditing={() => submitAnswer()}
                />
              </View>
            ) : (
              <View className="mb-5 flex-row flex-wrap justify-between gap-3">
                {options.map((opt, index) => {
                  let buttonStateClass = 'border-[#e7ecf6] bg-[#fbfcff]';
                  let textColorClass = 'text-[#25365d]';

                  if (status !== 'answering') {
                    const isSelected = opt.toString() === userAnswer || opt === (typeof userAnswer === 'number' ? userAnswer : parseInt(userAnswer, 10));
                    const isActuallyCorrect = opt === currentQuestion.correctAnswer;

                    if (isActuallyCorrect) {
                      buttonStateClass = 'border-[#35b989] bg-[#35b989]';
                      textColorClass = 'text-white';
                    } else if (isSelected) {
                      buttonStateClass = 'border-[#ee7480] bg-[#ee7480]';
                      textColorClass = 'text-white';
                    }
                  }

                  return (
                    <TouchableOpacity
                      key={index}
                      accessibilityRole="button"
                      className={`min-h-[88px] w-[48%] flex-row items-center justify-center rounded-2xl border-2 p-4 ${buttonStateClass}`}
                      onPress={() => {
                        setUserAnswer(opt.toString());
                        submitAnswer(opt);
                      }}
                      disabled={status !== 'answering'}
                      activeOpacity={0.78}
                    >
                      <Text className={`text-2xl font-black ${textColorClass}`}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {status !== 'answering' && (
              <View className={`mb-5 flex-row items-center justify-center rounded-2xl p-4 ${
                status === 'correct' ? 'bg-[#eaf9f2]' : 'bg-[#fff1e8]'
              }`}>
                <Text className="mr-2 text-2xl">{status === 'correct' ? '🎉' : '💪'}</Text>
                <Text className="text-center text-base font-extrabold text-[#25365d]">{feedback}</Text>
              </View>
            )}

            <View className="mt-1">
              {status === 'answering' ? (
                mode === 'typed' && (
                  <TouchableOpacity
                    className={`min-h-[58px] flex-row items-center justify-center rounded-2xl p-4 shadow-sm ${
                      !userAnswer.trim() ? 'bg-[#aeb8cc] opacity-60' : 'bg-[#168f68]'
                    }`}
                    onPress={() => submitAnswer()}
                    disabled={!userAnswer.trim()}
                    activeOpacity={0.82}
                  >
                    <Text className="text-base font-black text-white">Comprobar respuesta</Text>
                  </TouchableOpacity>
                )
              ) : (
                <TouchableOpacity
                  className="min-h-[58px] flex-row items-center justify-center rounded-2xl bg-[#7154d9] p-4 shadow-sm"
                  onPress={handleNext}
                  activeOpacity={0.82}
                >
                  <Text className="text-base font-black text-white">
                    {questionCount >= totalQuestions ? 'Ver mis resultados' : 'Siguiente reto'}
                  </Text>
                  <Text className="ml-3 text-xl font-bold text-white">→</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
