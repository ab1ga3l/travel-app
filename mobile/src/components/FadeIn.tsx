// Slides content up into place as the screen opens. `delay` staggers sections.
import { useEffect, useRef, type ReactNode } from "react";
import { Animated, Platform, type ViewStyle } from "react-native";

export function FadeIn({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: ViewStyle }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 520, delay, useNativeDriver: Platform.OS !== "web" }).start();
  }, [v, delay]);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }]}>{children}</Animated.View>;
}
