import { CircleX, LoaderCircle } from "lucide-react";

export default function BackendModal({ backendError }) {
  if (backendError === 1) return null;

  if (backendError === 0) {
    return (
      <div className="fixed top-4 right-4 z-[9999] flex items-center gap-3 rounded-full border border-amber-500/30 bg-[#16120e]/95 px-5 py-2.5 shadow-xl backdrop-blur-md animate-fadeIn">
        <LoaderCircle className="h-4 w-4 animate-spin text-amber-400 shrink-0" />
        <span className="text-xs font-semibold text-amber-300">
          Connecting to backend...
        </span>
      </div>
    );
  }

  if (backendError === -1) {
    return (
      <div className="fixed inset-0 z-[9999] flex h-screen w-screen items-center justify-center bg-black/80 backdrop-blur-md animate-fadeIn">
        <div className="flex w-[90%] max-w-md items-center gap-5 rounded-2xl border border-red-500/30 bg-[#16120e] p-8 shadow-2xl">
          <CircleX className="h-10 w-10 shrink-0 text-red-500 animate-pulse" />
          <div>
            <h2 className="text-2xl font-bold text-red-400">
              Backend Not Loaded
            </h2>
            <p className="mt-1 text-sm text-neutral-400">
              Sorry, we couldn't connect to the CookVerse backend.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
