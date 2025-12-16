// navigation/LearningStack.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import LearningHomeScreen from "../screens/Learning/LearningHomeScreen";
import MicroLearningScreen from "../screens/Learning/MicroLearningScreen";
import QuizScreen from "../screens/Learning/QuizScreen";
import ScenarioPlay from "../screens/Learning/ScenarioPlay";
import ScenarioSelectionScreen from "../screens/Learning/ScenarioSelectionScreen";
import MicroLearningDetailScreen from "../screens/Learning/MicroLearningDetailScreen";
import ScenarioCompletedScreen from "../screens/Learning/ScenarioCompletedScreen";

const Stack = createNativeStackNavigator();

export default function LearningStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        lazy: true,
        unmountOnBlur: false,
      }}
    >
      <Stack.Screen
        name="LearningHome"
        component={LearningHomeScreen}
        options={{ title: "Learning" }}
      />
      <Stack.Screen
        name="MicroLearning"
        component={MicroLearningScreen}
        options={{ title: "Microlearning" }}
      />
      <Stack.Screen
        name="Quiz"
        component={QuizScreen}
        options={{ title: "Quiz" }}
      />
      <Stack.Screen
        name="ScenarioSelection"
        component={ScenarioSelectionScreen}
        options={{ title: "Scenario selection" }}
      />
      <Stack.Screen
        name="ScenarioPlay"
        component={ScenarioPlay}
        options={{ title: "Scenario" }}
      />
      <Stack.Screen
        name="ScenarioCompleted"
        component={ScenarioCompletedScreen}
        options={{ title: "Scenario completed" }}
      />

      {/* Use native header, with custom back logic */}
      <Stack.Screen
        name="MicroLearningDetail"
        component={MicroLearningDetailScreen}
        options={({ navigation, route }) => ({
          title: "Microlearning detail",
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => {
                const fromHome = route.params?.fromHome;
                if (fromHome) {
                  const parentNav = navigation.getParent();
                  if (parentNav) {
                    parentNav.navigate("Home");
                  } else {
                    navigation.goBack();
                  }
                } else {
                  navigation.goBack();
                }
              }}
              style={{ marginRight: 8 }}
            >
              <MaterialIcons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />
    </Stack.Navigator>
  );
}
