// Home artwork: dusk over Kilimanjaro, a glowing sun, drifting clouds and a plane flying its route.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Platform, View } from "react-native";
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";

const VW = 400, VH = 300;
const native = Platform.OS !== "web";
// The flight route, a curve from bottom left to top right (quadratic Bezier).
const P0 = { x: 26, y: 150 }, P1 = { x: 150, y: 10 }, P2 = { x: 392, y: 70 };
const at = (k: number) => ({
  x: (1 - k) ** 2 * P0.x + 2 * (1 - k) * k * P1.x + k ** 2 * P2.x,
  y: (1 - k) ** 2 * P0.y + 2 * (1 - k) * k * P1.y + k ** 2 * P2.y,
});
const angle = (k: number) => {
  const dx = 2 * (1 - k) * (P1.x - P0.x) + 2 * k * (P2.x - P1.x), dy = 2 * (1 - k) * (P1.y - P0.y) + 2 * k * (P2.y - P1.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};
const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);

function useLoop(duration: number, easing = Easing.linear) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration, easing, useNativeDriver: native }));
    loop.start();
    return () => loop.stop();
  }, [v, duration, easing]);
  return v;
}

export function HomeHero({ children }: { children?: ReactNode }) {
  const [w, setW] = useState(0);
  const s = w / VW, h = VH * s;
  const fly = useLoop(9000, Easing.inOut(Easing.quad));
  const drift = useLoop(26000);
  const glow = useLoop(4200, Easing.inOut(Easing.sin));
  const P = 22 * s; // plane box size

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ borderRadius: 28, overflow: "hidden", backgroundColor: "#12040a", height: h || 260 }}>
      {w > 0 && (
        <>
          <Svg width={w} height={h} viewBox={`0 0 ${VW} ${VH}`} style={{ position: "absolute" }}>
            <Defs>
              <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#0d0307" /><Stop offset="0.4" stopColor="#4a0f26" /><Stop offset="0.72" stopColor="#b0405f" />
              </LinearGradient>
              <RadialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
                <Stop offset="0" stopColor="#ffd9e2" /><Stop offset="0.55" stopColor="#f06d92" /><Stop offset="1" stopColor="#f06d92" stopOpacity="0" />
              </RadialGradient>
              <LinearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#000" stopOpacity="0.6" /><Stop offset="1" stopColor="#000" />
              </LinearGradient>
            </Defs>
            <Rect width={VW} height={VH} fill="url(#sky)" />
            <Circle cx="120" cy="150" r="80" fill="url(#sun)" opacity={0.4} />
            <Circle cx="120" cy="150" r="40" fill="#ffd9cc" />
            {/* Kilimanjaro, with its snow cap */}
            <Path d="M70 225 L190 138 Q205 126 222 124 L258 122 Q274 124 288 136 L410 225 Z" fill="#1c0610" />
            <Path d="M190 138 Q205 126 222 124 L258 122 Q274 124 288 136 L276 141 L262 134 L250 142 L236 133 L222 141 L208 135 L198 143 Z" fill="#f4e9ec" />
            {/* Hills, then the savanna */}
            <Path d="M0 214 Q60 188 130 206 T260 204 T400 196 L400 300 L0 300 Z" fill="#0e0308" />
            <Rect y="222" width={VW} height="78" fill="url(#ground)" />
            {/* Acacia tree */}
            <G fill="#000">
              <Path d="M338 232 L341 192 L344 192 L346 232 Z" />
              <Path d="M341 196 L322 182 M344 196 L364 180" stroke="#000" strokeWidth="3" />
              <Ellipse cx="342" cy="176" rx="44" ry="9" />
              <Ellipse cx="326" cy="170" rx="22" ry="6" />
              <Ellipse cx="360" cy="171" rx="20" ry="6" />
            </G>
            {/* The route */}
            <Path d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={1.6} strokeDasharray="5 7" fill="none" />
            <Circle cx={P0.x} cy={P0.y} r="4" fill="#fff" />
          </Svg>

          {/* Sun glow pulse */}
          <Animated.View pointerEvents="none" style={{ position: "absolute", left: (120 - 70) * s, top: (150 - 70) * s, width: 140 * s, height: 140 * s, borderRadius: 70 * s, backgroundColor: "#ffb3a7",
            opacity: glow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.08, 0.22, 0.08] }),
            transform: [{ scale: glow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.9, 1.08, 0.9] }) }] }} />

          {/* Clouds drifting across */}
          <Animated.View pointerEvents="none" style={{ position: "absolute", top: 40 * s, left: 0, width: w, transform: [{ translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [-120 * s, w] }) }] }}>
            <Svg width={120 * s} height={30 * s} viewBox="0 0 120 30"><Ellipse cx="60" cy="18" rx="56" ry="10" fill="#fff" opacity={0.1} /><Ellipse cx="44" cy="12" rx="26" ry="9" fill="#fff" opacity={0.1} /></Svg>
          </Animated.View>
          <Animated.View pointerEvents="none" style={{ position: "absolute", top: 105 * s, left: 0, width: w, transform: [{ translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [w * 0.55, -w * 0.45 - 90 * s] }) }] }}>
            <Svg width={90 * s} height={24 * s} viewBox="0 0 90 24"><Ellipse cx="45" cy="14" rx="42" ry="8" fill="#fff" opacity={0.08} /></Svg>
          </Animated.View>

          {/* The plane flying the route */}
          <Animated.View pointerEvents="none" style={{
            position: "absolute", width: P, height: P, left: 0, top: 0,
            opacity: fly.interpolate({ inputRange: [0, 0.06, 0.9, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateX: fly.interpolate({ inputRange: STEPS, outputRange: STEPS.map((k) => at(k).x * s - P / 2) }) },
              { translateY: fly.interpolate({ inputRange: STEPS, outputRange: STEPS.map((k) => at(k).y * s - P / 2) }) },
              { rotate: fly.interpolate({ inputRange: STEPS, outputRange: STEPS.map((k) => `${angle(k)}deg`) }) },
            ],
          }}>
            <Svg width={P} height={P} viewBox="0 0 24 24">
              <Path d="M21.5 12c0-.8-.7-1.3-1.5-1.3h-5.2L10 3.5H8l2.4 7.2H5.6L4 8.5H2.5l1 3.5-1 3.5H4l1.6-2.2h4.8L8 20.5h2l4.8-7.2H20c.8 0 1.5-.5 1.5-1.3Z" fill="#fff" />
            </Svg>
          </Animated.View>

          <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 20 }}>{children}</View>
        </>
      )}
    </View>
  );
}
