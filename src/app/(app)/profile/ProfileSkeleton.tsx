export function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl animate-pulse px-4 py-8 md:px-8 md:py-12">
      <section className="mb-14 flex flex-col items-center gap-6 md:flex-row md:items-start">
        <div className="h-28 w-28 rounded-full bg-surface-container md:h-40 md:w-40" />
        <div className="flex-1 space-y-4">
          <div className="h-10 w-56 rounded-lg bg-surface-container md:h-12 md:w-72" />
          <div className="h-5 w-full max-w-xl rounded-lg bg-surface-container-low" />
          <div className="flex flex-wrap gap-3">
            <div className="h-10 w-44 rounded-xl bg-surface-container-low" />
            <div className="h-10 w-44 rounded-xl bg-surface-container-low" />
          </div>
        </div>
        <div className="h-11 w-32 rounded-xl bg-surface-container" />
      </section>

      <section className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl bg-surface-container-lowest p-6">
          <div className="mb-4 h-7 w-44 rounded-lg bg-surface-container" />
          <div className="h-16 w-28 rounded-lg bg-surface-container" />
          <div className="mt-4 h-4 w-full rounded bg-surface-container-low" />
          <div className="mt-6 flex gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-8 w-8 rounded-lg bg-surface-container" />
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-surface-container p-6 lg:col-span-2">
          <div className="mb-8 flex justify-between">
            <div className="h-7 w-64 rounded-lg bg-surface-container-high" />
            <div className="h-4 w-20 rounded bg-surface-container-high" />
          </div>
          <div className="flex h-52 items-end justify-between gap-3">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="w-full rounded-t-lg bg-surface-container-high" style={{ height: `${20 + i * 10}%` }} />
                <div className="h-3 w-5 rounded bg-surface-container-high" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mb-14">
        <div className="mb-7 flex items-baseline justify-between">
          <div className="h-9 w-56 rounded-lg bg-surface-container" />
          <div className="h-5 w-20 rounded bg-surface-container" />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl bg-surface-container-lowest p-6">
              <div className="mb-3 h-6 w-6 rounded bg-surface-container" />
              <div className="mb-2 h-5 w-full rounded bg-surface-container-low" />
              <div className="mb-2 h-5 w-11/12 rounded bg-surface-container-low" />
              <div className="mb-4 h-5 w-8/12 rounded bg-surface-container-low" />
              <div className="h-4 w-24 rounded bg-surface-container" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
