// After sign-in and the intro: about you → your vibe → "You're all set" with three ways to start.
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CountryPicker } from "@/components/CountryPicker";
import { CurrencyPicker } from "@/components/CurrencyPicker";
import { ActionRow } from "@/components/ActionRow";
import { ModePicker, modeOf } from "@/components/ModePicker";
import { Icon } from "@/components/Icon";
import { Button, Chip, Eyebrow, Field, H1, Hi, Label, Muted, Progress, Row, Screen, Tile } from "@/components/ui";
import { currencyOf } from "@/shared/geo";
import { VIBE_PICKS, fromPicks } from "@/shared/site";
import { flag, nameOf } from "@/shared/world";
import { useApp, type Profile } from "@/lib/store";
import { useTheme } from "@/theme";

const STEPS = ["About you", "Your vibe", "All set"];

export default function Setup() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { profile, saveProfile, session } = useApp();
  const [step, setStep] = useState(0);
  // The name from the account (Google gives a full name), so people don't type it twice.
  const meta = (session?.user.user_metadata ?? {}) as { full_name?: string; name?: string };
  const accountName = (meta.full_name || meta.name || "").trim();
  const [p, setP] = useState<Profile>(profile ?? { name: accountName, passport: "KE", vibes: [], interests: [], picks: [], budget: "comfy", company: "friends", pace: "balanced", assistantStyle: "warm" });
  const [abroad, setAbroad] = useState(!!profile?.home && profile.home !== profile.passport);
  const picks = p.picks ?? [];
  const home = abroad ? p.home ?? "GB" : p.passport;
  const currency = p.currency ?? currencyOf(home);
  const [other, setOther] = useState(!!profile?.customVibe);
  const can = step === 0 ? p.name.trim().length > 0 : step === 1 ? picks.length > 0 || !!p.customVibe?.trim() : true;
  const toggle = (id: string) => setP({ ...p, picks: picks.includes(id) ? picks.filter((x) => x !== id) : [...picks, id] });

  // Saving the profile opens the app on Home. Then, if they picked a next step, open it on top.
  const finish = (next?: "/trip/new" | "/join" | "/team/new") => {
    saveProfile({ ...p, ...fromPicks(picks), home, currency, onboarded: true, assistantNickname: undefined });
    setTimeout(() => {
      router.replace("/");
      if (next) setTimeout(() => router.push(next), 450);
    }, 0);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen padBottom={step === 2 ? 40 : 150}>
        <View style={{ gap: 10 }}>
          <Eyebrow>Step {step + 1} of {STEPS.length}</Eyebrow>
          <Progress value={((step + 1) / STEPS.length) * 100} />
        </View>

        {step === 0 && (
          <View style={{ gap: 18 }}>
            <H1>Who&apos;s <Hi>travelling?</Hi></H1>
            {session?.user.email ? <Muted>Signed in as {accountName ? `${accountName} (${session.user.email})` : session.user.email}</Muted> : null}
            <View style={{ gap: 8 }}>
              <Label>How will you use Tokende?</Label>
              <ModePicker value={modeOf(p)} onChange={(mode) => setP({ ...p, mode, usesTeams: mode === "teams" })} />
              <Muted style={{ fontSize: 13 }}>You can switch any time on Home or in Profile.</Muted>
            </View>
            {p.mode === "teams" && <Field label="Your company" value={p.employer ?? ""} onChangeText={(employer) => setP({ ...p, employer })} placeholder="e.g. Attention Media" maxLength={60} />}
            {!accountName && <Field label="Your full name" value={p.name} onChangeText={(name) => setP({ ...p, name })} placeholder="e.g. Amina Wanjiru" autoComplete="name" textContentType="name" autoCapitalize="words" maxLength={60} />}
            <CountryPicker label="Where are you from? (your passport)" value={p.passport} onChange={(passport) => setP({ ...p, passport, currency: undefined })} />
            <View style={{ gap: 8 }}>
              <Label>Where do you live now?</Label>
              <Row gap={8} wrap>
                <Chip label={`${flag(p.passport)} ${nameOf(p.passport)}`} on={!abroad} onPress={() => setAbroad(false)} />
                <Chip label="🌍 Somewhere else" on={abroad} onPress={() => setAbroad(true)} />
              </Row>
              {abroad && <CountryPicker value={p.home ?? "GB"} onChange={(h) => setP({ ...p, home: h, currency: undefined })} />}
            </View>
            <CurrencyPicker label="Your currency" value={currency} onChange={(c) => setP({ ...p, currency: c })} hint="Set from where you live. Prices and budgets show in this." />
          </View>
        )}

        {step === 1 && (
          <View style={{ gap: 14 }}>
            <H1>What&apos;s your <Hi>vibe?</Hi></H1>
            <Muted>Pick all that sound like you. We use them to match places to you.</Muted>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {VIBE_PICKS.map((v) => <Tile key={v.id} emoji={v.emoji} label={v.label} on={picks.includes(v.id)} onPress={() => toggle(v.id)} style={{ width: "31.6%", minHeight: 92 }} />)}
              <Tile emoji="✏️" label="Other" on={other} onPress={() => setOther(!other)} style={{ width: "31.6%", minHeight: 92 }} />
            </View>
            {other && <Field label="Your own" value={p.customVibe ?? ""} onChangeText={(customVibe) => setP({ ...p, customVibe })} placeholder="e.g. jazz bars, birdwatching, street art" maxLength={80} autoFocus />}
          </View>
        )}

        {step === 2 && (
          <View style={{ gap: 18 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: t.brand, alignItems: "center", justifyContent: "center" }}>
              <Icon name="check" color={t.onBrand} size={32} />
            </View>
            <H1>You&apos;re all set, {p.name.trim().split(" ")[0] || "traveller"}</H1>
            <Muted>What would you like to do first?</Muted>
            <View style={{ gap: 10 }}>
              {p.mode === "teams"
                ? <ActionRow icon="briefcase" title="Plan a company retreat" sub="Attendees, visas, budget and duty of care" primary onPress={() => finish("/team/new")} />
                : <ActionRow icon="aviora" title="Plan a trip" sub="Describe it and Aviora builds it" primary onPress={() => finish("/trip/new")} />}
              <ActionRow icon="key" title="Join a friend's trip" sub="Use the code they sent you" onPress={() => finish("/join")} />
              <ActionRow icon="home" title="Go to home" sub="See where your passport can take you" onPress={() => finish()} />
            </View>
          </View>
        )}
      </Screen>

      {step < STEPS.length - 1 && <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 18, paddingTop: 12, paddingBottom: insets.bottom + 14, backgroundColor: t.glass, borderTopWidth: 1, borderTopColor: t.line }}>
        <Button label="Back" kind="ghost" disabled={step === 0} onPress={() => setStep(step - 1)} />
        <Button label={step === 1 && (picks.length || p.customVibe?.trim()) ? `Continue · ${picks.length + (p.customVibe?.trim() ? 1 : 0)} picked` : "Continue"} disabled={!can} onPress={() => setStep(step + 1)} />
      </View>}
    </KeyboardAvoidingView>
  );
}
