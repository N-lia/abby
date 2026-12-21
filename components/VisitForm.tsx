"use client";

import { useState } from "react";
import { categoryGroups } from "@/data/products";
import { waLink } from "@/lib/store";

const TIMES = ["Weekday morning", "Weekday afternoon", "Saturday"];

/** Book a shop visit. No booking backend yet: it opens WhatsApp with the request written out. */
export function VisitForm() {
  const [f, setF] = useState({ name: "", phone: "", see: "Home appliances", time: TIMES[0] });
  const [err, setErr] = useState<{ name?: string; phone?: string }>({});
  const [sent, setSent] = useState(false);

  return (
    <form
      className="card grid gap-4"
      noValidate
      aria-label="Book a shop visit"
      onSubmit={(e) => {
        e.preventDefault();
        const next: typeof err = {};
        if (f.name.trim().length < 2) next.name = "Enter your name.";
        if (!/^(0\d{10}|234\d{10})$/.test(f.phone.replace(/\D/g, ""))) next.phone = "Enter a Nigerian phone number, for example 0803 123 4567.";
        setErr(next);
        if (next.name || next.phone) {
          document.getElementById(next.name ? "v-name" : "v-phone")?.focus();
          return;
        }
        window.open(
          waLink(`Hello ABBY, I’d like to visit the shop. Name: ${f.name.trim()}. Phone: ${f.phone.trim()}. I want to see: ${f.see}. Best time: ${f.time}.`),
          "_blank",
          "noopener,noreferrer",
        );
        setSent(true);
      }}
    >
      <div>
        <label htmlFor="v-name" className="label">Your name</label>
        <input id="v-name" className="field" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-invalid={err.name ? true : undefined} aria-describedby={err.name ? "v-name-err" : undefined} />
        {err.name && <span id="v-name-err" className="error-text">{err.name}</span>}
      </div>
      <div>
        <label htmlFor="v-phone" className="label">Phone number</label>
        <input id="v-phone" className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 123 4567" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} aria-invalid={err.phone ? true : undefined} aria-describedby={err.phone ? "v-phone-err" : undefined} />
        {err.phone && <span id="v-phone-err" className="error-text">{err.phone}</span>}
      </div>
      <fieldset>
        <legend className="label">What would you like to see?</legend>
        <div className="flex flex-wrap gap-2">
          {categoryGroups.map((g) => (
            <button key={g.id} type="button" className="chip chip-soft" aria-pressed={f.see === g.name} onClick={() => setF({ ...f, see: g.name })}>
              {g.name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Best time for you</legend>
        <div className="flex flex-wrap gap-2">
          {TIMES.map((t) => (
            <button key={t} type="button" className="chip chip-soft" aria-pressed={f.time === t} onClick={() => setF({ ...f, time: t })}>
              {t}
            </button>
          ))}
        </div>
      </fieldset>
      <button type="submit" className="btn btn-primary btn-lg btn-block">Book my visit on WhatsApp</button>
      <p role="status" className="text-sm soft">
        {sent ? "WhatsApp should have opened with your request. Press send there and we’ll confirm a time." : "We reply on WhatsApp to confirm a time. [Confirm process.]"}
      </p>
    </form>
  );
}
