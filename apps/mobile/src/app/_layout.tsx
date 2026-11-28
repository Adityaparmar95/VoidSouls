"use client";

import * as React from "react";
import { Stack } from "@react-navigation/stack";
import { NavigationContainer } from "@react-navigation/native";
import { CheckInScreen } from "./check-in";
import { CirclesScreen } from "./circles";
import { TimelineScreen } from "./timeline";
import { HomeScreen } from "./home";

const StackNavigator = Stack.createStackNavigator();

export function Root() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: "transparent" },
        }}
      >
        <Stack.Screen name="home" component={HomeScreen} />
        <Stack.Screen name="check-in" component={CheckInScreen} />
        <Stack.Screen name="circles" component={CirclesScreen} />
        <Stack.Screen name="timeline" component={TimelineScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
