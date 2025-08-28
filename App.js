import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import HomeScreen from "./screens/HomeScreen";
import ProfileScreen from "./screens/ProfileScreen";
import { NavigationContainer } from "@react-navigation/native";

const linking = {
  prefixes: ["https://mubarakbacancy.github.io", "myapp://"],
  config: {
    screens: {
      home: "",
      profile: "profile/:id?",
    },
  },
};

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <NavigationContainer linking={linking}>
        <RootLayout />
      </NavigationContainer>
    </View>
  );
}
const Stack = createNativeStackNavigator();
function RootLayout() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="home" component={HomeScreen} />
      <Stack.Screen name="profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

/**
 * Testing : adb shell am start -a android.intent.action.VIEW -d "https://mubarakbacancy.github.io/profile/123"
 * Using URL: https://mubarakbacancy.github.io/profile/123
 */
