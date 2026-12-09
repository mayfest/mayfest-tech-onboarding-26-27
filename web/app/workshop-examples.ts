export const examples: Record<string, Record<string, string>> = {
  xcode: {
    "Prepare the simulator":
      "export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer\nxcodebuild -version\nxcrun simctl list devices available",
    "Compile the training app": "cd mobile\nnpm ci\nnpm run ios -- --device",
    "Find a failure in Xcode": "open ios/*.xcworkspace",
  },
  css: {
    "Read the box model":
      ".set-card {\n  display: flex;\n  flex-direction: column;\n  gap: 0.5rem;\n  padding: 1rem;\n  border: 1px solid var(--line);\n  overflow-wrap: anywhere;\n}",
    "Make the layout respond":
      "@media (min-width: 42rem) {\n  .set-card { flex-direction: row; justify-content: space-between; }\n}",
    "Translate the design to React Native":
      'import { StyleSheet, Text, View } from "react-native";\n\nconst styles = StyleSheet.create({\n  card: { padding: 16, gap: 8, borderWidth: 1 },\n  artist: { fontSize: 20, fontWeight: "600" }\n});\n\n// Inside your list row, keep the navigation link around the artist.\n<View style={styles.card}>\n  <Link href={\x60/event/${show.id}\x60}><Text style={styles.artist}>{show.artist}</Text></Link>\n  <Text>{show.time} · {show.stage}</Text>\n</View>',
  },
  "festival-navigation": {
    "Create the tabs":
      'import { Tabs } from "expo-router";\n\nexport default function FestivalTabs() {\n  return (\n    <Tabs>\n      <Tabs.Screen name="index" options={{ title: "Schedule" }} />\n      <Tabs.Screen name="map" options={{ title: "Map" }} />\n      <Tabs.Screen name="information" options={{ title: "Info" }} />\n    </Tabs>\n  );\n}',
  },
  "festival-map": {
    "Render a navigable map":
      "npx expo install react-native-maps\nnpm run ios -- --device",
  },
};
