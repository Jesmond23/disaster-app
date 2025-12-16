import React, { useState, useEffect} from "react";
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Dropdown } from "react-native-element-dropdown";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function HazardsHomeScreen({ navigation }) {
  const [type, setType] = useState("");
  const [severity, setSeverity] = useState(null);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);

  const db = getFirestore();
  const storage = getStorage();

  const hazardOptions = [
    { label: "Flood", value: "Flood" },
    { label: "Earthquake", value: "Earthquake" },
    { label: "Typhoon", value: "Typhoon" },
    { label: "Landslide", value: "Landslide" },
    { label: "Wildfire", value: "Wildfire" },
    { label: "Volcano", value: "Volcano" },
  ];
const pickImg = async () => {
  console.log("pickImg called"); // Add this to verify function is triggered
  
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  console.log("Permission status:", permission); // Check permission result
  
  if (!permission.granted) {
    alert("Permission required to upload images");
    return;
  }

  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images, // Changed this line
    quality: 0.8,
  });

  console.log("Result:", result); // Check what's returned
  
  if (!result.canceled) {
    setImage(result.assets[0].uri);
  }
};


useEffect(() => {
  ImagePicker.requestMediaLibraryPermissionsAsync();
}, []);


  const submitHazardReport = async () => {
    try {
      let imageUrl = null;

      if (image) {
        const response = await fetch(image);
        const blob = await response.blob();

        const storageRef = ref(storage, "hazards/" + Date.now() + ".jpg");
        await uploadBytes(storageRef, blob);
        imageUrl = await getDownloadURL(storageRef);
      }

      await addDoc(collection(db, "hazardReports"), {
        type,
        severity,
        description,
        imageUrl,
        createdAt: serverTimestamp(),
        location: { lat: 1.3521, lng: 103.8198 },
      });

      alert("Hazard Report Submitted");
      navigation.goBack();
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Report Hazard</Text>

      <Text style={styles.label}>Hazard Type</Text>
      <Dropdown
        style={styles.dropdown}
        data={hazardOptions}
        labelField="label"
        valueField="value"
        placeholder="Select hazard type"
        value={type}
        onChange={(i) => setType(i.value)}
      />

      <Text style={styles.label}>Severity</Text>
      <View style={styles.severityRow}>
        {["Low", "Medium", "High"].map((level) => (
          <TouchableOpacity
            key={level}
            style={[
              styles.severityBtn,
              severity === level && styles.severityBtnActive,
            ]}
            onPress={() => setSeverity(level)}
          >
            <Text
              style={[
                styles.severityText,
                severity === level && styles.severityTextActive,
              ]}
            >
              {level}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.uploadBox} onPress={pickImg}>
        {image ? (
          <Image source={{ uri: image }} style={{ width: 100, height: 100 }} />
        ) : (
          <Text>Upload Photo</Text>
        )}
      </TouchableOpacity>

      <TextInput
        style={styles.description}
        placeholder="Type description..."
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity style={styles.btn} onPress={submitHazardReport}>
        <Text style={styles.btnText}>Submit Report</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  label: { fontSize: 16, fontWeight: "600", marginBottom: 6 },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  severityRow: { flexDirection: "row", marginBottom: 20 },
  severityBtn: {
    borderWidth: 1,
    borderColor: "#999",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 10,
  },
  severityBtnActive: {
    backgroundColor: "#3A86FF33",
    borderColor: "#3A86FF",
  },
  severityText: { color: "#555" },
  severityTextActive: { color: "#3A86FF", fontWeight: "600" },
  uploadBox: {
    height: 120,
    backgroundColor: "#f2f2f2",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginBottom: 20,
  },
  description: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    minHeight: 100,
    borderRadius: 8,
    marginBottom: 20,
  },
  btn: {
    backgroundColor: "#3A86FF",
    padding: 14,
    borderRadius: 8,
  },
  btnText: { color: "white", fontWeight: "600", textAlign: "center" },
});
