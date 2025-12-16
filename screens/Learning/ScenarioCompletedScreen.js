// // screens/Learning/ScenarioCompletedScreen.js
// import React from "react";
// import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

// const microLessons = require("../../data/learning/microlearning.json");

// export default function ScenarioCompletedScreen({ route, navigation }) {
//   console.log("ScenarioCompleted params:", route.params);

//   const {
//     scenarioTitle,
//     score,
//     totalSteps,
//     percent,
//     badge,
//     hazard,   // passed from ScenarioPlay
//   } = route.params || {};

//   // Find the matching microlearning lesson for this hazard, if any
//   const linkedLesson =
//     hazard &&
//     microLessons.find((lesson) => lesson.category === hazard);

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Scenario completed</Text>
//       <Text style={styles.subtitle}>{scenarioTitle}</Text>

//       <Text style={styles.score}>
//         Score: {score} / {totalSteps} ({percent}%)
//       </Text>

//       {badge ? <Text style={styles.badge}>Badge earned: {badge}</Text> : null}

//       {/* Button to jump into microlearning for this hazard */}
//       {linkedLesson && (
//         <TouchableOpacity
//           style={styles.btnPrimary}
//           onPress={() =>
//             navigation.navigate("MicroLearningDetail", {
//               lesson: linkedLesson,
//               fromHome: false,
//             })
//           }
//         >
//           <Text style={styles.btnPrimaryText}>
//             View microlearning on {hazard}
//           </Text>
//         </TouchableOpacity>
//       )}

//       {/* Button to jump into hazard specific quiz */}
//       {hazard && (
//         <TouchableOpacity
//           style={styles.btnSecondary}
//           onPress={() =>
//             navigation.navigate("Quiz", {
//               hazard,
//             })
//           }
//         >
//           <Text style={styles.btnSecondaryText}>
//             Take quick quiz on {hazard}
//           </Text>
//         </TouchableOpacity>
//       )}

//       <TouchableOpacity
//         style={styles.btnPlain}
//         onPress={() => navigation.navigate("ScenarioSelection")}
//       >
//         <Text style={styles.btnPlainText}>Back to scenarios</Text>
//       </TouchableOpacity>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, padding: 20, justifyContent: "center" },
//   title: { fontSize: 26, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
//   subtitle: { fontSize: 18, marginBottom: 16, textAlign: "center" },
//   score: { fontSize: 18, marginBottom: 8, textAlign: "center" },
//   badge: {
//     fontSize: 20,
//     fontWeight: "700",
//     marginBottom: 24,
//     textAlign: "center",
//   },

//   btnPrimary: {
//     backgroundColor: "#222",
//     paddingVertical: 12,
//     borderRadius: 999,
//     marginBottom: 10,
//   },
//   btnPrimaryText: {
//     color: "white",
//     fontWeight: "600",
//     textAlign: "center",
//   },

//   btnSecondary: {
//     borderRadius: 999,
//     paddingVertical: 12,
//     borderWidth: 1,
//     borderColor: "#222",
//     marginBottom: 10,
//   },
//   btnSecondaryText: {
//     textAlign: "center",
//     fontWeight: "600",
//     color: "#222",
//   },

//   btnPlain: {
//     paddingVertical: 10,
//     marginTop: 4,
//   },
//   btnPlainText: {
//     textAlign: "center",
//     fontSize: 13,
//     color: "#666",
//   },
// });


// screens/Learning/ScenarioCompleted.js

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Animated, Easing } from "react-native";
import { useRef, useEffect } from "react";
import ConfettiCannon from "react-native-confetti-cannon";



const badgeImages = {
  Earthquake_Gold: require("../../assets/badges/earthquake_gold.png"),
  Earthquake_Silver: require("../../assets/badges/earthquake_silver.png"),
  Earthquake_Bronze: require("../../assets/badges/earthquake_bronze.png"),

  Flood_Gold: require("../../assets/badges/flood_gold.png"),
  Flood_Silver: require("../../assets/badges/flood_silver.png"),
  Flood_Bronze: require("../../assets/badges/flood_bronze.png"),

  Wildfire_Gold: require("../../assets/badges/wildfire_gold.png"),
  Wildfire_Silver: require("../../assets/badges/wildfire_silver.png"),
  Wildfire_Bronze: require("../../assets/badges/wildfire_bronze.png"),

  Volcano_Gold: require("../../assets/badges/volcano_gold.png"),
  Volcano_Silver: require("../../assets/badges/volcano_silver.png"),
  Volcano_Bronze: require("../../assets/badges/volcano_bronze.png"),

  Tsunami_Gold: require("../../assets/badges/tsunami_gold.png"),
  Tsunami_Silver: require("../../assets/badges/tsunami_silver.png"),
  Tsunami_Bronze: require("../../assets/badges/tsunami_bronze.png"),

  Hurricane_Gold: require("../../assets/badges/hurricane_gold.png"),
  Hurricane_Silver: require("../../assets/badges/hurricane_silver.png"),
  Hurricane_Bronze: require("../../assets/badges/hurricane_bronze.png"),

  Landslide_Gold: require("../../assets/badges/landslide_gold.png"),
  Landslide_Silver: require("../../assets/badges/landslide_silver.png"),
  Landslide_Bronze: require("../../assets/badges/landslide_bronze.png"),

  // add more hazards here
};

function formatBadgeName(badge) {
  if (!badge) return null;

  // Replace underscore with space
  let clean = badge.replace("_", " ");

  // Add the word "Badge" at the end
  return clean + " Badge";
}


export default function ScenarioCompleted({ route, navigation }) {


  const scaleAnim = useRef(new Animated.Value(0.5)).current;
const opaAnim = useRef(new Animated.Value(0)).current;

useEffect(()=>{
  if(badge){
    Animated.parallel([
      Animated.timing(scaleAnim,{
        toValue:1,
        duration:500,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver:true,
      }),

      Animated.timing(opaAnim,{
        toValue:1,
        duration:400,
        easing : Easing.inOut(Easing.ease),
        useNativeDriver:true,
      })
    ]).start();
  }
},[badge]);



  const { scenarioTitle, score, totalSteps, percent, badge, hazard } =
    route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{scenarioTitle}</Text>

      <Text style={styles.resultText}>
        You scored {score} out of {totalSteps}
      </Text>

      <Text style={styles.resultText}>Accuracy: {percent}%</Text>
{badge && badgeImages[badge] ? (
  <View style={{ alignItems: "center", marginVertical: 20 }}>
    <Animated.Image
      source={badgeImages[badge]}
      style={{
        width: 130,
        height: 130,
        resizeMode: "contain",
        opacity: opaAnim,
        transform: [{ scale: scaleAnim }],
      }}
    />

    {/* Confetti */}
    <ConfettiCannon 
      count={40} 
      origin={{ x: 200, y: -10 }}
      fadeOut
      explosionSpeed={350}
      fallSpeed={1500}
    />

    <Animated.Text
      style={[
        styles.badgeText,
        {
          opacity: opaAnim,
          transform: [{ scale: scaleAnim }],
        }
      ]}
    >
      You earned the {badge.replace("_", " ")} badge!
    </Animated.Text>
  </View>
) : (
  <Text style={styles.badgeText}>No badge earned</Text>
)}


      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate("LearningHome")}
      >
        <Text style={styles.btnText}>Back to Learning</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  resultText: { fontSize: 18, marginBottom: 10 },
  badgeText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 20,
  },
  btn: {
    backgroundColor: "#333",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
  },
  btnText: { color: "white", textAlign: "center", fontWeight: "600" },
});
