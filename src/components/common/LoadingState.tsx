export function LoadingState({ label = 'Loading content...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-20 px-4 text-center gap-4"
    >
      <div className="w-8 h-8 rounded-full border-2 border-[#FF4D2D]/20 border-t-[#FF4D2D] animate-spin" />
      <p className="text-sm text-[#9B9590]">{label}</p>
    </div>
  );
}
