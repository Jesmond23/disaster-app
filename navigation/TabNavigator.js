// navigation/TabNavigator.js
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";

import HomeScreen from "../screens/HomeScreen";
import HazardsHomeScreen from "../screens/Hazards/HazardsHomeScreen";
import LearningStack from "./LearningStack";
import ForumHomeScreen from "../screens/Forum/ForumHomeScreen";
import SettingsScreen from "../screens/Settings/SettingsScreen";

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#e63946",
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          height: 60,
          paddingBottom: 6
        },
        tabBarIcon: ({ focused, color }) => {
          let iconName;

          if (route.name === "Home") {
            iconName = focused ? "map" : "map-outline";
          } else if (route.name === "Hazards") {
            iconName = focused ? "warning" : "warning-outline";
          } else if (route.name === "Learning") {
            iconName = focused ? "book" : "book-outline";
          } else if (route.name === "Forum") {
            iconName = focused ? "chatbubbles" : "chatbubbles-outline";
          } else if (route.name === "Settings") {
            iconName = focused ? "settings" : "settings-outline";
          }

          return <Ionicons name={iconName} size={26} color={color} />;
        }
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Hazards" component={HazardsHomeScreen} />
     <Tab.Screen
  name="Learning"
  component={LearningStack}
  listeners={({ navigation }) => ({
    tabPress: (e) => {
      e.preventDefault(); // stop default behavior

      navigation.reset({
        index: 0,
        routes: [{ name: "Learning" }], // reset Learning stack to its root
      });
    },
  })}
/>

      <Tab.Screen name="Forum" component={ForumHomeScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
