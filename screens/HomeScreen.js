import { Button, StyleSheet, Text, View, Linking, Alert } from "react-native";
import React, { useState } from "react";
import * as Clipboard from "expo-clipboard";

export default function HomeScreen({ navigation }) {
  const [lastLink, setLastLink] = useState(null);

  const onPressHandling = () => {
    navigation.navigate("profile");
  };

  const deepLink = (id = "123") =>
    `https://mubarakbacancy.github.io/profile/${id}`;

  const openDeepLink = async () => {
    const url = deepLink();
    setLastLink(url);
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      Alert.alert("Cannot open link", url);
      return;
    }
    await Linking.openURL(url);
  };

  const copyDeepLink = async () => {
    const url = lastLink || deepLink();
    await Clipboard.setStringAsync(url);
    Alert.alert("Copied", url);
  };
  return (
    <View style={styles.container}>
      <Text>HomeScreen</Text>
      <Button title="Next Page" onPress={onPressHandling} />
      <View style={{ height: 12 }} />
      <Button title="Open Deep Link" onPress={openDeepLink} />
      <View style={{ height: 12 }} />
      <Button title="Copy Deep Link" onPress={copyDeepLink} />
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
