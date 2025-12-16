

import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  PanResponder, ImageBackground
} from "react-native";
import MapView, { Marker, UrlTile } from "react-native-maps";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import PulsingMarker from "../components/PulsingMarker";

import { LinearGradient } from "expo-linear-gradient";

import { getFirestore, collection, onSnapshot } from "firebase/firestore";

const db = getFirestore();


const microLessons = require("../data/learning/microlearning.json");


/* ============================================================
  Configuration
   ============================================================ */

const sheet_color = {
  earthquake: ["#f2e1cf", "#e8c7a1"],    // soft earth tones
  wildfire: ["#ffe6df", "#ffb199"],      // warm fire hues
  storm: ["#fff7d1", "#ffe89c"],         // pale yellow storm tones
  flood: ["#e4f2ff", "#b6dbff"],         // light-water blue gradient
  volcano: ["#fde7ef", "#f8b8c8"],       // ash/pink eruption tones
  iceberg: ["#e0f7fa", "#b2ebf2"],

  other: ["#f6f6f6", "#e0e0e0"],          // neutral fallback
}

const sheet_background ={
  earthquake: require("../assets/hazards/earthquake.png"),
  wildfire: require("../assets/hazards/wildfire.png"),
  storm: require("../assets/hazards/storm.png"),
  flood: require("../assets/hazards/flood.png"),
  volcano: require("../assets/hazards/volcano.png"),
  iceberg: require("../assets/hazards/iceberg.png"),


  other: null 
}


const HAZARD_TYPES = {
  earthquake: {
    key: "earthquake",
    label: "Earthquake",
    color: "#e53935",
    icon: "vibrate",
  },
  wildfire: {
    key: "wildfire",
    label: "Wildfire",
    color: "#fb8c00",
    icon: "fire",
  },
  volcano: {
    key: "volcano",
    label: "Volcano",
    color: "#c62828",
    icon: "terrain",
  },
  storm: {
    key: "storm",
    label: "Storm",
    color: "#fdd835",
    icon: "weather-lightning-rainy",
  },
  flood: {
    key: "flood",
    label: "Flood",
    color: "#039be5",
    icon: "waves",
  },
  iceberg: {
  key: "iceberg",
  label: "Iceberg",
  color: "#00bcd4",
  icon: "snowflake",
},
};

const severityColor = (level) => {
  switch (level) {
    case 1:
      return "#8BC34A";
    case 2:
      return "#FFC107";
    case 3:
      return "#FF9800";
    case 4:
      return "#F44336";
    case 5:
    default:
      return "#B71C1C";
  }
};

const categoryToTypeKey = (cat) => {
  switch (cat) {
    case "Earthquake":
      return "earthquake";
    case "Wildfire":
      return "wildfire";
    case "Volcano":
      return "volcano";
    case "Storm":
      return "storm";
    case "Flood":
      return "flood";
    case "Iceberg":
      return "iceberg";
    default:
      return "other";
  }
};

/* Recommended actions by category */

const RECOMMENDED_ACTIONS = {
  Earthquake: [
    "Drop, cover, and hold on during shaking",
    "Stay away from windows and unsecured furniture",
    "After shaking stops, evacuate to open areas if safe",
  ],
  Wildfire: [
    "Stay informed about evacuation orders",
    "Keep windows and vents closed to reduce smoke",
    "Prepare go-bag with essentials in case of evacuation",
  ],
  Volcano: [
    "Avoid low-lying areas where lava or lahars may flow",
    "Use masks or cloths to reduce ash inhalation",
    "Protect electronics from ash fall where possible",
  ],
  Storm: [
    "Secure loose outdoor objects",
    "Stay indoors away from windows",
    "Avoid driving through heavy rain or strong winds",
  ],
  Flood: [
    "Move to higher ground immediately",
    "Never walk or drive through flood water",
    "Unplug electrical appliances if safe to do so",
  ],
  Default: [
    "Stay calm and seek information from official channels",
    "Avoid spreading unverified information",
  ],
};

/* Related learning links  */
const RELATED_LEARNING = {
  Earthquake: [
    { id: 1, title: "What To Do During an Earthquake" }
  ],
  Flood: [
    { id: 2, title: "Flood Safety Basics" }
  ],
  Wildfire: [
    { id: 3, title: "Staying Safe During a Wildfire" }
  ],
  Storm: [
    { id: 4, title: "Severe Storm Preparedness" }
  ],
  Volcano: [
    { id: 5, title: "Staying Safe During Volcanic Activity" }
  ],
};


/* ===========================================================
   Filter top bar
   =========================================================== */

function HazardFilterBar({ activeTypes, onToggle }) {
  return (
    <View style={styles.filterBarContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterBarContent}
      >
        {Object.values(HAZARD_TYPES).map((hazard) => {
          const isActive = activeTypes.includes(hazard.key);
          return (
            <TouchableOpacity
              key={hazard.key}
              style={[
                styles.filterPill,
                isActive && {
                  backgroundColor: `${hazard.color}11`,
                  borderColor: hazard.color,
                },
              ]}
              onPress={() => onToggle(hazard.key)}
            >
              <View
                style={[styles.filterDot, { backgroundColor: hazard.color }]}
              />
              <MaterialCommunityIcons
                name={hazard.icon}
                size={16}
                color={isActive ? hazard.color : "#555"}
                style={{ marginRight: 4 }}
              />
              <Text
                style={[
                  styles.filterLabel,
                  isActive && { color: hazard.color, fontWeight: "600" },
                ]}
              >
                {hazard.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

/* ===========================================================
   API fetch
   =========================================================== */

const fetchEONET = async () => {
  try {
    const url =
      "https://eonet.gsfc.nasa.gov/api/v3/events?days=30"; 

    console.log("FETCHING EONET FROM:", url);

    const res = await fetch(url, {
      headers: { "User-Agent": "expo" }
    });

    const json = await res.json();   
    return json.events || [];
  } catch (e) {
    console.log("EONET error:", e);
    return [];
  }
};


const fetchEarthquakes = async () => {
  try {
    const url =
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson";

    const res = await fetch(url, { headers: { "User-Agent": "expo" }});
    const json = await res.json();
    return json.features || [];
  } catch (e) {
    console.log("USGS error:", e);
    return [];
  }
};


/* ===========================================================
   Support functions
   =========================================================== */

const normalizeCategory = (raw) => {
  const title = raw || "";
  if (title.includes("Wildfire")) return "Wildfire";
  if (title.includes("Volcano")) return "Volcano";
  if (title.includes("Storm")) return "Storm";
  if (title.includes("Flood")) return "Flood";
  if (title.includes("Landslide")) return "Landslide";
  if (title.includes("Ice") || title.includes("Sea and Lake Ice")) return "Iceberg";

  return "Other";
};

const getEarthquakeSeverity = (mag) => {
  if (mag == null) return 1;
  if (mag < 2.5) return 1;
  if (mag < 4.5) return 2;
  if (mag < 6.0) return 3;
  if (mag < 7.0) return 4;
  return 5;
};

const getDerivedSeverity = (cat) => {
  switch (cat) {
    case "Wildfire":
      return 3;
    case "Volcano":
      return 4;
    case "Storm":
      return 3;
    case "Flood":
      return 3;
    case "Landslide":
      return 2;
    default:
      return 1;
  }
};

/* ============================================================
   Bottom draggable sheet
   ============================================================ */

const SHEET_HEIGHT = 380;
// translateY values (from bottom): 0 = expanded, more = lower
const SNAP_VALUES = [0, 160, 280]; // [expanded, half, collapsed]

/* ===========================================================
   Main screen
   =========================================================== */

export default function HomeScreen({ navigation }) {
  const [markers, setMarkers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [activeTypes, setActiveTypes] = useState(Object.keys(HAZARD_TYPES));

  const [mapRegion, setMapRegion] = useState({
    latitude: 20,
    longitude: 0,
    latitudeDelta: 120,
    longitudeDelta: 120,
  });

  // sheetIndex: 0 = expanded, 1 = half, 2 = collapsed
  const [sheetIndex, setSheetIndex] = useState(2);
  const sheetY = useRef(new Animated.Value(SNAP_VALUES[2])).current;
  const dragStartY = useRef(0);


  const [hazards, setHazards] = useState([]);


  useEffect(() => {
  const unsub = onSnapshot(collection(db, "hazardReports"), (snapshot) => {
    const data = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      isUserHazard: true, 
    }));
    setHazards(data);
  });

  return unsub;
}, []);

  const sheetColor = selected
  ? sheet_color[selected.type] || sheet_color.other
  : sheet_color.other;

const backgroundImage = selected
  ? sheet_background[selected.type] || sheet_background.other
  : null;

  const toggleType = (key) => {
    setActiveTypes((prev) =>
      prev.includes(key) ? prev.filter((t) => t !== key) : [...prev, key]
    );
  };

  const animateToSheetIndex = (index) => {
    setSheetIndex(index);
    Animated.spring(sheetY, {
      toValue: SNAP_VALUES[index],
      useNativeDriver: true,
      friction: 8,
      tension: 50,
    }).start();
  };

  const openSheetForMarker = (marker) => {
    setSelected(marker);
    // open to half by default
    animateToSheetIndex(1);
  };

  const closeSheet = () => {
    animateToSheetIndex(2);
    setSelected(null);
  };

  /* PanResponder for sheet */

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 5,
      onPanResponderGrant: () => {
       
        dragStartY.current = sheetY.__getValue();
      },
      onPanResponderMove: (_, gestureState) => {
        const nextY = dragStartY.current + gestureState.dy;
        const clampedY = Math.min(
          Math.max(nextY, SNAP_VALUES[0]),
          SNAP_VALUES[2]
        );
        sheetY.setValue(clampedY);
      },
      onPanResponderRelease: (_, gestureState) => {
        const finalY = dragStartY.current + gestureState.dy;
        // snap to closest snap point
        let closestIndex = 0;
        let closestDist = Infinity;
        SNAP_VALUES.forEach((val, idx) => {
          const dist = Math.abs(val - finalY);
          if (dist < closestDist) {
            closestDist = dist;
            closestIndex = idx;
          }
        });
        animateToSheetIndex(closestIndex);
      },
    })
  ).current;

  /* ===========================================================
     Load markers on map from API
     =========================================================== */

  useEffect(() => {
    const load = async () => {
      const eonet = await fetchEONET();
      const quakes = await fetchEarthquakes();

      const eonetMarkers = eonet
        .filter((e) => e.geometry?.length > 0)
        .map((e) => {
          const g = e.geometry[e.geometry.length - 1];
          const rawCat = e.categories[0]?.title || "Other";
          const cat = normalizeCategory(rawCat);
          return {
            id: e.id,
            title: e.title,
            category: cat,
            type: categoryToTypeKey(cat),
            severity: getDerivedSeverity(cat),
            latitude: g.coordinates[1],
            longitude: g.coordinates[0],
          };
        });

      const quakeMarkers = quakes.map((q) => ({
        id: q.id,
        title: `M${q.properties.mag} Earthquake – ${q.properties.place}`,
        category: "Earthquake",
        type: "earthquake",
        severity: getEarthquakeSeverity(q.properties.mag),
        latitude: q.geometry.coordinates[1],
        longitude: q.geometry.coordinates[0],
        extra: { magnitude: q.properties.mag },
      }));

      setMarkers([...eonetMarkers, ...quakeMarkers]);
    };

    load();
  }, []);

  /* ===========================================================
     Filter by region or type for markers
     =========================================================== */

  const visibleMarkers = useMemo(() => {
    const padding = 1.2;

    const filtered = markers.filter((m) => {
      if (!m.latitude || !m.longitude) return false;

      const latOk =
        m.latitude >
          mapRegion.latitude - (mapRegion.latitudeDelta * padding) / 2 &&
        m.latitude <
          mapRegion.latitude + (mapRegion.latitudeDelta * padding) / 2;

      const lngOk =
        m.longitude >
          mapRegion.longitude - (mapRegion.longitudeDelta * padding) / 2 &&
        m.longitude <
          mapRegion.longitude + (mapRegion.longitudeDelta * padding) / 2;

      if (!latOk || !lngOk) return false;

      if (m.type === "other") return true;
      return activeTypes.includes(m.type);
    });

    return filtered.slice(0, 200);
  }, [markers, activeTypes, mapRegion]);

  console.log("Loaded:", markers.length, "Visible:", visibleMarkers.length);

  /* ===========================================================
     Render UI
     =========================================================== */

  const renderRecommendedActions = () => {
    if (!selected) return null;
    const list =
      RECOMMENDED_ACTIONS[selected.category] || RECOMMENDED_ACTIONS.Default;
    return (
      <View style={{ marginTop: 12 }}>
        <Text style={styles.sectionHeader}>Recommended actions</Text>
        {list.map((item, idx) => (
          <Text key={idx} style={styles.bulletText}>
            • {item}
          </Text>
        ))}
      </View>
    );
  };

  const renderRelatedLearning = () => {
    if (!selected) return null;
    const items = RELATED_LEARNING[selected.category] || [];
    if (!items.length) return null;

    return (
      <View style={{ marginTop: 12 }}>
        <Text style={styles.sectionHeader}>Related learning</Text>
        {items.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.learningItem}

onPress={() => {
  const lesson = microLessons.find(l => l.id === item.id);
  if (!lesson) return;

  navigation.navigate("Learning", {
    screen: "MicroLearningDetail",
    params: { lesson, fromHome: true },
  });
}}
          >
            <Text style={styles.learningText}>{item.title}</Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={18}
              color="#555"
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const isExpanded = sheetIndex === 0;
  const isHalf = sheetIndex === 1;

  return (
    <View style={{ flex: 1 }}>
      <HazardFilterBar activeTypes={activeTypes} onToggle={toggleType} />

      <MapView
        style={{ flex: 1 }}
        initialRegion={mapRegion}
        onRegionChangeComplete={setMapRegion}
      >
        <UrlTile
          urlTemplate="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
        />

        {visibleMarkers.map((m) => {
          const sevColor = severityColor(m.severity);
          const typeCfg = HAZARD_TYPES[m.type] || HAZARD_TYPES.earthquake;

          return (
            <Marker
              key={m.id}
              coordinate={{
                latitude: m.latitude,
                longitude: m.longitude,
              }}
              onPress={() => openSheetForMarker(m)}
            >
              <PulsingMarker marker={m} typeCfg={typeCfg} sevColor={sevColor} />
            </Marker>
          );
        })}

        {hazards.map(h => (
  <Marker
    key={h.id}
    coordinate={{
      latitude: h.location.lat,
      longitude: h.location.lng
    }}
    onPress={() => openSheetForMarker(h)}
  >
    <PulsingMarker 
      marker={h}
      typeCfg={{
        label: h.type,
        color: "#FFD700", // Gold for other hazards
        icon: "map-marker-radius"
      }}
      sevColor="#FFD700"
    />
  </Marker>
))}

      </MapView>
{selected && (
  <Animated.View
    style={[
      styles.sheet,
      {
        transform: [{ translateY: sheetY }],
      },
    ]}
  >
    <ImageBackground 
      source={backgroundImage} 
      resizeMode='cover' 
      style={{
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 18,
        borderTopRightRadius: 18,
      }}
      imageStyle={{
        opacity: 0.9,  
        borderTopLeftRadius: 18, 
        borderTopRightRadius: 18
      }}
    >
      {/* Semi-transparent white overlay */}
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.7)',  
        borderTopLeftRadius: 18,
        borderTopRightRadius: 18,
      }} />
      
      {/* Drag handle area */}
      <View style={styles.handleArea} {...panResponder.panHandlers}>
        <View style={styles.dragHandle} />
      </View>

      {/* Content */}
  <View style={styles.sheetContent}>

  {/* Title */}
  <Text style={styles.title} numberOfLines={2}>
    {selected.title 
      || `${selected.type} Report` 
      || "Hazard Report"}
  </Text>

  {/* Category */}
  <Text style={styles.category}>
    {selected.category 
      || selected.type 
      || "User Report"}
  </Text>

  {/* Severity or fallback */}
  {(isHalf || isExpanded) && (
    <>
      {selected.severity ? (
        <Text style={styles.severity}>
          Severity: {selected.severity}
        </Text>
      ) : (
        <Text style={styles.severity}>
          User-reported hazard
        </Text>
      )}

      {/* Earthquake magnitude */}
      {selected.extra?.magnitude && (
        <Text style={styles.extra}>
          Magnitude: {selected.extra.magnitude}
        </Text>
      )}

      {/* User hazard description */}
      {selected.description && (
        <Text style={styles.extra}>
          Description: {selected.description}
        </Text>
      )}
    </>
  )}

  {/* Show recommended action and learning when expanded */}
  {isExpanded && !selected.isUserHazard && (
    <>
      {renderRecommendedActions()}
      {renderRelatedLearning()}
    </>
  )}

  <TouchableOpacity style={styles.closeBtn} onPress={closeSheet}>
    <Text style={styles.closeText}>Close</Text>
  </TouchableOpacity>

</View>

    </ImageBackground>
  </Animated.View>
)}
    </View>
  );
}

/* ===========================================================
   Styles
   =========================================================== */

const styles = StyleSheet.create({
  filterBarContainer: {
    position: "absolute",
    top: 40,
    left: 0,
    right: 0,
    paddingHorizontal: 12,
    zIndex: 10,
  },
  filterBarContent: { paddingHorizontal: 4 },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#ddd",
    marginRight: 8,
    backgroundColor: "white",
  },
  filterDot: 
  { width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4 },


  filterLabel:
   { fontSize: 13,
     color: "#333" },

sheet: {
  position: "absolute",
  left: 0,
  right: 0,
  bottom: 0,
  height: SHEET_HEIGHT,
  backgroundColor: "transparent",   
  borderTopLeftRadius: 18,
  borderTopRightRadius: 18,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: -4 },
  shadowOpacity: 0.12,
  shadowRadius: 10,
  elevation: 10,
  overflow: "hidden",               
},

  handleArea: {
    paddingTop: 8,
    paddingBottom: 4,
    alignItems: "center",
  },
  dragHandle: {
    width: 50,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 4,
  },
  sheetContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  title: 
  { fontSize: 16, 
    fontWeight: "700" },

  category: 
  { color: "#555", 
    marginTop: 4 },
  severity: 
  { marginTop: 8,
     fontWeight: "bold" },
  extra: 
  { marginTop: 4 },

  sectionHeader: {
    marginTop: 8,
    fontWeight: "700",
    fontSize: 14,
  },
  bulletText: {
    marginTop: 2,
    fontSize: 13,
    color: "#444",
  },
  learningItem: {
    marginTop: 6,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#eee",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  learningText: {
    fontSize: 13,
    color: "#333",
  },

  closeBtn: {
    marginTop: 12,
    alignSelf: "flex-end",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#333",
  },
  closeText: 
  { color: "white",
     fontWeight: "600" },
});
