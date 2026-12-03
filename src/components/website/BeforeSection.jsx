
export default function BeforeSection() {
  const pillars = [
    {
      label: '01 / Equilibrium',
      title: 'Interdependent Climates',
      body: 'Oceans, ice sheets, and jet streams operated as one continuous thermal engine, stabilizing life across latitudes for millennia.',
    },
    {
      label: '02 / Biosphere',
      title: 'Living Corridors',
      body: 'Forests, reefs, and wetlands absorbed carbon and buffered extremes quietly—resilient until thresholds were pushed simultaneously.',
    },
    {
      label: '03 / Warning Signs',
      title: 'Measured Shifts',
      body: 'Decades of satellite telemetry recorded thinning glaciers, warming basins, and rising stress long before disruption felt immediate.',
    },
  ];

  return (
    <section id="before" className="scroll-mt-24 border-t border-white/10 pt-16 sm:pt-24">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[11px] uppercase tracking-cinema text-sky-300/80">
            Chapter I
          </p>
          <h3 className="mt-4 font-display text-3xl font-light tracking-wide text-white sm:text-5xl">
            Before the Catastrophe
          </h3>
          <p className="mt-5 text-sm font-light leading-relaxed text-slate-400 sm:text-base">
            Stability was never permanence. Beneath familiar seasons lay tightly coupled planetary
            systems that held balance only within narrow physical boundaries.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-3 lg:col-span-7">
          {pillars.map((item) => (
            <article
              key={item.label}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-sm"
            >
              <p className="text-[10px] uppercase tracking-wideplus text-sky-300/70">
                {item.label}
              </p>
              <h4 className="mt-3 text-base font-medium text-white">{item.title}</h4>
              <p className="mt-3 text-xs font-light leading-relaxed text-slate-400 sm:text-sm">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}