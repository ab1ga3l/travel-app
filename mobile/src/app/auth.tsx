// Step 1: sign in or create an account. Phone first (a code by SMS), or email, Google or Apple.
// Layout: logo tile, title, one field with an icon, a big Continue button, "or continue with",
// round social buttons, then a 6-box code screen.
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { useRef, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CountryPicker } from "@/components/CountryPicker";
import { Icon, type IconName } from "@/components/Icon";
import { tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { cloudEnabled, sb } from "@/lib/supabase";
import { APP } from "@/shared/site";
import { flag } from "@/shared/world";
import { FONT, useTheme, withAlpha } from "@/theme";

const DIAL: Record<string, string> = {
  KE: "254", NG: "234", GH: "233", ZA: "27", UG: "256", TZ: "255", RW: "250", ET: "251", EG: "20", MA: "212", SN: "221", CM: "237",
  CI: "225", ZW: "263", ZM: "260", MW: "265", MZ: "258", BW: "267", NA: "264", GB: "44", US: "1", CA: "1", IN: "91", PK: "92",
  BD: "880", PH: "63", AE: "971", DE: "49", FR: "33", NL: "31", IT: "39", ES: "34", PT: "351", AU: "61", CN: "86", BR: "55",
};

WebBrowser.maybeCompleteAuthSession();

export default function Auth() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { continueAsGuest } = useApp();
  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [country, setCountry] = useState("KE");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const codeRef = useRef<TextInputInstance>(null);

  const dial = DIAL[country] ?? "";
  const fullPhone = `+${dial}${phone.replace(/\D/g, "").replace(/^0+/, "")}`;
  const valid = mode === "phone" ? phone.replace(/\D/g, "").length >= 7 : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const send = async () => {
    const c = sb();
    if (!c) { continueAsGuest(); return; } // accounts not switched on yet: keep everything on this phone
    setBusy(true); setMsg("");
    const { error } = mode === "phone" ? await c.auth.signInWithOtp({ phone: fullPhone }) : await c.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
    setBusy(false);
    if (error) setMsg(mode === "phone" ? "We couldn't send a text to that number. Check it, or use email." : "We couldn't send an email to that address. Check it and try again.");
    else { setSent(true); setTimeout(() => codeRef.current?.focus(), 300); }
  };
  const verify = async () => {
    const c = sb(); if (!c) return;
    setBusy(true);
    const { error } = mode === "phone" ? await c.auth.verifyOtp({ phone: fullPhone, token: code, type: "sms" }) : await c.auth.verifyOtp({ email: email.trim(), token: code, type: "email" });
    setBusy(false);
    if (error) setMsg("That code didn't work. Check it, or send a new one.");
  };
  const oauth = async (provider: "google" | "apple") => {
    const c = sb();
    if (!c) { Alert.alert("Coming soon", `${provider === "google" ? "Google" : "Apple"} sign-in opens when accounts go live. For now, continue with your phone number.`); return; }
    const redirectTo = Linking.createURL("/auth");
    const { data, error } = await c.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
    if (error || !data.url) return setMsg(`${provider === "google" ? "Google" : "Apple"} sign-in isn't available yet. Use your phone or email.`);
    const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (res.type !== "success") return;
    const params = new URLSearchParams(res.url.split("#")[1] ?? res.url.split("?")[1] ?? "");
    const access_token = params.get("access_token"), refresh_token = params.get("refresh_token");
    if (access_token && refresh_token) await c.auth.setSession({ access_token, refresh_token });
    else if (params.get("code")) await c.auth.exchangeCodeForSession(params.get("code")!);
  };

  const field = { flexDirection: "row" as const, alignItems: "center" as const, gap: 12, backgroundColor: t.surface, borderWidth: 1, borderColor: t.line, borderRadius: 18, paddingHorizontal: 16, height: 58 };
  const input = { flex: 1, color: t.ink, fontSize: 17, ...FONT.body, height: "100%" as const, outlineWidth: 0 };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: insets.top + 36, paddingBottom: insets.bottom + 24 }}>
        {sent && (
          <Pressable onPress={() => { tap(); setSent(false); setCode(""); setMsg(""); }} hitSlop={12} style={{ position: "absolute", top: insets.top + 12, left: 20 }}>
            <Icon name="back" color={t.ink} />
          </Pressable>
        )}

        {/* Logo tile */}
        <View style={{ alignSelf: "center", width: 104, height: 104, borderRadius: 30, backgroundColor: t.surface, borderWidth: 1, borderColor: t.line, alignItems: "center", justifyContent: "center", boxShadow: `0 18px 48px ${withAlpha(t.brand, 0.35)}` }}>
          <View style={{ width: 62, height: 62, borderRadius: 18, backgroundColor: t.brand, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ ...FONT.bodyBold, fontSize: 22, color: t.onBrand, letterSpacing: -0.5 }}>TK</Text>
          </View>
        </View>

        {!sent ? (
          <View style={{ marginTop: 28, gap: 22 }}>
            <View style={{ alignItems: "center", gap: 6 }}>
              <Text style={{ ...FONT.bodyBold, fontSize: 30, color: t.ink, letterSpacing: -0.5 }}>Welcome to {APP.name}</Text>
              <Text style={{ ...FONT.body, fontSize: 16, color: t.muted }}>Sign in or create your account</Text>
            </View>

            {/* Phone / Email switch */}
            <View style={{ flexDirection: "row", backgroundColor: t.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: t.line }}>
              {(["phone", "email"] as const).map((m) => (
                <Pressable key={m} onPress={() => { tap(); setMode(m); setMsg(""); }} style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center", backgroundColor: mode === m ? t.surface2 : "transparent" }}>
                  <Text style={{ ...FONT.bodySemi, fontSize: 15, color: mode === m ? t.ink : t.muted }}>{m === "phone" ? "Phone number" : "Email"}</Text>
                </Pressable>
              ))}
            </View>

            {mode === "phone" ? (
              <View style={field}>
                <CountryPicker value={country} onChange={setCountry} label="Country code" trigger={(open) => (
                  <Pressable onPress={open} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingRight: 10, borderRightWidth: 1, borderRightColor: t.line, height: 30 }}>
                    <Text style={{ fontSize: 20 }}>{flag(country)}</Text>
                    <Text style={{ ...FONT.bodySemi, fontSize: 16, color: t.ink }}>+{dial}</Text>
                  </Pressable>
                )} />
                <TextInput value={phone} onChangeText={setPhone} placeholder="712 345 678" placeholderTextColor={t.muted} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" style={input} />
                <Icon name="phone" color={t.muted} />
              </View>
            ) : (
              <View style={field}>
                <Icon name="mail" color={t.muted} />
                <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={t.muted} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" style={input} />
              </View>
            )}

            <PrimaryButton label={cloudEnabled ? "Continue" : "Get started"} busy={busy} disabled={cloudEnabled && !valid} onPress={send} />
            {msg ? <Text style={{ ...FONT.body, fontSize: 14, color: t.stop, textAlign: "center" }}>{msg}</Text> : null}
            {!cloudEnabled && <Text style={{ ...FONT.body, fontSize: 13, color: t.muted, textAlign: "center" }}>Accounts open soon. Until then, your trips are saved on this phone.</Text>}

            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
              <Text style={{ ...FONT.bodyMedium, fontSize: 13, color: t.muted }}>or continue with</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
            </View>
            <View style={{ flexDirection: "row", justifyContent: "center", gap: 16 }}>
              <Social name="apple" label="Continue with Apple" onPress={() => oauth("apple")} />
              <Social name="google" label="Continue with Google" onPress={() => oauth("google")} />
            </View>
          </View>
        ) : (
          <View style={{ marginTop: 28, gap: 22 }}>
            <View style={{ alignItems: "center", gap: 6 }}>
              <Text style={{ ...FONT.bodyBold, fontSize: 30, color: t.ink, letterSpacing: -0.5 }}>Verify code</Text>
              <Text style={{ ...FONT.body, fontSize: 16, color: t.muted, textAlign: "center" }}>Enter the 6-digit code we sent to{"\n"}<Text style={{ color: t.ink, ...FONT.bodySemi }}>{mode === "phone" ? fullPhone : email.trim()}</Text></Text>
            </View>
            <Pressable onPress={() => codeRef.current?.focus()} style={{ flexDirection: "row", justifyContent: "center", gap: 10 }}>
              {Array.from({ length: 6 }, (_, i) => (
                <View key={i} style={{ width: 48, height: 58, borderRadius: 14, borderWidth: 1.5, borderColor: i === code.length ? t.brandText : t.line, backgroundColor: t.surface, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ ...FONT.bodySemi, fontSize: 24, color: t.ink }}>{code[i] ?? ""}</Text>
                </View>
              ))}
            </Pressable>
            <TextInput ref={codeRef} value={code} onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6}
              style={{ position: "absolute", opacity: 0, height: 1, width: 1 }} />
            <PrimaryButton label="Verify" busy={busy} disabled={code.length < 6} onPress={verify} />
            {msg ? <Text style={{ ...FONT.body, fontSize: 14, color: t.stop, textAlign: "center" }}>{msg}</Text> : null}
            <Pressable onPress={send} style={{ alignSelf: "center" }}>
              <Text style={{ ...FONT.body, fontSize: 15, color: t.muted }}>Didn&apos;t get it? <Text style={{ ...FONT.bodySemi, color: t.brandText }}>Resend code</Text></Text>
            </Pressable>
          </View>
        )}

        <View style={{ flex: 1, minHeight: 24 }} />
        {cloudEnabled && !sent && (
          <Pressable onPress={() => { tap(); continueAsGuest(); }} style={{ alignSelf: "center", paddingVertical: 8 }}>
            <Text style={{ ...FONT.body, fontSize: 15, color: t.muted }}>Just looking? <Text style={{ ...FONT.bodySemi, color: t.ink }}>Try it without an account</Text></Text>
          </Pressable>
        )}
        <Text style={{ ...FONT.body, fontSize: 12, color: t.muted, textAlign: "center", marginTop: 8 }}>By continuing you agree to our Terms and Privacy Policy.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function PrimaryButton({ label, onPress, busy, disabled }: { label: string; onPress: () => void; busy?: boolean; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" disabled={disabled || busy} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => ({ height: 58, borderRadius: 18, backgroundColor: t.brand, flexDirection: "row", alignItems: "center", justifyContent: "center", opacity: disabled ? 0.45 : pressed ? 0.88 : 1, boxShadow: `0 14px 34px ${withAlpha(t.brand, 0.45)}` })}>
      <Text style={{ ...FONT.bodySemi, fontSize: 17, color: t.onBrand }}>{busy ? "Please wait…" : label}</Text>
      <View style={{ position: "absolute", right: 8, width: 42, height: 42, borderRadius: 14, backgroundColor: withAlpha("#ffffff", 0.16), alignItems: "center", justifyContent: "center" }}>
        <Icon name="arrow" color={t.onBrand} size={20} />
      </View>
    </Pressable>
  );
}

function Social({ name, label, onPress }: { name: IconName; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => ({ width: 64, height: 64, borderRadius: 20, backgroundColor: t.surface, borderWidth: 1, borderColor: t.line, alignItems: "center", justifyContent: "center", transform: [{ scale: pressed ? 0.95 : 1 }] })}>
      <Icon name={name} color={t.ink} size={26} />
    </Pressable>
  );
}
