function PageHeader({ badge, title, subtitle }) {
  return (
    <div className="text-center">
      <p className="inline-flex rounded-full border border-cyan-200 bg-cyan-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700 sm:px-4 sm:py-1.5 sm:text-xs">
        {badge}
      </p>
      <h2 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl md:text-6xl">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:mt-4 sm:text-base">
        {subtitle}
      </p>
    </div>
  )
}

export default PageHeader
