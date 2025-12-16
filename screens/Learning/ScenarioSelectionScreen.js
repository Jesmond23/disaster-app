// screens/Learning/ScenarioSelectionScreen.js

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet, ImageBackground
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import firebaseSafe from '../../firebaseSafe';
import { auth } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';

const scenarioData = require('../../data/learning/scenario.json');


const scenarioBg = require('../../assets/scenario/scenario.png'); 

export default function ScenarioSelectionScreen({ navigation }) {
  const [user, setUser] = useState(auth.currentUser);
  const [progressMap, setProgressMap] = useState({});

  // Keep user state up to date
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsub;
  }, []);

  // Reload progress whenever the screen is focused
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function loadProgress() {
        if (!user) return;
        try {
          const progressList = await firebaseSafe.getCollection(
            `users/${user.uid}/scenarioProgress`
          );
          const map = {};
          progressList.forEach((item) => {
            const scenarioId = item.id;
            const scenarioEntry = scenarioData.find(
              (s) => s.id.toString() === scenarioId.toString()
            );
            if (item.completed) {
              map[scenarioId] = 1;
            } else if (
              typeof item.lastStep === 'number' &&
              scenarioEntry &&
              scenarioEntry.steps &&
              scenarioEntry.steps.length > 0
            ) {
              const ratio =
                (item.lastStep + 1) / scenarioEntry.steps.length;
              map[scenarioId] = Math.min(Math.max(ratio, 0), 1);
            }
          });
          if (!cancelled) setProgressMap(map);
        } catch (e) {
          console.warn('Failed to load scenario progress', e);
        }
      }

      loadProgress();
      return () => {
        cancelled = true;
      };
    }, [user])
  );

  const renderItem = ({ item }) => {
    const progress = progressMap[item.id] || 0;
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate('ScenarioPlay', { scenario: item })
        }
      >
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtext}>{item.steps.length} steps</Text>
        {/* Horizontal progress bar */}
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBar,
              { width: `${Math.round(progress * 100)}%` },
            ]}
          />
        </View>
      </TouchableOpacity>
    );
  };

 return (
  <ImageBackground
    source={scenarioBg}
    resizeMode="cover"
    style={styles.bg}
    imageStyle={{ opacity: 0.9 }}
  >

    {/* White overlay to increase readability */}
    <View style={styles.overlay} />

    <View style={styles.container}>
      <Text style={styles.header}>Select a scenario</Text>

      <FlatList
        data={scenarioData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
      />
    </View>

  </ImageBackground>
);
}

const styles = StyleSheet.create({
  container: 
  { padding: 16, 
    flex: 1 },

  header: 
  { fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 16 },

  card: {
  padding: 14,
  backgroundColor: 'rgba(255,255,255,0.40)',
  borderRadius: 10,
  marginBottom: 12,
},

  title: 
  { fontSize: 18, 
    fontWeight: '600' },

  subtext: 
  { marginTop: 4, 
    color: '#666' },


  // Horizontal progress bar container
  progressContainer: {
    marginTop: 8,
    height: 6,
    width: '100%',       
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },


  // Red bar indicates current progress
  progressBar: {
    height: '100%',
    backgroundColor: '#e63946',
    borderRadius: 3,
  },

  bg: {
  flex: 1,
  width: '100%',
  height: '100%',
},

overlay: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(255,255,255,0.7)',  
},

});
