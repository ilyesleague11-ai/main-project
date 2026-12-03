
export default function DuringSection() {
  const impacts = [
    {
      metric: 'Cascading',
      title: 'Systemic Rupture',
      description:
        'Isolated regional crises compound into synchronous shocks across energy grids, freshwater basins, and global food transport.',
    },
    {
      metric: 'Global',
      title: 'No Distant Borders',
      description:
        'Atmospheric plumes, coastal displacement, and supply-chain breaks demonstrate how rapidly local fractures cross every meridian.',
    },
  ];

  return (
    <section id="during" className="scroll-mt-24 border-t border-white/10 pt-16 sm:pt-24">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[11px] uppercase tracking-cinema text-amber-300/80">
            Chapter II
          </p>
          <h3 className="mt-4 font-display text-3xl font-light tracking-wide text-white sm:text-5xl">
            During the Catastrophe
          </h3>
          <p className="mt-5 text-sm font-light leading-relaxed text-slate-400 sm:text-base">
            When critical thresholds give way, the illusion of separation disappears. Response speed,
            shared data, and human coordination determine what endures.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
          {impacts.map((item) => (
            <article
              key={item.title}
              className="rounded-xl border border-amber-200/15 bg-gradient-to-b from-amber-500/[0.04] to-transparent p-7"
            >
              <span className="text-[11px] uppercase tracking-cinema text-amber-200/75">
                {item.metric}
              </span>
              <h4 className="mt-3 font-display text-2xl font-light text-white">
                {item.title}
              </h4>
              <p className="mt-3 text-sm font-light leading-relaxed text-slate-400">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}