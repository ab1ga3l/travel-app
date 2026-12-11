import type { Metadata } from "next";
import { APP } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy", description: `How ${APP.name} collects, uses and protects your personal data.` };

const UPDATED = "11 December 2026";
const contact = APP.contactEmail ? <>email <strong style={{ userSelect: "all" }}>{APP.contactEmail}</strong></> : <>use the contact details on this website (being set up)</>;

const SECTIONS: [string, React.ReactNode][] = [
  ["Who we are", <>{APP.name} is a travel app for planning personal trips and company retreats. In this policy, &quot;we&quot; means the business that runs {APP.name}. Where Kenyan law applies, we follow the Data Protection Act, 2019 and its regulations.</>],
  ["What we collect", <ul className="list">
    <li><strong>Account:</strong> your email address or phone number, used to send sign-in codes.</li>
    <li><strong>Profile:</strong> your name, the country of your passport, where you live, your currency, your travel interests and, if you choose, a profile picture.</li>
    <li><strong>Trips:</strong> destinations, dates, plans, flights and stays you add, votes, the group pot and shared expenses, chat messages, photos and signatures on trip pages, and safety check-ins you choose to send.</li>
    <li><strong>Company retreats:</strong> details an organiser or attendee adds: work email, team, attendance status, passport expiry date, emergency contact, room, dietary needs and T-shirt size. <strong>We never ask for or store passport numbers.</strong></li>
    <li><strong>Messages to {APP.assistant}:</strong> what you type to our AI assistant, and the trip details needed to answer.</li>
    <li><strong>{APP.assistant} pass:</strong> if you buy one, the payment reference, amount and when your pass ends. Paystack handles the payment; we never see your card details or M-Pesa PIN.</li>
    <li><strong>Usage counts:</strong> how many times a day you, or your network address if you&apos;re signed out, used {APP.assistant}, to apply the free daily limit. We keep these for up to 30 days.</li>
    <li><strong>Reports and blocks:</strong> posts or replies you report, and people you block.</li>
    <li><strong>Basic technical data:</strong> needed to run the service securely, such as error logs.</li>
  </ul>],
  ["What we don't do", <ul className="list"><li>We don&apos;t sell your personal data.</li><li>We don&apos;t track your location. Check-ins only share where you are if you type it.</li><li>We don&apos;t show your trips or details to anyone outside the trip, unless you make your map public.</li></ul>],
  ["Without an account", <>If you use {APP.name} without an account, your profile, trips and photos are stored only on your device. Clearing the app or the browser data deletes them.</>],
  ["Why we use your data", <ul className="list">
    <li>To provide the app: show visa requirements for your passport, build and share trips, and keep the group in sync (performance of our agreement with you).</li>
    <li>To answer you with {APP.assistant} (your request, and our agreement with you).</li>
    <li>For company retreats, to help the organiser run the retreat and look after attendees (the company&apos;s instructions; see below).</li>
    <li>Dietary needs can reveal health or religious information. We only store them if you enter them, and only to share with the retreat organiser (your consent).</li>
    <li>To keep the service secure and fix problems (our legitimate interests).</li>
  </ul>],
  ["Company retreats: who is responsible", <>When a company uses {APP.name} to run a retreat, the company decides what attendee data is collected and why, so it is the data controller for that data and we process it on its behalf. Only the retreat&apos;s organisers can see attendees&apos; details, and exports never include passport numbers. Attendees can ask their employer, or us, to correct or delete their details.</>],
  ["Who we share data with", <ul className="list">
    <li><strong>People on your trip</strong> see the trip, and organisers see attendee details for company retreats.</li>
    <li><strong>Service providers</strong> that run the app for us: database and sign-in hosting (Supabase, servers in the EU), website hosting (Vercel), and the AI model behind {APP.assistant} (Anthropic). They may only use the data to provide their service to us.</li>
    <li><strong>Paystack</strong> processes payments for the {APP.assistant} pass.</li>
    <li><strong>When the law requires it</strong>, or to protect someone&apos;s safety.</li>
    <li>Links to booking sites, WhatsApp or maps open those services, which have their own privacy policies.</li>
  </ul>],
  ["Transfers outside Kenya", <>Some providers store data outside Kenya (for example in the EU or the US). We use providers with appropriate safeguards, as required by the Data Protection Act.</>],
  ["How long we keep it", <>You can delete your account at any time in Profile → Account. We keep your account data while you have an account. Trips are kept until their owner deletes them. When you delete your account we delete your personal data within 30 days, except where the law requires us to keep it longer.</>],
  ["Your rights", <>You can ask to see the data we hold about you, correct it, delete it, object to how we use it, or get a copy to take elsewhere. You can withdraw consent at any time. To do any of this, {contact}. If you are unhappy with our answer, you can complain to Kenya&apos;s Office of the Data Protection Commissioner (ODPC).</>],
  ["Security", <>Data is encrypted in transit, access to trips is limited to their members, and organiser-only details are protected by access rules in our database. No system is perfectly secure, so please don&apos;t share passwords or put sensitive data in chats.</>],
  ["Children", <>{APP.name} is not for children under 13. Travellers under 18 should use it with a parent or guardian.</>],
  ["Changes", <>We&apos;ll update this page when things change and show the date below. For big changes we&apos;ll tell you in the app.</>],
];

export default function Privacy() {
  return (
    <div className="stack-lg fade-in" style={{ maxWidth: 800 }}>
      <h1 style={{ fontSize: "clamp(1.6rem,4vw,2.4rem)" }}>Privacy policy</h1>
      <p className="note">Draft for legal review. Have it checked by a lawyer before launch, and register with the ODPC if required.</p>
      {SECTIONS.map(([t, d]) => <section key={t} className="card"><h3>{t}</h3><div className="muted">{d}</div></section>)}
      <p className="muted">Last updated {UPDATED}.</p>
    </div>
  );
}
