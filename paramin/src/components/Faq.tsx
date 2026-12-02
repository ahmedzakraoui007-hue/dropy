import { ChevronDown } from "lucide-react";
import JsonLd from "./JsonLd";

export default function Faq({ title, items, schema = true }: { title: string; items: { q: string; a: string }[]; schema?: boolean }) {
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 pt-12">
      <h2 className="border-b border-line pb-2 text-lg font-semibold md:text-xl">{title}</h2>
      <div className="max-w-4xl">
        {items.map((f) => (
          <details key={f.q} className="group border-b border-line py-3.5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium hover:text-brand">
              {f.q}
              <ChevronDown className="h-4 w-4 shrink-0 text-ink-soft transition group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
      {schema ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }}
        />
      ) : null}
    </section>
  );
}
