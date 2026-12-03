
export default function AfterSection() {
  const actions = [
    'Restore coastal ecosystems and primary watersheds as living infrastructure.',
    'Transition core energy and industrial systems to closed-loop, zero-carbon cycles.',
    'Build open planetary monitoring networks so early warnings drive early action.',
  ];

  return (
    <section id="after" className="scroll-mt-24 border-t border-white/10 pt-16 sm:pt-24">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[11px] uppercase tracking-cinema text-sky-300/80">
            Chapter III
          </p>
          <h3 className="mt-4 font-display text-3xl font-light tracking-wide text-white sm:text-5xl">
            After the Catastrophe
          </h3>
          <p className="mt-5 text-sm font-light leading-relaxed text-slate-400 sm:text-base">
            Recovery is not a return to the old baseline—it is a deliberate redesign of how
            societies steward a shared biosphere.
          </p>
        </div>

        <div className="lg:col-span-7">
          <ul className="space-y-4">
            {actions.map((text, index) => (
              <li
                key={index}
                className="flex items-start gap-5 rounded-xl border border-white/10 bg-white/[0.02] p-6"
              >
                <span className="font-display text-xl text-sky-300/80">
                  0{index + 1}
                </span>
                <p className="text-sm font-light leading-relaxed text-slate-300 sm:text-base">
                  {text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}