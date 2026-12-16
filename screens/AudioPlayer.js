import Text from '../components/AppText';

import React, {
  useState,
  useEffect,
  useRef,
} from 'react';

import {
  View,
  Image,
  Modal,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';

import { fonts } from '../theme/colors';
import { getTourStops } from '../data/audioTours';

export default function AudioPlayer({
  tour,
  initialLanguage = 'ru-RU',
  onClose,
}) {
  const [language, setLanguage] =
    useState(initialLanguage);

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showStops, setShowStops] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState('');

  const session = useRef(0);

  const stops = getTourStops(tour, language);
  const place = stops[index];

  useEffect(() => {
    return () => {
      session.current += 1;
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      } else {
        Speech.stop().catch(console.error);
      }
    };
  }, []);

  async function stop() {
    session.current += 1;

    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      } else {
        await Speech.stop();
      }
    } catch (e) {
      console.error('AUDIO STOP ERROR:', e);
    }

    setPlaying(false);
  }

  function play(
    targetIndex = index,
    targetLanguage = language
  ) {
    const token = ++session.current;
    const availableStops = getTourStops(tour, targetLanguage);
    const target = availableStops[targetIndex];
    const text = targetLanguage === 'en-US'
      ? target?.descriptionEn
      : target?.description;

    if (!target || !text || !text.trim()) {
      setPlaying(false);
      setError('Для этой остановки пока нет текста аудиоэкскурсии.');
      return;
    }

    setIndex(targetIndex);
    setFinished(false);
    setError('');
    setPlaying(true);

    const onFinished = () => {
      if (token !== session.current) return;
      if (targetIndex + 1 < availableStops.length) {
        play(targetIndex + 1, targetLanguage);
      } else {
        setPlaying(false);
        setFinished(true);
      }
    };

    try {
      // В браузере запуск речи должен происходить непосредственно
      // внутри нажатия пользователя: await перед speak теряет user activation.
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = targetLanguage;
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.onend = onFinished;
        utterance.onerror = (event) => {
          if (token !== session.current) return;
          setPlaying(false);
          setError(event.error === 'canceled' || event.error === 'interrupted'
            ? 'Воспроизведение остановлено.'
            : 'Браузер не смог воспроизвести речь. Проверьте звук и поддержку синтеза речи.');
        };
        window.speechSynthesis.speak(utterance);
        return;
      }

      Speech.stop().then(() => {
        if (token !== session.current) return;
        Speech.speak(text, {
          language: targetLanguage,
          rate: 0.9,
          pitch: 1,
          onDone: onFinished,
          onStopped: () => {
            if (token === session.current) setPlaying(false);
          },
          onError: (reason) => {
            if (token === session.current) {
              setPlaying(false);
              setError(`Не удалось воспроизвести аудио: ${reason || 'проверьте голосовые службы устройства'}`);
            }
          },
        });
      }).catch((e) => {
        if (token === session.current) {
          setPlaying(false);
          setError('Не удалось запустить аудиогид. Проверьте настройки звука.');
        }
        console.error('AUDIO PLAY ERROR:', e);
      });
    } catch (e) {
      if (token === session.current) {
        setPlaying(false);
        setError('Ошибка воспроизведения. Проверьте поддержку голосового движка.');
      }
      console.error('AUDIO PLAY ERROR:', e);
    }
  }

  async function changeStop(value) {
    if (value < 0 || value >= stops.length) {
      return;
    }

    const wasPlaying = playing;

    await stop();

    setIndex(value);
    setFinished(false);
    setShowStops(false);
    setError('');

    if (wasPlaying) {
      play(value);
    }
  }

  async function changeLanguage(value) {
    await stop();

    setLanguage(value);
    setIndex(0);
    setFinished(false);
    setError('');
  }

  async function close() {
    await stop();
    onClose();
  }

  function togglePlay() {
    if (playing) {
      stop();
    } else {
      play(finished ? 0 : index);
    }
  }

  const progress = stops.length
    ? (finished ? stops.length : index + 1)
      / stops.length
    : 0;

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={close}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >

          <View style={styles.header}>
            <TouchableOpacity onPress={close}>
              <Ionicons
                name="chevron-down-outline"
                size={30}
                color="#13292F"
              />
            </TouchableOpacity>

            <Text style={styles.headerText}>
              АУДИОГИД
            </Text>

            <Ionicons
              name="headset-outline"
              size={25}
              color="#637371"
            />
          </View>

          {place?.image || tour.image ? (
            <Image
              source={place?.image || tour.image}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons
                name="headset-outline"
                size={70}
                color="#637371"
              />
            </View>
          )}

          <Text style={styles.eyebrow}>
            {stops.length
              ? `ОСТАНОВКА ${index + 1} ИЗ ${stops.length}`
              : 'НЕТ ДОСТУПНЫХ ОСТАНОВОК'}
          </Text>

          <Text style={styles.title}>
            {place?.name || tour.title}
          </Text>

          <Text style={styles.subtitle}>
            {language === 'en-US'
              ? tour.titleEn || tour.title
              : tour.title}
          </Text>

          <View style={styles.languages}>
            {[
              ['ru-RU', 'Русский'],
              ['en-US', 'English'],
            ].map(([value, label]) => (
              <TouchableOpacity
                key={value}
                style={[
                  styles.language,
                  language === value &&
                    styles.activeLanguage,
                ]}
                onPress={() =>
                  changeLanguage(value)
                }
              >
                <Text
                  style={[
                    styles.languageText,
                    language === value &&
                      styles.activeText,
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {stops.length === 0 && (
            <Text style={styles.notice}>
              Перевод пока недоступен.
              Выберите русский язык.
            </Text>
          )}

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%`,
                },
              ]}
            />
          </View>

          <View style={styles.progressLabels}>
            <Text style={styles.subtitle}>
              {stops.length ? index + 1 : 0}
            </Text>

            <Text style={styles.subtitle}>
              {stops.length} остановок
            </Text>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              disabled={index === 0}
              onPress={() => changeStop(index - 1)}
              style={{
                opacity: index === 0 ? 0.3 : 1,
              }}
            >
              <Ionicons
                name="play-skip-back"
                size={30}
                color="#637371"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.playButton,
                !place && { opacity: 0.4 },
              ]}
              disabled={!place}
              onPress={togglePlay}
            >
              <Ionicons
                name={
                  playing
                    ? 'stop'
                    : finished
                      ? 'refresh'
                      : 'play'
                }
                size={35}
                color="#13292F"
              />
            </TouchableOpacity>

            <TouchableOpacity
              disabled={index + 1 >= stops.length}
              onPress={() => changeStop(index + 1)}
              style={{
                opacity:
                  index + 1 >= stops.length
                    ? 0.3 : 1,
              }}
            >
              <Ionicons
                name="play-skip-forward"
                size={30}
                color="#637371"
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.status}>
            {error ||
              (finished
                ? 'Экскурсия завершена'
                : playing
                  ? 'Воспроизводится аудиогид'
                  : 'Готово к воспроизведению')}
          </Text>

          <TouchableOpacity
            style={styles.listButton}
            onPress={() => setShowStops(!showStops)}
          >
            <Ionicons
              name="list-outline"
              size={23}
              color="#13292F"
            />

            <Text style={styles.listButtonText}>
              Все остановки
            </Text>

            <Ionicons
              name={
                showStops
                  ? 'chevron-up'
                  : 'chevron-down'
              }
              size={20}
              color="#13292F"
            />
          </TouchableOpacity>

          {showStops && stops.map((item, i) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.stop,
                i === index && styles.activeStop,
              ]}
              onPress={() => changeStop(i)}
            >
              <Text style={styles.stopNumber}>
                {i + 1}
              </Text>

              <Text style={styles.stopTitle}>
                {item.name}
              </Text>

              <Ionicons
                name={
                  i === index
                    ? 'volume-high-outline'
                    : 'play-outline'
                }
                size={20}
                color="#637371"
              />
            </TouchableOpacity>
          ))}

          {place && (
            <View style={styles.transcript}>
              <Text style={styles.transcriptTitle}>
                Текст экскурсии
              </Text>

              <Text style={styles.transcriptText}>
                {language === 'en-US'
                  ? place.descriptionEn
                  : place.description}
              </Text>
            </View>
          )}

        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F6F0',
  },

  content: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    padding: 22,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
  },

  headerText: {
    color: '#13292F',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },

image: {
  width: '100%',
  height: 210,
  borderRadius: 18,
  backgroundColor: '#E8E5D9',
},

placeholder: {
  width: '100%',
  aspectRatio: 16 / 9,
  borderRadius: 18,
  overflow: 'hidden',
  backgroundColor: '#DCE7DF',
  alignItems: 'center',
  justifyContent: 'center',
},

  eyebrow: {
    color: '#13292F',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.7,
    marginTop: 24,
  },

  title: {
    fontFamily: fonts.heading,
    fontSize: 33,
    color: '#13292F',
    fontFamily: 'Georgia',
    marginTop: 9,
  },

  subtitle: {
    color: '#13292F',
    fontSize: 13,
    marginTop: 6,
  },

  languages: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 20,
  },

  language: {
    flex: 1,
    backgroundColor: '#DCE7DF',
    borderRadius: 30,
    padding: 12,
    alignItems: 'center',
  },

  activeLanguage: {
    backgroundColor: '#DCE7DF',
  },

  languageText: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontWeight: '600',
  },

  activeText: {
    color: '#13292F',
  },

  notice: {
    color: '#13292F',
    fontSize: 14,
    marginBottom: 15,
  },

  progressTrack: {
    height: 5,
    borderRadius: 10,
    backgroundColor: '#DCE7DF',
    overflow: 'hidden',
  },

  progressFill: {
    height: 5,
    borderRadius: 10,
    backgroundColor: '#DCE7DF',
  },

  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 38,
    marginVertical: 25,
  },

  playButton: {
    width: 82,
    height: 82,
    borderRadius: 50,
    backgroundColor: '#DCE7DF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  status: {
    textAlign: 'center',
    color: '#13292F',
    fontSize: 13,
    marginBottom: 20,
  },

  listButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCE7DF',
    borderRadius: 13,
    padding: 16,
    gap: 10,
  },

  listButtonText: {
    flex: 1,
    color: '#13292F',
    fontFamily: 'Georgia',
    fontWeight: '600',
  },

  stop: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#13292F',
  },

  activeStop: {
    backgroundColor: '#DCE7DF',
    borderRadius: 10,
  },

  stopNumber: {
    color: '#13292F',
    fontSize: 14,
  },

  stopTitle: {
    flex: 1,
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 14,
  },

  transcript: {
    marginTop: 22,
    padding: 17,
    backgroundColor: '#DCE7DF',
    borderRadius: 14,
  },

  transcriptTitle: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 10,
  },

  transcriptText: {
    color: '#13292F',
    fontSize: 15,
    lineHeight: 24,
  },
});
