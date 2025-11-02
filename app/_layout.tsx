import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Platform } from "react-native";

import { useColorScheme } from "@/components/useColorScheme";
import { queryClient } from "@/lib/query-client";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from "expo-router";

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: "(tabs)",
};

// Suppress React Native Web Modal warnings globally - must run before any components render
if (Platform.OS === "web") {
  const shouldSuppress = (message: any) => {
    return (
      typeof message === "string" &&
      (message.includes("Unknown event handler property") ||
        message.includes("onStartShouldSetResponder") ||
        message.includes("onMoveShouldSetResponder") ||
        message.includes("onResponderTerminate") ||
        message.includes("onResponderTerminationRequest") ||
        message.includes("onResponderGrant") ||
        message.includes("onResponderReject") ||
        message.includes("onResponderMove") ||
        message.includes("onResponderRelease") ||
        message.includes("It will be ignored"))
    );
  };

  const originalWarn = console.warn;
  console.warn = (...args: any[]) => {
    if (shouldSuppress(args[0])) {
      return;
    }
    originalWarn(...args);
  };

  const originalError = console.error;
  console.error = (...args: any[]) => {
    if (shouldSuppress(args[0])) {
      return;
    }
    originalError(...args);
  };
}

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: "modal" }} />
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
