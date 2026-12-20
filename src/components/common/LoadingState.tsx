export function LoadingState({ label = 'Loading content...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-20 px-4 text-center gap-4"
    >
      <div className="w-8 h-8 rounded-full border-2 border-[#FF5B22]/20 border-t-[#FF5B22] animate-spin" />
      <p className="text-sm text-[#8A8A8A]">{label}</p>
    </div>
  );
}
