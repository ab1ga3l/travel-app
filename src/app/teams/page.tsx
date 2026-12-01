import type { Metadata } from "next";
import { APP } from "@/lib/site";

export const metadata: Metadata = {
  title: "For teams",
  description: `Company retreats without the spreadsheets. ${APP.name} handles attendees, visas for every passport, flights, rooms, budget and duty of care.`,
};

const PAINS = [
  ["📋", "Chasing 40 people for details", "Everyone fills in one form: passport expiry, dietary needs, emergency contact. You see who's done."],
  ["🛂", "Visas for different passports", "Each attendee gets a dated checklist for their own passport, and you get a visa support letter for anyone who needs one."],
  ["✈️", "Flights and rooms everywhere", "Flights, rooms and the agenda live on the trip. Everyone sees the same plan, with the time zone sorted."],
  ["💰", "Budget and receipts", "Budget per head against real spending, and one CSV export your finance team can open in Excel."],
  ["🛡️", "Duty of care", "One-tap emergency numbers, check-ins and every attendee's emergency contact. You know everyone landed."],
  ["📣", "The 7 a.m. bus", "Announcements reach the whole group, and go to your WhatsApp group too."],
];

const STEPS = [
  ["1", "Create the retreat", "Pick the place, dates, headcount and budget. We draft a starter agenda."],
  ["2", "Paste your attendee list", "Straight from a spreadsheet. Everyone gets the app and their own checklist."],
  ["3", "Watch it come together", "A dashboard shows who's confirmed, whose passport needs renewing, who still needs a visa or a flight."],
  ["4", "Go, then remember it", "Check-ins during the trip, and a shared trip page with photos and everyone's signatures afterwards."],
];

export default function Teams() {
  return (
    <div className="stack-lg fade-in" style={{ maxWidth: 960 }}>
      <div className="stack" style={{ gap: 12 }}>
        <span className="eyebrow">{APP.name} for teams</span>
        <h1>Company retreats, without the spreadsheets.</h1>
        <p className="muted" style={{ fontSize: "1.1rem", maxWidth: 680 }}>
          Attendees, visas for every passport, flights, rooms, the agenda, the budget and everyone&apos;s safety, in one app your team actually opens.
          Built in Africa, for teams travelling across Africa and beyond.
        </p>
        <div className="row" style={{ gap: 12, flexWrap: "wrap" }}>
          <a className="btn btn-sun" href="/app/team/new">Plan a retreat</a>
          <a className="btn btn-ghost" href="#pilot">Run a free pilot</a>
        </div>
      </div>

      <div className="grid-2">
        {PAINS.map(([e, t, d]) => (
          <div key={t} className="card"><span style={{ fontSize: "1.8rem" }} aria-hidden="true">{e}</span><h3>{t}</h3><p className="muted">{d}</p></div>
        ))}
      </div>

      <div className="card stack">
        <h2>How it works</h2>
        <ol className="list">
          {STEPS.map(([n, t, d]) => <li key={n}><strong>{t}.</strong> {d}</li>)}
        </ol>
      </div>

      <div className="grid-2">
        <div className="card stack">
          <h2>Popular with teams</h2>
          <p className="muted">Naivasha, Nanyuki and Diani in Kenya, Zanzibar, Kigali, Cape Town, Marrakech and Mauritius. Each one comes with visa rules for every passport on your team.</p>
        </div>
        <div className="card stack">
          <h2>Your team&apos;s data</h2>
          <p className="muted">We never store passport numbers. Attendee details are visible only to the retreat&apos;s organisers, and exports leave out anything sensitive. We follow Kenya&apos;s Data Protection Act.</p>
        </div>
      </div>

      <div className="card stack" id="pilot" style={{ borderColor: "var(--mint)" }}>
        <h2>Free pilot for your next retreat</h2>
        <p>We&apos;re running {APP.name} for teams with a small group of companies. Your first retreat is free, in exchange for honest feedback.</p>
        {APP.contactEmail
          ? <p>Email <strong style={{ userSelect: "all" }}>{APP.contactEmail}</strong> with your company name, rough headcount and where you&apos;re thinking of going.</p>
          : <p className="muted">Pilot sign-ups open soon.</p>}
      </div>
    </div>
  );
}
