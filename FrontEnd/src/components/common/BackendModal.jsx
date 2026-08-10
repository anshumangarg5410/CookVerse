import React from "react";
import { LoaderCircle, CircleX } from "lucide-react";

export default function BackendModal({ backendError }) {
  // If backend is loaded successfully (1), do not show modal
  if (backendError === 1) return null;

  return (
    <div className="max-h-screen fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      {backendError === -1 && (
        <div className="flex w-[90%] max-w-md items-center gap-5 rounded-2xl border border-red-500/30 bg-[#16120e] p-8 shadow-2xl">
          <CircleX className="h-10 w-10 flex-shrink-0 text-red-500 animate-pulse" />
          <div>
            <h2 className="text-2xl font-bold text-red-400">
              Backend Not Loaded
            </h2>
            <p className="mt-1 text-sm text-neutral-400">
              Sorry, we couldn't connect to the CookVerse backend.
            </p>
          </div>
        </div>
      )}

      {/* {backendError === 0 && (
        <div className="flex w-[90%] max-w-md items-center gap-5 rounded-2xl border border-emerald-500/30 bg-[#16120e] p-8 shadow-2xl">
          <LoaderCircle className="h-10 w-10 animate-spin text-emerald-400 flex-shrink-0" />
          <div>
            <h2 className="text-2xl font-bold text-emerald-400">
              Cooking...
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Preparing your request. Please wait a moment.
            </p>
          </div>
        </div>
      )} */}
      
    </div>
  );
}
