import Text from '../components/AppText';

import React from 'react';
import { ScrollView, NativeText, StyleSheet } from 'react-native';

export default function HistoryScreen() {
  return (
    <ScrollView style={styles.container}>

      <Text style={styles.title}>История Якутии</Text>
      <Text style={styles.text}>
        Республика Саха (Якутия) — крупнейший регион России,
        обладающий богатой историей и культурным наследием.
      </Text>

      <Text style={styles.title}>Ысыах</Text>
      <Text style={styles.text}>
        Традиционный летний праздник народа саха,
        символизирующий обновление природы и единство народа.
      </Text>

      <Text style={styles.title}>Олонхо</Text>
      <Text style={styles.text}>
        Якутский героический эпос, отражающий мировоззрение,
        традиции и духовную культуру народа саха.
      </Text>

      <Text style={styles.title}>Национальная культура</Text>
      <Text style={styles.text}>
        Традиционные ремёсла, музыка, национальная одежда,
        украшения и обычаи народов Якутии.
      </Text>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F7F6F0',
  },
  title: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 15,
  },
  text: {
    color: '#13292F',
    fontSize: 17,
    lineHeight: 26,
  },
});
