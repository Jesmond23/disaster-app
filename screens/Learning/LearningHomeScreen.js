import React, { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import firebaseSafe from "../../firebaseSafe";
import { auth } from "../../firebase";

const total_lessons = 6;

export default function LearningHomeScreen({ navigation }) {

  const [quizTopicsDone, setQuizTopicsDone] = useState(0);
  const [scenarioLessonsDone, setScenarioLessonsDone] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const user = auth.currentUser;
      if (!user) return;

      let cancelled = false;

      async function loadProgress() {
        try {
          // quiz progress
          const quizDocs = await firebaseSafe.getCollection(
            `users/${user.uid}/quizProgress`
          );
          if (!cancelled) {
            setQuizTopicsDone(quizDocs.length || 0);
          }

          // scenario progress
          const scenarioDocs = await firebaseSafe.getCollection(
            `users/${user.uid}/scenarioProgress`
          );
          const completedScenarios = scenarioDocs.filter(
            (doc) => doc.completed
          ).length;
          if (!cancelled) {
            setScenarioLessonsDone(completedScenarios || 0);
          }
        } catch (e) {
          console.warn("Failed to load learning progress", e);
        }
      }

      loadProgress();

      return () => {
        cancelled = true;
      };
    }, [])
  );


  return (
    <View style={styles.container}>
      <Text style={styles.header}>Learning</Text>
      <Text style={styles.subheader}>
        Choose how you want to practise today.
      </Text>

      <View style={styles.cardList}>
     

  {/* Microlearning */}
  <TouchableOpacity
    style={styles.card}
    onPress={() => navigation.navigate("MicroLearning")}
  >
    <View style={styles.iconWrap}>
      <MaterialCommunityIcons
        name="book-open-page-variant"
        size={26}
        color="#cc4b00"
      />
    </View>
    <View style={styles.cardTextWrap}>
      <Text style={styles.cardTitle}>Micro learning</Text>
      <Text style={styles.cardSubtitle}>
        Short tips with visuals for each hazard.
      </Text>
      <Text style={styles.metaText}>
        {quizTopicsDone} of {total_lessons} topics quizzed
      </Text>
    </View>
  </TouchableOpacity>

  {/* Quiz -> mixed mode */}
  <TouchableOpacity
    style={styles.card}
    onPress={() => navigation.navigate("Quiz", { hazard: null })}
  >
    <View style={styles.iconWrap}>
      <MaterialIcons name="quiz" size={26} color="#0066cc" />
    </View>
    <View style={styles.cardTextWrap}>
      <Text style={styles.cardTitle}>Quick quiz</Text>
      <Text style={styles.cardSubtitle}>
        Mixed questions across all topics.
      </Text>
    </View>
  </TouchableOpacity>

  {/* Scenario based */}
  <TouchableOpacity
    style={styles.card}
    onPress={() => navigation.navigate("ScenarioSelection")}
  >
    <View style={styles.iconWrap}>
      <MaterialCommunityIcons
        name="animation-play"
        size={26}
        color="#0c7a4b"
      />
    </View>
    <View style={styles.cardTextWrap}>
      <Text style={styles.cardTitle}>Scenario based</Text>
      <Text style={styles.cardSubtitle}>
        Step by step situations to test decisions.
      </Text>
      <Text style={styles.metaText}>{scenarioLessonsDone} scenarios completed</Text>
    </View>
  </TouchableOpacity>
</View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 24,
    backgroundColor: "#f8f3ef"
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  subheader: {
    fontSize: 14,
    color: "#555",
    marginBottom: 16,
  },
  cardList: {
    marginTop: 8,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    backgroundColor: "white",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4ff",
    marginRight: 12,
  },
  cardTextWrap: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  metaText: {
  marginTop: 4,
  fontSize: 12,
  color: "#888",
},

});
