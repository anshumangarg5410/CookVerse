import { AlertCircle, LoaderCircle, RefreshCw } from "lucide-react";

export default function BackendModal({ backendError }) {
  if (backendError === 1) return null;

  // Connecting State Pill
  if (backendError === 0) {
    return (
      <div className="fixed top-5 right-5 z-[9999] flex items-center gap-2.5 rounded-full border border-accent/40 bg-[#12100E]/95 px-4 py-2 shadow-lg backdrop-blur-md animate-fadeIn">
        <LoaderCircle className="h-4 w-4 animate-spin text-accent shrink-0" />
        <span className="text-xs font-bold text-amber-300">
          Connecting to backend...
        </span>
      </div>
    );
  }

  // Error State Modal (Backend Not Loaded) - Simple & Theme Aligned
  if (backendError === -1) {
    return (
      <div className="fixed inset-0 z-[9999] flex h-screen w-screen items-center justify-center bg-black/80 backdrop-blur-md animate-fadeIn p-4">
        <div className="relative w-full max-w-md bg-[#12100E]/95 border border-rose-500/35 rounded-2xl p-6 sm:p-7 shadow-2xl backdrop-blur-xl space-y-5 text-left">
          {/* Header Row */}
          <div className="flex items-center space-x-3 border-b border-white/10 pb-4">
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 shrink-0">
              <AlertCircle className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white leading-tight">
                Backend Connection Failed
              </h2>
              <p className="text-xs text-neutral-400 font-medium">
                Unable to reach CookVerse server
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-medium">
            Sorry, we couldn't connect to the CookVerse backend. Please wait until the issue resolves and try again later.
          </p>

          {/* Retry Button */}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full bg-accent hover:bg-accent/90 text-white font-bold text-xs sm:text-sm py-3 rounded-xl shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-2 active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Connection</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
