import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
const quizData = require("../../data/learning/quiz.json");

import firebaseSafe from "../../firebaseSafe";
import { auth } from "../../firebase";

export default function QuizScreen({ route, navigation }) {
  const hazard = route?.params?.hazard || null;
  const lessonId = route?.params?.lessonId ?? null;

  const questions = hazard
    ? quizData.filter((q) => q.hazard === hazard)
    : quizData;

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [showExplanation, setShowExplanation] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  // write helper **inside** component so it can see hazard, lessonId, questions
  async function saveQuizProgress(finalCorrect) {
    const user = auth.currentUser;
    if (!user || !hazard) return;

    const path = `users/${user.uid}/quizProgress/${hazard}`;

    try {
      // if your helper uses a different method name, change this line:
      await firebaseSafe.setDocument
        ? firebaseSafe.setDocument(path, {
            hazard,
            lessonId,
            correct: finalCorrect,
            total: questions.length,
            completedAt: Date.now(),
          })
        : firebaseSafe.set(path, {
            hazard,
            lessonId,
            correct: finalCorrect,
            total: questions.length,
            completedAt: Date.now(),
          });
    } catch (e) {
      console.warn("Failed to save quiz progress", e);
    }
  }

  // Edge case: no questions
  if (!questions || questions.length === 0) {
    return (
      <View style={styles.container}>
        <Text>No quiz questions available.</Text>
      </View>
    );
  }

  const current = questions[index];
  const isLast = index === questions.length - 1;

  const submitAnswer = () => {
    if (selected == null) return;
    if (showExplanation) return; // prevent double submit

    const isCorrect = selected === current.answerIndex;

    if (isCorrect) {
      setFeedback("Correct");
      setCorrectCount((c) => c + 1);
    } else {
      setFeedback("Incorrect");
    }
    setShowExplanation(true);
  };

  const next = async () => {
    if (isLast) {
      // by the time user taps "Finish quiz", correctCount already includes last answer
      await saveQuizProgress(correctCount);
      setCompleted(true);
      return;
    }
    setIndex((prev) => prev + 1);
    setSelected(null);
    setFeedback("");
    setShowExplanation(false);
  };

  if (completed) {
    return (
      <View style={styles.container}>
        <Text style={styles.question}>Quiz completed</Text>
        <Text style={{ marginBottom: 12 }}>
          You answered {correctCount} of {questions.length} correctly.
        </Text>

        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.btnText}>Back to lesson</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.progressText}>
        Question {index + 1} of {questions.length}
      </Text>

      <Text style={styles.question}>{current.question}</Text>

      {current.options.map((opt, idx) => {
        let optionStyle = [styles.option];

        if (showExplanation) {
          if (idx === current.answerIndex) {
            optionStyle.push(styles.correctOption);
          } else if (idx === selected && selected !== current.answerIndex) {
            optionStyle.push(styles.incorrectOption);
          }
        } else if (selected === idx) {
          optionStyle.push(styles.selectedOption);
        }

        return (
          <TouchableOpacity
            key={idx}
            style={optionStyle}
            onPress={() => !showExplanation && setSelected(idx)}
          >
            <Text>{opt}</Text>
          </TouchableOpacity>
        );
      })}

      {!showExplanation && (
        <TouchableOpacity style={styles.btn} onPress={submitAnswer}>
          <Text style={styles.btnText}>Submit</Text>
        </TouchableOpacity>
      )}

      {showExplanation && (
        <View style={{ marginTop: 10 }}>
          <Text style={styles.feedbackText}>{feedback}</Text>

          {current.explanation && (
            <Text style={styles.explanationText}>{current.explanation}</Text>
          )}

          <TouchableOpacity
            style={[styles.btn, { marginTop: 10 }]}
            onPress={next}
          >
            <Text style={styles.btnText}>
              {isLast ? "Finish quiz" : "Next question"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1 },
  progressText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  question: { fontSize: 20, fontWeight: "bold", marginBottom: 14 },
  option: {
    padding: 12,
    backgroundColor: "#f3f3f3",
    borderRadius: 8,
    marginBottom: 8,
  },
  selectedOption: {
    backgroundColor: "#ddd",
  },
  correctOption: {
    backgroundColor: "#c8f7c5",
  },
  incorrectOption: {
    backgroundColor: "#f8c4c4",
  },
  btn: {
    marginTop: 10,
    backgroundColor: "#222",
    padding: 14,
    borderRadius: 8,
  },
  btnText: {
    color: "white",
    textAlign: "center",
    fontWeight: "600",
  },
  feedbackText: {
    fontSize: 18,
    fontWeight: "600",
  },
  explanationText: {
    marginTop: 6,
    fontSize: 14,
    color: "#444",
  },
});
