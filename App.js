import React, { useState, useEffect } from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { auth } from "./firebase";
import AppNavigator from "./navigation/AppNavigator";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";


export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [authInitialized, setAuthInitialized] = useState(false);

  useEffect(() => {
    let mounted = true;

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!mounted) return;

      if (!user && !authInitialized) {
        try {
          await signInAnonymously(auth);
          setAuthInitialized(true);
        } catch (error) {
          console.error("Auth error:", error);
          setIsReady(true);
        }
      } else if (user) {
        setAuthInitialized(true);
        setIsReady(true);
      }
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#e63946" />
        <Text style={{ marginTop: 10 }}>Loading...</Text>
      </View>
    );
  }

  return <AppNavigator />;
}
