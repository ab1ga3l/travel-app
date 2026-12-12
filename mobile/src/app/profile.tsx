// Profile: your picture (photo or animated emoji), name and stats, then tidy sections you can edit in place.
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { Alert, Linking, Modal, Platform, Pressable, Switch, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionRow } from "@/components/ActionRow";
import { AVATAR_EMOJI, Avatar } from "@/components/Avatar";
import { ModePicker, modeOf } from "@/components/ModePicker";
import { PassportPage, Stamps } from "@/components/PassportPage";
import { CountryPicker } from "@/components/CountryPicker";
import { CurrencyPicker } from "@/components/CurrencyPicker";
import { Button, Chip, Muted, Row, Screen, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { API_URL, apiReady, authHeaders, cloudEnabled, LIVE_SITE, sb } from "@/lib/supabase";
import { allowNudges, clearNudges, nudgesSupported } from "@/lib/nudges";
import { LANG_NAME, NUDGE_LANGS, nudgeLang } from "@/lib/nudgeCopy";
import { HOLIDAY_NAME, HOLIDAYS, holidaysFor } from "@/lib/holidays";
import { travelStreak } from "@/shared/badges";
import { currencyOf } from "@/shared/geo";
import { APP, ASSISTANT_STYLES, VIBE_PICKS, fromPicks, picksFrom } from "@/shared/site";
import { flag, nameOf } from "@/shared/world";
import { FONT, R, useTheme } from "@/theme";

export default function Profile() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { profile, places, tripDocs, session, saveProfile, signOut, resetDevice, exitGuest } = useApp();
  const [sheet, setSheet] = useState(false);
  const [name, setName] = useState(profile?.name ?? "");
  const [employer, setEmployer] = useState(profile?.employer ?? "");
  const [customVibe, setCustomVibe] = useState(profile?.customVibe ?? "");
  const [nudgeMsg, setNudgeMsg] = useState("");
  const [deleting, setDeleting] = useState(false);
  if (!profile) return null;
  const picks = profile.picks ?? picksFrom(profile.vibes, profile.interests);
  const beenList = Array.from(new Set(places.filter((p) => p.status === "been").map((p) => p.country)));
  const streak = travelStreak(places);
  const toggle = (id: string) => {
    const next = picks.includes(id) ? picks.filter((x) => x !== id) : [...picks, id];
    if (next.length) saveProfile({ ...profile, picks: next, ...fromPicks(next) });
  };
  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: "images", allowsEditing: true, aspect: [1, 1], quality: 0.5 });
    if (!res.canceled && res.assets[0]) { saveProfile({ ...profile, avatar: res.assets[0].uri }); setSheet(false); }
  };
  const reset = () => {
    if (Platform.OS === "web") { resetDevice(); return; }
    Alert.alert("Clear this phone?", "Your profile, trips and map on this phone will be deleted.", [{ text: "Cancel", style: "cancel" }, { text: "Clear", style: "destructive", onPress: resetDevice }]);
  };

  const setNudges = async (on: boolean) => {
    setNudgeMsg("");
    if (!on) { await clearNudges(); saveProfile({ ...profile, nudges: false }); return; }
    if (await allowNudges()) saveProfile({ ...profile, nudges: true });
    else setNudgeMsg("Notifications are off for Tokende. Turn them on in your phone's Settings, then try again.");
  };
  const deleteAccount = async () => {
    if (!apiReady) return Alert.alert("Couldn't delete your account", "Please try again when you're online.");
    setDeleting(true);
    try {
      const r = await fetch(`${API_URL}/api/account`, { method: "DELETE", headers: await authHeaders() });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setDeleting(false); return Alert.alert("Couldn't delete your account", j.error ?? "Please try again."); }
      await sb()?.auth.signOut({ scope: "local" }).catch(() => {});
      await clearNudges().catch(() => {});
      resetDevice();
    } catch { setDeleting(false); Alert.alert("Couldn't reach the server", "Check your connection and try again."); }
  };
  const confirmDelete = () => {
    const text = "Your profile, map, posts and replies are deleted, and group trips you organise are deleted for everyone in them. This can't be undone.";
    if (Platform.OS === "web") { if (typeof window !== "undefined" && window.confirm(`Delete your account for good?\n\n${text}`)) deleteAccount(); return; }
    Alert.alert("Delete your account for good?", text, [{ text: "Cancel", style: "cancel" }, { text: "Delete account", style: "destructive", onPress: deleteAccount }]);
  };

  return (
    <Screen header padBottom={60}>
      <PassportPage profile={profile} been={beenList.length} trips={tripDocs.length} onPhoto={() => { tap(); setSheet(true); }} />
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ ...FONT.bodyBold, fontSize: 18, color: t.ink }}>Stamps</Text>
          {streak > 0 && <Muted style={{ fontSize: 13 }}>🔥 {streak} {streak === 1 ? "year" : "years"} in a row</Muted>}
        </View>
        <Stamps codes={beenList} onPress={() => router.push("/map")} />
      </View>

      <Group title="How you use Tokende">
        <ModePicker value={modeOf(profile)} onChange={(mode) => saveProfile({ ...profile, mode, usesTeams: mode === "teams" })} />
        {profile.mode === "teams" && (
          <View style={{ gap: 6 }}>
            <Muted style={{ fontSize: 13 }}>Your company</Muted>
            <TextInput value={employer} onChangeText={setEmployer} onBlur={() => saveProfile({ ...profile, employer: employer.trim() || undefined })} placeholder="e.g. Attention Media" placeholderTextColor={t.muted}
              style={{ backgroundColor: t.surface2, borderRadius: R.sm, borderWidth: 1, borderColor: t.line, color: t.ink, ...FONT.body, fontSize: 16, paddingHorizontal: 14, paddingVertical: 12, outlineWidth: 0 }} />
          </View>
        )}
      </Group>

      <Group title="About you">
        <View style={{ gap: 6 }}>
          <Muted style={{ fontSize: 13 }}>Full name</Muted>
          <TextInput value={name} onChangeText={setName} onBlur={() => name.trim() && saveProfile({ ...profile, name: name.trim() })} placeholder="Your full name" placeholderTextColor={t.muted}
            style={{ backgroundColor: t.surface2, borderRadius: R.sm, borderWidth: 1, borderColor: t.line, color: t.ink, ...FONT.body, fontSize: 16, paddingHorizontal: 14, paddingVertical: 12, outlineWidth: 0 }} />
        </View>
        <CountryPicker label="Passport" value={profile.passport} onChange={(passport) => saveProfile({ ...profile, passport })} />
        <CountryPicker label="Where you live" value={profile.home ?? profile.passport} onChange={(home) => saveProfile({ ...profile, home })} />
        <CurrencyPicker label="Currency" value={profile.currency ?? currencyOf(profile.home ?? profile.passport)} onChange={(c) => saveProfile({ ...profile, currency: c })} />
      </Group>

      <Group title="Your vibe">
        <Row gap={6} wrap>{VIBE_PICKS.map((v) => <Chip key={v.id} label={`${v.emoji} ${v.label}`} on={picks.includes(v.id)} onPress={() => toggle(v.id)} />)}</Row>
        <View style={{ gap: 6 }}>
          <Muted style={{ fontSize: 13 }}>Other (your own words)</Muted>
          <TextInput value={customVibe} onChangeText={setCustomVibe} onBlur={() => saveProfile({ ...profile, customVibe: customVibe.trim() || undefined })} placeholder="e.g. jazz bars, birdwatching" placeholderTextColor={t.muted} maxLength={80}
            style={{ backgroundColor: t.surface2, borderRadius: R.sm, borderWidth: 1, borderColor: t.line, color: t.ink, ...FONT.body, fontSize: 16, paddingHorizontal: 14, paddingVertical: 12, outlineWidth: 0 }} />
        </View>
      </Group>

      <Group title={`How ${APP.assistant} talks to you`}>
        <View style={{ flexDirection: "row", backgroundColor: t.surface2, borderRadius: 12, padding: 4 }}>
          {ASSISTANT_STYLES.map((s) => {
            const on = (profile.assistantStyle ?? "warm") === s.id;
            return (
              <Pressable key={s.id} onPress={() => { tap(); saveProfile({ ...profile, assistantStyle: s.id }); }} style={{ flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: "center", backgroundColor: on ? t.surface : "transparent" }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 13, color: on ? t.ink : t.muted }}>{s.emoji} {s.label.split(" ")[0]}</Text>
              </Pressable>
            );
          })}
        </View>
        <Muted style={{ fontSize: 13 }}>{ASSISTANT_STYLES.find((s) => s.id === (profile.assistantStyle ?? "warm"))?.hint}</Muted>
      </Group>

      <Group title="Privacy">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 16, color: t.ink }}>&quot;Been there&quot; badge</Text>
            <Muted style={{ fontSize: 13 }}>Show the countries you&apos;ve visited on your community posts. Only your first name is shown.{!session ? " Needs an account." : ""}</Muted>
          </View>
          <Switch value={!!profile.publicMap} disabled={!session} onValueChange={(v) => saveProfile({ ...profile, publicMap: v })} trackColor={{ true: t.brand, false: t.line }} thumbColor="#fff" />
        </View>
      </Group>

      {nudgesSupported && (
        <Group title="Notifications">
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 16, color: t.ink }}>Travel nudges</Text>
              <Muted style={{ fontSize: 13 }}>A playful trip idea about once a week, monthly and holiday ideas like a baecation or a girls&apos; trip, and countdowns before your trips. They&apos;re made on your phone, so nothing about you is sent anywhere.</Muted>
            </View>
            <Switch value={!!profile.nudges} onValueChange={setNudges} trackColor={{ true: t.brand, false: t.line }} thumbColor="#fff" />
          </View>
          {profile.nudges ? (
            <View style={{ gap: 8 }}>
              <Muted style={{ fontSize: 13 }}>Language: {LANG_NAME[nudgeLang(profile.home ?? profile.passport, profile.nudgeLang)]}{!profile.nudgeLang || profile.nudgeLang === "local" ? " (from your phone and country)" : ""}</Muted>
              <Row gap={6} wrap>
                <Chip label="Automatic" on={!profile.nudgeLang || profile.nudgeLang === "local"} onPress={() => saveProfile({ ...profile, nudgeLang: "local" })} />
                {NUDGE_LANGS.map((l) => <Chip key={l} label={LANG_NAME[l]} on={profile.nudgeLang === l} onPress={() => saveProfile({ ...profile, nudgeLang: l })} />)}
              </Row>
              <Muted style={{ fontSize: 13, paddingTop: 6 }}>Holidays you celebrate. You get a nudge about two weeks before each one.{profile.holidays ? "" : holidaysFor(profile.home ?? profile.passport).length ? ` Picked for ${nameOf(profile.home ?? profile.passport)}; tap to change.` : " Tap any you celebrate."}</Muted>
              <Row gap={6} wrap>
                {HOLIDAYS.map((h) => {
                  const mine = holidaysFor(profile.home ?? profile.passport, profile.holidays);
                  const on = mine.includes(h.id);
                  return <Chip key={h.id} label={`${h.emoji} ${HOLIDAY_NAME.en[h.id]}`} on={on} onPress={() => saveProfile({ ...profile, holidays: on ? mine.filter((x) => x !== h.id) : [...mine, h.id] })} />;
                })}
                {profile.holidays ? <Chip label="Reset to my country" onPress={() => saveProfile({ ...profile, holidays: undefined })} /> : null}
              </Row>
            </View>
          ) : null}
          {nudgeMsg ? <Muted style={{ fontSize: 13, color: t.stop }}>{nudgeMsg}</Muted> : null}
        </Group>
      )}

      <View style={{ gap: 10 }}>
        <ActionRow icon="lock" title="Safety check-in" sub="Tell someone you arrived safely" onPress={() => router.push("/safety")} />
        <ActionRow icon="chat" title="Community" sub="Ask people who've been there" onPress={() => router.push("/community")} />
      </View>

      <Group title="Account">
        {!cloudEnabled ? <Muted>Accounts open soon. Until then, everything is saved on this phone.</Muted>
          : session ? <><Muted>Signed in as {session.user.email ?? session.user.phone}</Muted><Button label="Sign out" kind="ghost" small onPress={signOut} /></>
          : <><Muted>You&apos;re using {APP.name} as a guest. Create a free account to sync trips and invite friends.</Muted><Button label="Create account or log in" small onPress={exitGuest} /></>}
        <Row gap={16}>
          <Pressable onPress={() => Linking.openURL(`${LIVE_SITE}/privacy`)}><Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>Privacy policy</Text></Pressable>
          <Pressable onPress={() => Linking.openURL(`${LIVE_SITE}/terms`)}><Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>Terms of use</Text></Pressable>
        </Row>
        <Button label="Clear this phone" kind="danger" small onPress={reset} />
        {cloudEnabled && session ? <Button label={deleting ? "Deleting…" : "Delete my account"} kind="danger" small busy={deleting} disabled={deleting} onPress={confirmDelete} /> : null}
      </Group>

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }} onPress={() => setSheet(false)} />
        <View style={{ backgroundColor: t.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: insets.bottom + 20, gap: 16 }}>
          <View style={{ alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: t.lineStrong }} />
          <Text style={{ ...FONT.bodyBold, fontSize: 20, color: t.ink }}>Profile picture</Text>
          <Button label="Choose a photo" onPress={pickPhoto} style={{ alignSelf: "stretch" }} />
          <Muted>Or pick an animated avatar</Muted>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {AVATAR_EMOJI.map((e) => (
              <Pressable key={e} onPress={() => { tap(); saveProfile({ ...profile, avatarEmoji: e, avatar: undefined }); setSheet(false); }}
                style={{ width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", backgroundColor: profile.avatarEmoji === e && !profile.avatar ? t.brand : t.surface2 }}>
                <Text style={{ fontSize: 28 }}>{e}</Text>
              </Pressable>
            ))}
          </View>
          {(profile.avatar || profile.avatarEmoji) && <Button label="Remove picture" kind="ghost" small onPress={() => { saveProfile({ ...profile, avatar: undefined, avatarEmoji: undefined }); setSheet(false); }} />}
        </View>
      </Modal>
    </Screen>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.muted, paddingLeft: 4 }}>{title}</Text>
      <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 16, gap: 14 }}>{children}</View>
    </View>
  );
}
