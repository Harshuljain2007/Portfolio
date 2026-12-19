export function LoadingState({ label = 'Loading content...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-20 px-4 text-center gap-4"
    >
      <div className="w-8 h-8 rounded-full border-2 border-[#8B5CF6]/25 border-t-[#8B5CF6] animate-spin" />
      <p className="text-sm text-[#A1A1B5]">{label}</p>
    </div>
  );
}
