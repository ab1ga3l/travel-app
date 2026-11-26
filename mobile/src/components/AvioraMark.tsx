// Aviora's mark: a planet with a small moon in orbit. The moon circles slowly when `animated`.
import { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

export function AvioraMark({ size = 24, color = "#fff", animated = false }: { size?: number; color?: string; animated?: boolean }) {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!animated) return;
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [animated, spin]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute" }}>
        <Circle cx="12" cy="12" r="8.5" stroke={color} strokeOpacity={0.45} strokeWidth={1.6} fill="none" />
        <Circle cx="12" cy="12" r="4" fill={color} />
      </Svg>
      <Animated.View style={{ position: "absolute", width: size, height: size, transform: [{ rotate }] }}>
        <Svg width={size} height={size} viewBox="0 0 24 24"><Circle cx="12" cy="3.5" r="2.2" fill={color} /></Svg>
      </Animated.View>
    </View>
  );
}
