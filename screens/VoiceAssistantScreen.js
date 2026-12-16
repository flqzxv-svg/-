import Text from '../components/AppText';

import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import * as Speech from 'expo-speech';


import { colors, fonts } from '../theme/colors';
import { getAssistantAnswer } from '../utils/assistant';

export default function VoiceAssistantScreen({ navigation }) {
  const [language, setLanguage] = useState('ru');
  const [question, setQuestion] = useState('');
  const [listening, setListening] = useState(false);
  const [sound, setSound] = useState(true);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');

  const scrollRef = useRef(null);

  const en = language === 'en';

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  function startListening() {
    setError(
      en
        ? 'Voice input requires a development build. You can type your question below; spoken answers remain available.'
        : 'Распознавание речи микрофоном требует отдельной сборки приложения. Пока введите вопрос в поле ниже — голосовые ответы работают.'
    );
    setListening(false);
  }

  function speak(text) {
    if (!sound) return;

    Speech.stop();

    Speech.speak(text, {
      language: en ? 'en-US' : 'ru-RU',
      rate: 0.9,
      pitch: 1,
    });
  }

  function sendQuestion(value = question) {
    const text = value.trim();

    if (!text) return;

    const answer = getAssistantAnswer(text, language);

    setMessages(previous => [
      ...previous,
      {
        role: 'user',
        text,
      },
      {
        role: 'assistant',
        ...answer,
      },
    ]);

    setQuestion('');
    setError('');

    speak(answer.text);
  }

  function openSection(message) {
    Speech.stop();
    navigation.navigate(
      message.route,
      message.params
    );
  }

  const suggestions = en
    ? [
        'Find museums',
        'Find hotels',
        'Open the map',
        'Tell me about Ysyakh',
      ]
    : [
        'Найди музеи',
        'Найди гостиницы',
        'Открой карту',
        'Расскажи про Ысыах',
      ];

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.header}>

        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back-outline"
            size={26}
            color={colors.text}
          />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.title}>
            Аартык
          </Text>

          <Text style={styles.subtitle}>
            {en
              ? 'Voice assistant'
              : 'Голосовой помощник'}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => {
            if (sound) Speech.stop();
            setSound(!sound);
          }}
        >
          <Ionicons
            name={sound
              ? 'volume-high-outline'
              : 'volume-mute-outline'}
            size={26}
            color={colors.accent}
          />
        </TouchableOpacity>

      </View>

      <View style={styles.languages}>
        {['ru', 'en'].map(item => (
          <TouchableOpacity
            key={item}
            disabled={listening}
            onPress={() => {
              Speech.stop();
              setLanguage(item);
            }}
            style={[
              styles.language,
              language === item &&
                styles.activeLanguage,
            ]}
          >
            <Text style={{
              color: language === item
                ? colors.white
                : colors.text,
              fontWeight: '600',
            }}>
              {item.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() =>
          scrollRef.current?.scrollToEnd({
            animated: true,
          })
        }
      >

        {messages.length === 0 && (
          <>
            <View style={styles.welcome}>

              <View style={styles.outerCircle}>
                <View style={styles.middleCircle}>
                  <View style={styles.innerCircle}>
                    <Ionicons
                      name="pulse-outline"
                      size={65}
                      color="#FFFFFF"
                    />
                  </View>
                </View>
              </View>

              <Text style={styles.heading}>
                {en
                  ? 'How can I help?'
                  : 'Чем могу помочь?'}
              </Text>

              <Text style={styles.subtitle}>
                {en
                  ? 'Ask me about Yakutia'
                  : 'Спросите меня о Якутии'}
              </Text>

            </View>

            {suggestions.map(item => (
              <TouchableOpacity
                key={item}
                style={styles.suggestion}
                onPress={() => sendQuestion(item)}
              >
                <Text style={styles.messageText}>
                  {item}
                </Text>

                <Ionicons
                  name="arrow-forward-outline"
                  size={18}
                  color={colors.accent}
                />
              </TouchableOpacity>
            ))}
          </>
        )}

        {messages.map((message, index) => (
          <View
            key={index}
            style={[
              styles.message,
              message.role === 'user'
                ? styles.userMessage
                : styles.assistantMessage,
            ]}
          >

            {message.role === 'assistant' && (
              <Text style={styles.eyebrow}>
                ААРТЫК
              </Text>
            )}

            <Text style={styles.messageText}>
              {message.text}
            </Text>

            {!!message.route && (
              <TouchableOpacity
                style={styles.openButton}
                onPress={() => openSection(message)}
              >
                <Text style={styles.openText}>
                  {en
                    ? 'Open section'
                    : 'Открыть раздел'}
                </Text>

                <Ionicons
                  name="arrow-forward-outline"
                  size={18}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            )}

          </View>
        ))}

      </ScrollView>

      {!!error && (
        <Text style={styles.error}>
          {error}
        </Text>
      )}

      <View style={styles.voiceArea}>

        <TouchableOpacity
          style={[
            styles.mic,
            listening && styles.listening,
          ]}
          onPress={startListening}
        >
          <Ionicons
            name={listening ? 'stop' : 'mic'}
            size={34}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <Text style={styles.subtitle}>
          {listening
            ? en ? 'Listening...' : 'Слушаю...'
            : en ? 'Voice input unavailable in Expo Go' : 'Голосовой ввод недоступен в Expo Go'}
        </Text>

      </View>

      <View style={styles.inputRow}>

        <TextInput
          style={styles.input}
          value={question}
          onChangeText={setQuestion}
          placeholder={
            en
              ? 'Enter a question...'
              : 'Введите вопрос...'
          }
          placeholderTextColor={colors.secondary}
          onSubmitEditing={() => sendQuestion()}
          editable={!listening}
        />

        <TouchableOpacity
          disabled={!question.trim() || listening}
          onPress={() => sendQuestion()}
        >
          <Ionicons
            name="send"
            size={25}
            color={colors.accent}
          />
        </TouchableOpacity>

      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    gap: 12,
  },

  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },

  title: {
    fontFamily: fonts.heading,
    fontSize: 26,
    color: colors.text,
  },

  subtitle: {
    fontSize: 13,
    color: colors.secondary,
    textAlign: 'center',
  },

  languages: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 10,
  },

  language: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 30,
    backgroundColor: colors.chip,
  },

  activeLanguage: {
    backgroundColor: colors.accent,
  },

  content: {
    padding: 18,
    gap: 14,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },

  welcome: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 20,
  },

  outerCircle: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: '#DCE7DF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  middleCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: '#DCE7DF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  innerCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#DCE7DF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heading: {
    fontFamily: fonts.heading,
    fontSize: 29,
    color: colors.text,
    textAlign: 'center',
  },

  suggestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: colors.white,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
  },

  message: {
    maxWidth: '90%',
    padding: 15,
    borderRadius: 17,
    gap: 9,
  },

  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },

  assistantMessage: {
    alignSelf: 'flex-start',
    backgroundColor: colors.green,
  },

  messageText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 23,
  },

  eyebrow: {
    color: '#DCE7DF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },

  openButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#DCE7DF',
    padding: 12,
    borderRadius: 10,
  },

  openText: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 14,
    fontWeight: '600',
  },

  voiceArea: {
    alignItems: 'center',
    gap: 8,
    padding: 12,
  },

  mic: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  listening: {
    backgroundColor: '#DCE7DF',
    borderWidth: 5,
    borderColor: '#DCE7DF',
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    margin: 15,
    padding: 15,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },

  error: {
    color: colors.accent,
    textAlign: 'center',
    paddingHorizontal: 20,
    fontSize: 13,
  },
});
