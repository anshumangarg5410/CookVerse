import React, { useState, useEffect } from "react";
import { Pause, Play } from "lucide-react";

export default function LiveCookingTimer({ initialSeconds = 600 }) {
  const [timer, setTimer] = useState(initialSeconds);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(timer / 60)).padStart(2, "0");
  const ss = String(timer % 60).padStart(2, "0");

  return (
    <div className="absolute bottom-0 right-4 w-44 bg-[#1a1207]/90 backdrop-blur-md border border-amber-500/20 rounded-2xl p-4 shadow-2xl z-20">
      <p className="text-[10px] text-amber-300 mb-1">Live Cooking</p>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xl font-bold tabular-nums">
            {mm}:{ss}
          </p>
          <p className="text-[9px] text-neutral-400">min left</p>
        </div>
        <button
          onClick={() => setRunning((r) => !r)}
          className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center hover:bg-amber-400 transition"
        >
          {running ? (
            <Pause size={14} className="fill-black text-black" />
          ) : (
            <Play size={14} className="fill-black text-black ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
}
