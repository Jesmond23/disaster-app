import React, { useEffect, useRef } from "react";
import { Animated, View, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function PulsingMarker({ marker, typeCfg, sevColor }) {
  const pulse = useRef(new Animated.Value(0)).current;

  const pulseDuration = 3000 / marker.severity;
  const maxScale = 1 + marker.severity * 0.15;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: pulseDuration,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, maxScale],
  });

  const opacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.pulseRing,
          {
            borderColor: sevColor,
            transform: [{ scale }],
            opacity,
          },
        ]}
      />

      <View style={[styles.markerCircle, { borderColor: sevColor }]}>
        <MaterialCommunityIcons
          name={typeCfg.icon}
          size={20}
          color={sevColor}        
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  pulseRing: {
    position: "absolute",
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
  },
  markerCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
  },
});
