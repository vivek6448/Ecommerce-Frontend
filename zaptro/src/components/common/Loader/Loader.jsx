const SIZE_CLASSES = {
  sm: "w-8 h-8 border-2",
  md: "w-12 h-12 border-4",
  lg: "w-16 h-16 border-[5px]",
};

// Pure-CSS spinner. Replaces the 59 KB Loading4.webm video that was used as a
// loading indicator on the product pages.
const Loader = ({ size = "md", fullscreen = false }) => {
  const containerClasses = fullscreen
    ? "fixed inset-0 flex flex-col items-center justify-center gap-4 bg-black/30 z-50"
    : "flex flex-col items-center justify-center gap-4";

  return (
    <div className={containerClasses} role="status" aria-live="polite">
      <div
        className={`border-white/20 border-t-green-500 rounded-full animate-spin ${SIZE_CLASSES[size]}`}
      />
      <p className="text-gray-300">Loading...</p>
    </div>
  );
};

export default Loader;
