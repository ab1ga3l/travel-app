// Profile picture: your photo, or an animated emoji (it gently floats), or your initial.
import { Image } from "expo-image";
import { useEffect, useRef } from "react";
import { Animated, Easing, Text, View } from "react-native";
import type { Profile } from "@/lib/store";
import { FONT, useTheme, withAlpha } from "@/theme";

export const AVATAR_EMOJI = ["🌍", "✈️", "🦁", "🏝️", "🎒", "💃🏾", "🕺🏾", "🌴", "🐘", "🌋", "🏄🏾", "🧭"];

export function Avatar({ profile, size = 96, ring = true }: { profile: Pick<Profile, "name" | "avatar" | "avatarEmoji">; size?: number; ring?: boolean }) {
  const t = useTheme();
  const float = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!profile.avatarEmoji || profile.avatar) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [profile.avatarEmoji, profile.avatar, float]);

  const inner = size - (ring ? 8 : 0);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, padding: ring ? 3 : 0, borderWidth: ring ? 2 : 0, borderColor: t.brandText, alignItems: "center", justifyContent: "center" }}>
      <View style={{ width: inner, height: inner, borderRadius: inner / 2, overflow: "hidden", backgroundColor: withAlpha(t.brand, 0.35), alignItems: "center", justifyContent: "center" }}>
        {profile.avatar ? (
          <Image source={{ uri: profile.avatar }} style={{ width: inner, height: inner }} contentFit="cover" />
        ) : profile.avatarEmoji ? (
          <Animated.Text style={{ fontSize: inner * 0.5, transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [2, -4] }) }, { rotate: float.interpolate({ inputRange: [0, 1], outputRange: ["-4deg", "4deg"] }) }] }}>{profile.avatarEmoji}</Animated.Text>
        ) : (
          <Text style={{ ...FONT.bodyBold, fontSize: inner * 0.4, color: t.ink }}>{(profile.name || "?").trim()[0]?.toUpperCase()}</Text>
        )}
      </View>
    </View>
  );
}
