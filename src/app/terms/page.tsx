import type { Metadata } from "next";
import { APP } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of use", description: `The rules for using ${APP.name}.` };

const UPDATED = "11 December 2026";
const SECTIONS: [string, string][] = [
  ["Using the app", `By using ${APP.name} you agree to these terms and our privacy policy. You must be at least 13, and under 18 only with a parent or guardian. Keep your sign-in codes private; you're responsible for what happens in your account.`],
  ["Travel and visa information is not advice", `${APP.name} gives general information about entry rules, costs and places. Rules change and only governments decide on visas. We're not a government agency, law firm, visa agent or travel agent, and we don't submit applications or make bookings. Always confirm requirements with the embassy or official website before you book or travel.`],
  [`${APP.assistant}, our AI assistant`, `${APP.assistant} uses AI and can be wrong. Check anything important, especially visas, health requirements and prices. Don't share passport numbers, bank details or passwords in chats.`],
  [`${APP.assistant} limits and passes`, `${APP.assistant} is free for a few questions, trip plans and trip chat replies a day. An ${APP.assistant} pass gives many more for the number of days shown when you buy it, up to a fair-use limit each day. A pass is paid once, doesn't renew by itself and is tied to your account. [Refund terms to confirm with a lawyer.]`],
  ["Group money", `The group pot and Split only keep a record of who paid what. ${APP.name} doesn't hold, send or receive money. Payments happen directly between people (for example by M-Pesa or bank transfer) and are their responsibility.`],
  ["Company retreats", `If you organise a retreat for a company, you confirm you're allowed to add your colleagues and their details, and you'll only use them to run the retreat. Visa support letters are templates: the company must check, sign and stand behind anything it sends to an embassy.`],
  ["Safety features", `Check-ins and emergency numbers help, but they don't replace emergency services. In an emergency, call the local emergency number. Emergency numbers can change; check them when you arrive.`],
  ["What you post", `You own what you post (plans, photos, tips, signatures). You give us permission to show it to the people you share it with, and in the community if you post there. Don't post anything illegal, hateful, misleading, or other people's personal details. You can report any post or reply and block anyone, and we review reports within 24 hours. We can remove content and close accounts that break these rules.`],
  ["Partner links", `Some links to hotels, flights or insurance are affiliate links. We may earn a commission if you book, at no extra cost to you. Bookings are between you and that company.`],
  ["Availability and changes", `We work to keep ${APP.name} running and accurate, but it's provided as it is and may sometimes be unavailable. We may change features. We'll update these terms when needed and show the date below.`],
  ["Liability", `As far as the law allows, we're not responsible for losses caused by relying on information in the app, by third-party services, or by travel decisions. Nothing in these terms limits rights you have under consumer law.`],
  ["Ending", `You can stop using ${APP.name} and delete your account at any time. We can suspend accounts that misuse the service.`],
  ["Law", `These terms are governed by the laws of Kenya, unless the law where you live says otherwise. [To confirm with a lawyer once the business is registered.]`],
];

export default function Terms() {
  return (
    <div className="stack-lg fade-in" style={{ maxWidth: 800 }}>
      <h1 style={{ fontSize: "clamp(1.6rem,4vw,2.4rem)" }}>Terms of use</h1>
      <p className="note">Draft for legal review. Have it checked by a lawyer before launch.</p>
      {SECTIONS.map(([t, d]) => <section key={t} className="card"><h3>{t}</h3><p className="muted">{d}</p></section>)}
      <p className="muted">Last updated {UPDATED}.</p>
    </div>
  );
}
