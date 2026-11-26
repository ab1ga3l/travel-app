import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Easing, Platform, Pressable, View } from "react-native";
import { AvioraMark } from "@/components/AvioraMark";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppTabs from "@/components/AppTabs";
import { tap } from "@/components/ui";
import { APP } from "@/shared/site";
import { useTheme } from "@/theme";

/** The tabs, plus Aviora as a floating button on the right, one tap away on every tab. */
export default function TabsLayout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const above = Platform.OS === "ios" ? 62 : Platform.OS === "android" ? 88 : 72;
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== "web" }));
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  const size = 58;
  return (
    <View style={{ flex: 1 }}>
      <AppTabs />
      <Animated.View pointerEvents="none" style={{ position: "absolute", right: 16, bottom: insets.bottom + above, width: size, height: size, borderRadius: size / 2, backgroundColor: t.brand,
        opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }] }} />
      <Pressable accessibilityRole="button" accessibilityLabel={`Ask ${APP.assistant}, your travel assistant`} onPress={() => { tap(); router.push("/ask"); }}
        style={({ pressed }) => ({
          position: "absolute", right: 16, bottom: insets.bottom + above, width: size, height: size, alignItems: "center", justifyContent: "center",
          backgroundColor: t.brand, borderRadius: size / 2, borderWidth: 1, borderColor: "rgba(255,255,255,0.18)",
          shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        })}>
        <AvioraMark size={28} color={t.onBrand} animated />
      </Pressable>
    </View>
  );
}
