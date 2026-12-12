const SKELETON_ROW_COUNT = 10;
const SKELETON_ROWS = Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => index);

const LoadingPage = () => (
  <div role="status" aria-label="Cargando canales" className="flex min-h-dvh flex-col lg:h-dvh">
    <div className="h-14 shrink-0 border-b border-border bg-surface" />
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="order-2 flex flex-col gap-3 border-border bg-surface p-4 lg:order-1 lg:w-[360px] lg:border-r">
        <div className="skeleton h-11 rounded-xl" />
        <div className="skeleton h-11 rounded-xl" />
        <div className="skeleton h-20 rounded-xl" />
        {SKELETON_ROWS.map((row) => (
          <div key={row} className="flex items-center gap-3">
            <div className="skeleton size-10 rounded-lg" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3 w-3/4 rounded" />
              <div className="skeleton h-2.5 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
      <div className="order-1 flex flex-1 flex-col lg:order-2">
        <div className="skeleton aspect-video w-full lg:aspect-auto lg:h-[calc(100dvh-3.5rem)]" />
      </div>
    </div>
  </div>
);

export default LoadingPage;
