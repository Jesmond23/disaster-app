
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
} from "react-native";

const bgMap = {
  Earthquake: require("../../assets/microlearning/earthquake1.png"),
  Flood: require("../../assets/microlearning/flood1.png"),
  Wildfire: require("../../assets/microlearning/wildfire1.png"),
  Storm: require("../../assets/microlearning/storm1.png"),
  Volcano: require("../../assets/microlearning/volcano1.png"),
  General: require("../../assets/microlearning/general.png"),
  default: require("../../assets/microlearning/notebook.png"),
};

export default function MicroLearningDetailScreen({ route, navigation }) {
  const { lesson } = route.params;

  const bgSource = bgMap[lesson?.category] || bgMap.default;

  return (
    <ImageBackground
      source={bgSource}
      resizeMode="cover"
      style={styles.bg}
      imageStyle={{ opacity: 0.9 }}
    >
      <View style={styles.overlay} />

      <View style={styles.container}>
        {/* Lesson Title */}
        <Text style={styles.title}>{lesson?.title}</Text>

        {/* Lesson Content */}
        {lesson?.content?.map((line, idx) => (
          <Text key={idx} style={styles.bullet}>
            • {line}
          </Text>
        ))}

        {/* Quiz button */}
        <TouchableOpacity
          style={styles.quizBtn}
          onPress={() =>
            navigation.navigate("Quiz", {
              hazard: lesson.category,
              lessonId: lesson.id,
            })
          }
        >
          <Text style={styles.quizBtnText}>Take quick quiz</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.7)",
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  bullet: {
    fontSize: 14,
    marginBottom: 4,
  },
  quizBtn: {
    marginTop: 16,
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "#222",
  },
  quizBtnText: {
    color: "white",
    fontWeight: "600",
  },
});
