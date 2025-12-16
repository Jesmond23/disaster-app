
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from "react-native";

import firebaseSafe from "../../firebaseSafe";
import { auth } from "../../firebase";
import { onAuthStateChanged } from "firebase/auth";

export default function ScenarioPlay({ route, navigation }) {
  const { scenario } = route.params;
  const totalSteps = scenario.steps.length;

  const [user, setUser] = useState(auth.currentUser);
  const [stepIndex, setStepIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const step = scenario.steps[stepIndex];

  // Sync user
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsub;
  }, []);

  // Load saved partial progress
  useEffect(() => {
    let mounted = true;

    const loadProgress = async () => {
      if (!user) return;

      try {
        const saved = await firebaseSafe.get(
          `users/${user.uid}/scenarioProgress/${scenario.id}`
        );

        if (saved && !saved.completed) {
          if (mounted && typeof saved.lastStep === "number") {
            setStepIndex(saved.lastStep);
          }
          if (mounted && typeof saved.currentScore === "number") {
            setScore(saved.currentScore);
          }
        }
      } catch (err) {
        console.warn("Could not load scenario progress:", err);
      }
    };

    loadProgress();
    return () => (mounted = false);
  }, [user]);

  // Animate step transitions
  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [stepIndex]);

  // Loading screen if user not ready
  if (!user) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="large" color="#e63946" />
        <Text style={{ marginTop: 10 }}>Initializing user…</Text>
      </View>
    );
  }

  // Submit answer
  const handleSubmit = () => {
    if (selected === null || hasSubmitted) return;

    const isCorrect = selected === step.correctIndex;

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setFeedback("Correct.");
    } else {
      setFeedback("Not the safest choice.");
    }

    setHasSubmitted(true);
  };

  const getBadge = (hazard, percent) => {
    if (!hazard) return null;

    if (percent === 100) return `${hazard}_Gold`;
    if (percent >= 70) return `${hazard}_Silver`;
    return `${hazard}_Bronze`;
  };

  // Move to next question or finish
  const handleNext = async () => {
    if (!hasSubmitted) return;

    const isLast = stepIndex === totalSteps - 1;
    const finalScore = score;

    if (isLast) {
      const percent = Math.round((finalScore / totalSteps) * 100);
      const badge = getBadge(scenario.hazard, percent);

      try {
        await saveScenarioResult(
          user,
          scenario.id,
          finalScore,
          totalSteps,
          badge,
          scenario.hazard
        );
      } catch (err) {
        console.warn("Error saving final scenario result:", err);
      }

      navigation.replace("ScenarioCompleted", {
        scenarioTitle: scenario.title,
        score: finalScore,
        totalSteps,
        percent,
        badge,
        hazard: scenario.hazard
      });
      return;
    }

    // Save partial progress
    const nextStep = stepIndex + 1;
    try {
      await firebaseSafe.set(
        `users/${user.uid}/scenarioProgress/${scenario.id}`,
        {
          completed: false,
          lastStep: nextStep,
          currentScore: score,
          updatedAt: Date.now(),
        }
      );
    } catch (err) {
      console.warn("Error saving partial progress:", err);
    }

    // move on
    setStepIndex(nextStep);
    setSelected(null);
    setFeedback("");
    setHasSubmitted(false);
  };

  const progressPercent = ((stepIndex + 1) / totalSteps) * 100;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{scenario.title}</Text>

      <View style={styles.progressOuter}>
        <View style={[styles.progressInner, { width: `${progressPercent}%` }]} />
      </View>

      <Text style={styles.progressText}>
        Step {stepIndex + 1} of {totalSteps}
      </Text>

      <Animated.View style={{ opacity: fadeAnim }}>
        <Text style={styles.prompt}>{step.prompt}</Text>

        {step.options.map((opt, idx) => (
          <TouchableOpacity
            key={idx}
            style={[
              styles.option,
              selected === idx && !hasSubmitted && styles.optionSelected,
            ]}
            onPress={() => !hasSubmitted && setSelected(idx)}
          >
            <Text>{opt}</Text>
          </TouchableOpacity>
        ))}

        {!hasSubmitted && (
          <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
            <Text style={styles.btnText}>Submit</Text>
          </TouchableOpacity>
        )}

        {feedback !== "" && (
          <View style={styles.feedbackBox}>
            <Text style={styles.feedbackText}>{feedback}</Text>

            <TouchableOpacity style={styles.btn} onPress={handleNext}>
              <Text style={styles.btnText}>
                {stepIndex === totalSteps - 1 ? "Finish Scenario" : "Next Step"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

// Save final scenario result
async function saveScenarioResult(user, id, score, totalSteps, badge, hazard) {
  await firebaseSafe.set(`users/${user.uid}/scenarioProgress/${id}`, {
    completed: true,
    score,
    totalSteps,
    badge,
    hazard,
    completedAt: Date.now(),
  });

  // Save earned badge separately
  if (badge) {
    await firebaseSafe.set(`users/${user.uid}/badges/${badge}`, {
      earned: true,
      earnedAt: Date.now(),
      hazard,
    });
  }
}

const styles = StyleSheet.create({
  container: 
  { flex: 1,
    padding: 16 },

  loadingBox:
   { flex: 1,
    justifyContent: "center",
    alignItems: "center" },

  title:
   { fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12 },

  progressOuter: {
    height: 10,
    backgroundColor: "#e0e0e0",
    borderRadius: 6,
    overflow: "hidden",
  },

  progressInner:
   { height: 10, 
    backgroundColor: "#e63946" },

  progressText: 
  { marginVertical: 10,
    color: "#333" },

  prompt: 
  { fontSize: 18, 
    marginBottom: 14 },
    
  option: {
    padding: 12,
    backgroundColor: "#f3f3f3",
    borderRadius: 10,
    marginBottom: 8,
  },

  optionSelected: 
  { backgroundColor: "#d0e6ff" },

  btn: {
    backgroundColor: "#333",
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
  },

  btnText: 
  { color: "white", 
    fontWeight: "600", 
    textAlign: "center" },

  feedbackBox: 
  { marginTop: 12 
  },
  feedbackText: 
  { fontSize: 16, 
    marginBottom: 6 },
});
