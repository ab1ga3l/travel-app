// Step 1: sign in or create an account. Google first, or a 6-digit code by email (Apple too on iPhone).
// Nobody gets stuck: if a method fails we say why and offer the others, and "Continue without an account"
// is always there. Phone (SMS) sign-in returns when an SMS provider is set up (EXPO_PUBLIC_PHONE_LOGIN=1).
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CountryPicker } from "@/components/CountryPicker";
import { Icon, type IconName } from "@/components/Icon";
import { tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { cloudEnabled, sb } from "@/lib/supabase";
import { APP } from "@/shared/site";
import { flag } from "@/shared/world";
import { FONT, useTheme, withAlpha } from "@/theme";

const PHONE_LOGIN = process.env.EXPO_PUBLIC_PHONE_LOGIN === "1";
const DIAL: Record<string, string> = {
  KE: "254", NG: "234", GH: "233", ZA: "27", UG: "256", TZ: "255", RW: "250", ET: "251", EG: "20", MA: "212", SN: "221", CM: "237",
  CI: "225", ZW: "263", ZM: "260", MW: "265", MZ: "258", BW: "267", NA: "264", GB: "44", US: "1", CA: "1", IN: "91", PK: "92",
  BD: "880", PH: "63", AE: "971", DE: "49", FR: "33", NL: "31", IT: "39", ES: "34", PT: "351", AU: "61", CN: "86", BR: "55",
};
type Provider = "google" | "apple";
const pname = (p: Provider) => (p === "google" ? "Google" : "Apple");

WebBrowser.maybeCompleteAuthSession();

export default function Auth() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { continueAsGuest } = useApp();
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [country, setCountry] = useState("KE");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState<"" | "code" | "verify" | Provider>("");
  const [msg, setMsg] = useState("");
  const [failed, setFailed] = useState<"" | "email" | "phone" | Provider>("");
  const codeRef = useRef<TextInputInstance>(null);

  const dial = DIAL[country] ?? "";
  const fullPhone = `+${dial}${phone.replace(/\D/g, "").replace(/^0+/, "")}`;
  const valid = mode === "phone" ? phone.replace(/\D/g, "").length >= 7 : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const fail = (what: typeof failed, text: string) => { setFailed(what); setMsg(text); };

  const send = async () => {
    const c = sb(); if (!c) return continueAsGuest();
    setBusy("code"); setMsg(""); setFailed("");
    try {
      const { error } = mode === "phone" ? await c.auth.signInWithOtp({ phone: fullPhone }) : await c.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
      if (error) {
        const limited = /rate|too many|seconds/i.test(error.message);
        fail(mode, limited ? "Too many codes were sent just now. Wait a minute, or continue with Google." : mode === "phone" ? "We couldn't text that number. Check it, or use Google or email." : "We couldn't email that address. Check it, or continue with Google.");
      } else { setSent(true); setTimeout(() => codeRef.current?.focus(), 300); }
    } catch { fail(mode, "We couldn't reach the server. Check your internet, or continue without an account for now."); }
    finally { setBusy(""); }
  };

  const verify = async () => {
    const c = sb(); if (!c) return;
    setBusy("verify"); setMsg("");
    try {
      const { error } = mode === "phone" ? await c.auth.verifyOtp({ phone: fullPhone, token: code, type: "sms" }) : await c.auth.verifyOtp({ email: email.trim(), token: code, type: "email" });
      if (error) setMsg(/expired/i.test(error.message) ? "That code has expired. Tap Resend for a new one." : "That code didn't work. Check it, or tap Resend.");
    } catch { setMsg("We couldn't reach the server. Check your internet and try again."); }
    finally { setBusy(""); }
  };

  const oauth = async (provider: Provider) => {
    const c = sb(); if (!c) return continueAsGuest();
    setBusy(provider); setMsg(""); setFailed("");
    try {
      if (Platform.OS === "web") {
        // In the browser, go to Google and come back to the app; the session is read from the address on return.
        const { error } = await c.auth.signInWithOAuth({ provider, options: { redirectTo: `${window.location.origin}/app` } });
        if (error) throw error;
        return; // the page is leaving for the provider
      }
      const redirectTo = Linking.createURL("/auth");
      const { data, error } = await c.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
      if (error || !data.url) throw error ?? new Error("no url");
      const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (res.type !== "success") { if (res.type !== "cancel" && res.type !== "dismiss") fail(provider, `${pname(provider)} sign-in didn't finish. Try again, or use your email.`); return; }
      const params = new URLSearchParams(res.url.split("#")[1] ?? res.url.split("?")[1] ?? "");
      const access_token = params.get("access_token"), refresh_token = params.get("refresh_token");
      if (access_token && refresh_token) await c.auth.setSession({ access_token, refresh_token });
      else if (params.get("code")) await c.auth.exchangeCodeForSession(params.get("code")!);
      else fail(provider, `${pname(provider)} didn't send us back a sign-in. Try again, or use your email.`);
    } catch {
      fail(provider, `${pname(provider)} sign-in isn't working right now. Use your email instead, or continue without an account.`);
    } finally { setBusy((b) => (b === provider ? "" : b)); }
  };

  const field = { flexDirection: "row" as const, alignItems: "center" as const, gap: 12, backgroundColor: t.surface, borderWidth: 1, borderColor: failed === mode ? t.stop : t.line, borderRadius: 18, paddingHorizontal: 16, height: 58 };
  const input = { flex: 1, color: t.ink, fontSize: 17, ...FONT.body, height: "100%" as const, outlineWidth: 0 };

  const Logo = (
    <View style={{ alignSelf: "center", width: 104, height: 104, borderRadius: 30, backgroundColor: t.surface, borderWidth: 1, borderColor: t.line, alignItems: "center", justifyContent: "center", boxShadow: `0 18px 48px ${withAlpha(t.brand, 0.35)}` }}>
      <View style={{ width: 62, height: 62, borderRadius: 18, backgroundColor: t.brand, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ ...FONT.bodyBold, fontSize: 22, color: t.onBrand, letterSpacing: -0.5 }}>TK</Text>
      </View>
    </View>
  );

  // Accounts aren't switched on yet: one honest button, no sign-in options that can't work.
  if (!cloudEnabled) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingHorizontal: 24, paddingTop: insets.top + 60, paddingBottom: insets.bottom + 24 }}>
        {Logo}
        <View style={{ marginTop: 28, alignItems: "center", gap: 8 }}>
          <Text style={{ ...FONT.bodyBold, fontSize: 30, color: t.ink, letterSpacing: -0.5, textAlign: "center" }}>Welcome to {APP.name}</Text>
          <Text style={{ ...FONT.body, fontSize: 16, lineHeight: 22, color: t.muted, textAlign: "center", maxWidth: 320 }}>Plan trips, check visas for your passport and keep a map of everywhere you&apos;ve been.</Text>
        </View>
        <View style={{ flex: 1 }} />
        <PrimaryButton label="Get started" onPress={continueAsGuest} />
        <Text style={{ ...FONT.body, fontSize: 13, lineHeight: 19, color: t.muted, textAlign: "center", marginTop: 14 }}>Sign-in with Google and email opens soon. Until then, everything you add is saved on this phone.</Text>
        <Text style={{ ...FONT.body, fontSize: 12, color: t.muted, textAlign: "center", marginTop: 10 }}>By continuing you agree to our Terms and Privacy Policy.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: insets.top + 36, paddingBottom: insets.bottom + 24 }}>
        {sent && (
          <Pressable onPress={() => { tap(); setSent(false); setCode(""); setMsg(""); }} hitSlop={12} accessibilityLabel="Back" style={{ position: "absolute", top: insets.top + 12, left: 20 }}>
            <Icon name="back" color={t.ink} />
          </Pressable>
        )}
        {Logo}

        {!sent ? (
          <View style={{ marginTop: 28, gap: 18 }}>
            <View style={{ alignItems: "center", gap: 6 }}>
              <Text style={{ ...FONT.bodyBold, fontSize: 30, color: t.ink, letterSpacing: -0.5 }}>Welcome to {APP.name}</Text>
              <Text style={{ ...FONT.body, fontSize: 16, color: t.muted }}>Sign in or create your account</Text>
            </View>

            {/* Social sign-in first: fastest, no codes */}
            <SocialButton name="google" label="Continue with Google" busy={busy === "google"} onPress={() => oauth("google")} highlight={failed === "email" || failed === "phone"} />
            {Platform.OS === "ios" && <SocialButton name="apple" label="Continue with Apple" busy={busy === "apple"} onPress={() => oauth("apple")} />}

            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
              <Text style={{ ...FONT.bodyMedium, fontSize: 13, color: t.muted }}>or get a code by {PHONE_LOGIN ? "email or text" : "email"}</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
            </View>

            {PHONE_LOGIN && (
              <View style={{ flexDirection: "row", backgroundColor: t.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: t.line }}>
                {(["email", "phone"] as const).map((m) => (
                  <Pressable key={m} onPress={() => { tap(); setMode(m); setMsg(""); setFailed(""); }} style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center", backgroundColor: mode === m ? t.surface2 : "transparent" }}>
                    <Text style={{ ...FONT.bodySemi, fontSize: 15, color: mode === m ? t.ink : t.muted }}>{m === "phone" ? "Phone number" : "Email"}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {mode === "phone" ? (
              <View style={field}>
                <CountryPicker value={country} onChange={setCountry} label="Country code" trigger={(open) => (
                  <Pressable onPress={open} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingRight: 10, borderRightWidth: 1, borderRightColor: t.line, height: 30 }}>
                    <Text style={{ fontSize: 20 }}>{flag(country)}</Text>
                    <Text style={{ ...FONT.bodySemi, fontSize: 16, color: t.ink }}>+{dial}</Text>
                  </Pressable>
                )} />
                <TextInput value={phone} onChangeText={(v) => { setPhone(v); setFailed(""); }} placeholder="712 345 678" placeholderTextColor={t.muted} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" style={input} />
              </View>
            ) : (
              <View style={field}>
                <Icon name="mail" color={t.muted} />
                <TextInput value={email} onChangeText={(v) => { setEmail(v); setFailed(""); }} onSubmitEditing={() => valid && send()} placeholder="you@example.com" placeholderTextColor={t.muted} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" returnKeyType="send" style={input} />
              </View>
            )}
            <PrimaryButton label="Send me a code" busy={busy === "code"} disabled={!valid || !!busy} onPress={send} />
            {msg ? <Text accessibilityRole="alert" style={{ ...FONT.body, fontSize: 14, lineHeight: 20, color: t.stop, textAlign: "center" }}>{msg}</Text> : null}
          </View>
        ) : (
          <View style={{ marginTop: 28, gap: 22 }}>
            <View style={{ alignItems: "center", gap: 6 }}>
              <Text style={{ ...FONT.bodyBold, fontSize: 30, color: t.ink, letterSpacing: -0.5 }}>Check your {mode === "phone" ? "messages" : "email"}</Text>
              <Text style={{ ...FONT.body, fontSize: 16, color: t.muted, textAlign: "center" }}>Enter the 6-digit code we sent to{"\n"}<Text style={{ color: t.ink, ...FONT.bodySemi }}>{mode === "phone" ? fullPhone : email.trim()}</Text></Text>
            </View>
            <Pressable onPress={() => codeRef.current?.focus()} style={{ flexDirection: "row", justifyContent: "center", gap: 10 }}>
              {Array.from({ length: 6 }, (_, i) => (
                <View key={i} style={{ width: 48, height: 58, borderRadius: 14, borderWidth: 1.5, borderColor: i === code.length ? t.brandText : t.line, backgroundColor: t.surface, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ ...FONT.bodySemi, fontSize: 24, color: t.ink }}>{code[i] ?? ""}</Text>
                </View>
              ))}
            </Pressable>
            <TextInput ref={codeRef} value={code} onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} accessibilityLabel="6-digit code"
              style={{ position: "absolute", opacity: 0, height: 1, width: 1 }} />
            <PrimaryButton label="Verify" busy={busy === "verify"} disabled={code.length < 6} onPress={verify} />
            {msg ? <Text accessibilityRole="alert" style={{ ...FONT.body, fontSize: 14, color: t.stop, textAlign: "center" }}>{msg}</Text> : null}
            <Pressable onPress={send} style={{ alignSelf: "center" }}>
              <Text style={{ ...FONT.body, fontSize: 15, color: t.muted }}>No code yet? Check spam, or <Text style={{ ...FONT.bodySemi, color: t.brandText }}>resend it</Text></Text>
            </Pressable>
            <Pressable onPress={() => { setSent(false); oauth("google"); }} style={{ alignSelf: "center" }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>Use Google instead</Text>
            </Pressable>
          </View>
        )}

        <View style={{ flex: 1, minHeight: 24 }} />
        <Pressable onPress={() => { tap(); continueAsGuest(); }} style={{ alignSelf: "center", paddingVertical: 10 }}>
          <Text style={{ ...FONT.body, fontSize: 15, color: t.muted, textAlign: "center" }}>{failed ? "Still stuck? " : "Just looking? "}<Text style={{ ...FONT.bodySemi, color: t.ink }}>Continue without an account</Text></Text>
        </Pressable>
        <Text style={{ ...FONT.body, fontSize: 12, color: t.muted, textAlign: "center", marginTop: 4 }}>By continuing you agree to our Terms and Privacy Policy.</Text>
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

function SocialButton({ name, label, onPress, busy, highlight }: { name: IconName; label: string; onPress: () => void; busy?: boolean; highlight?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={busy} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => ({ height: 56, borderRadius: 18, backgroundColor: "#ffffff", borderWidth: highlight ? 2 : 0, borderColor: t.brandText, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, opacity: pressed || busy ? 0.85 : 1 })}>
      <Icon name={name} color="#000000" size={22} />
      <Text style={{ ...FONT.bodySemi, fontSize: 16.5, color: "#000000" }}>{busy ? "Opening…" : label}</Text>
    </Pressable>
  );
}
