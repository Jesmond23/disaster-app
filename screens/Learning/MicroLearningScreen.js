import { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet , ImageBackground} from "react-native";


const microBackground= require("../../assets/microlearning/notebook.png");

export default function MicroLearningScreen({navigation}) {

    const [lessons, setLessons] = useState([]);

    useEffect (()=>{
        const loadData = async ()=>{
            const data = require("../../data/learning/microlearning.json");

            setLessons(data);
        };
        loadData();
    },[]);

return (
    <ImageBackground
      source={microBackground}
      resizeMode="cover"
      style={styles.bg}
      imageStyle={{ opacity: 0.9 }}
    >
      <View style={styles.overlay} />

      <View style={styles.container}>
        <Text style={styles.header}>Micro Learning Page</Text>

        <FlatList
          data={lessons}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate("MicroLearningDetail", { lesson: item })}
            >
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.summary}>{item.summary}</Text>
            </TouchableOpacity>
          )}
        />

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
  container: 
  { flex: 1,
     padding: 16 },
  header: 
  { fontSize: 22,
     fontWeight: "bold",
      marginBottom: 12 },

  card: {
    padding: 14,
    backgroundColor: "rgba(255,255,255,0.40)",
    borderRadius: 10,
    marginBottom: 12,
  },
  title: 
  { fontSize: 18,
     fontWeight: "bold" },
  summary: 
  { marginTop: 4,
     color: "#555" }
});