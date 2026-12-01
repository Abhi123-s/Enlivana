/** Loading, empty and error messages for anything that waits on the API. */
export function Notice({ error, onRetry, children = "Loading…" }: { error?: string; onRetry?: () => void; children?: React.ReactNode }) {
  return (
    <div className="px-5 py-16 text-center text-sm text-muted" role={error ? "alert" : "status"}>
      <p>{error ?? children}</p>
      {error && onRetry && (
        <button onClick={onRetry} className="mt-3 text-plum underline">
          Try again
        </button>
      )}
    </div>
  );
}
