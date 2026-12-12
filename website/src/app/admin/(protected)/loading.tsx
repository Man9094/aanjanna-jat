export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading section">
      <div className="space-y-2">
        <div className="h-7 w-52 rounded-lg bg-[#EDE6DC]" />
        <div className="h-4 w-80 max-w-full rounded-md bg-[#F3EDE5]" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-28 rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-xs"
          >
            <div className="h-3 w-24 rounded bg-[#EFE8DF]" />
            <div className="mt-4 h-7 w-16 rounded bg-[#E7DED2]" />
            <div className="mt-3 h-3 w-28 rounded bg-[#F3EDE5]" />
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#E5DDD3] bg-white p-5 shadow-xs space-y-4">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="flex items-center justify-between gap-4 py-2 border-b border-[#F5F1EC] last:border-0">
            <div className="h-4 w-1/3 rounded bg-[#EFE8DF]" />
            <div className="h-4 w-1/4 rounded bg-[#F3EDE5]" />
            <div className="h-4 w-20 rounded bg-[#EFE8DF]" />
          </div>
        ))}
      </div>
    </div>
  );
}
