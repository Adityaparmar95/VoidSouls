import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "react-native";
import { Root } from "./src/app/_layout";

export default function App() {
  const colorScheme = useColorScheme();
  return (
    <>
      <StatusBar barStyle={colorScheme === "dark" ? "light-content" : "dark-content"} />
      <Root />
    </>
  );
}
