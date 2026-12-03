import type { Metadata } from "next";
import { APP } from "@/lib/site";

export const metadata: Metadata = {
  title: `${APP.name}: trips and retreats, built for African passports`,
  description: "Know where your passport can go, plan trips with your people, and run company retreats: visas, group plans, a shared pot, safety check-ins and your world map.",
};

const FEATURES: [string, string, string, string][] = [
  ["visa", "Know where your passport can go", "Pick a destination and the answer lands as a stamp: visa-free, on arrival, eVisa or embassy, with the documents to bring and a checklist to tick.", "Passport control: Kenya to France, visa required"],
  ["pass", "Plan it with your people", "Describe a trip and Aviora builds the plan. Friends join with a code. Every trip is a boarding pass with the countdown, the crew and the pot.", "A trip shown as a boarding pass"],
  ["page", "Remember it", "Every trip becomes a passport page with its stamp, your photos and your friends' signatures, ready to share.", "A trip's passport page with a signature"],
  ["team", "Run company retreats", "Switch to Teams: attendees from a spreadsheet, visas for every passport, rooms, budget, announcements and duty of care.", "The company retreat dashboard"],
];

export default function Landing() {
  return (
    <div className="stack-lg fade-in landing">
      <section className="landing-hero">
        <div className="stack" style={{ gap: 14 }}>
          <span className="eyebrow">Built for African passports</span>
          <h1>Plan trips that actually happen.</h1>
          <p className="muted" style={{ fontSize: "1.12rem", maxWidth: 560 }}>
            Visas for your passport, plans with your people, a shared pot, safety check-ins and a map of everywhere you&apos;ve been. For your own trips and for your team&apos;s retreats.
          </p>
          <div className="row" style={{ gap: 12 }}>
            <a className="btn btn-sun" href="/app">Open the app</a>
            <a className="btn btn-ghost" href="/teams">For teams</a>
          </div>
          <p className="muted" style={{ fontSize: "0.9rem" }}>Free. Works in your phone&apos;s browser today; iPhone and Android apps are on the way.</p>
        </div>
        <img className="phone-shot" src="/landing/home.jpg" alt="The app's home screen with an evening sky over Kilimanjaro" width={600} height={1022} />
      </section>

      {FEATURES.map(([img, title, text, alt], i) => (
        <section key={img} className={`landing-feature${i % 2 ? " flip" : ""}`}>
          <img className="phone-shot" src={`/landing/${img}.jpg`} alt={alt} width={600} height={1022} loading="lazy" />
          <div className="stack" style={{ gap: 10 }}>
            <h2>{title}</h2>
            <p className="muted" style={{ fontSize: "1.05rem" }}>{text}</p>
          </div>
        </section>
      ))}

      <section className="grid-2">
        <a className="card" href="/visa"><h3>Check a visa →</h3><p className="muted">Any passport to any country, with fees, documents and official links.</p></a>
        <a className="card" href="/discover"><h3>Country guides →</h3><p className="muted">When to go, what a day costs, where to stay and hidden gems.</p></a>
      </section>

      <section className="card stack" style={{ alignItems: "flex-start" }}>
        <h2>Ready when you are</h2>
        <p className="muted">Open {APP.name} on your phone. Add it to your home screen and it works like an app.</p>
        <a className="btn btn-sun" href="/app">Open the app</a>
      </section>
    </div>
  );
}
