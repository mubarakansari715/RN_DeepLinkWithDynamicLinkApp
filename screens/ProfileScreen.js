import { StyleSheet, Text, View } from "react-native";
import React from "react";

export default function ProfileScreen({ navigation, route }) {
  const id = route?.params?.id ?? "(none)";
  return (
    <View style={styles.container}>
      <Text>ProfileScreen</Text>
      <Text>ID: {String(id)}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
