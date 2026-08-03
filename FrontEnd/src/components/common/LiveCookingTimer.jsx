import React, { useState, useEffect } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Live Cooking Timer Widget Component.
 */
export default function LiveCookingTimer(props) {
  const initialSeconds = props.initialSeconds ? props.initialSeconds : 600;

  const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(true);

  // Timer interval effect
  useEffect(
    function () {
      if (!isRunning) {
        return;
      }

      const intervalId = setInterval(function () {
        setRemainingSeconds(function (previousSeconds) {
          if (previousSeconds > 0) {
            return previousSeconds - 1;
          } else {
            return 0;
          }
        });
      }, 1000);

      return function () {
        clearInterval(intervalId);
      };
    },
    [isRunning]
  );

  // Toggle timer state function
  function handleToggleTimer() {
    setIsRunning(function (currentState) {
      return !currentState;
    });
  }

  // Format minutes and seconds for display
  const minutesNumber = Math.floor(remainingSeconds / 60);
  const secondsNumber = remainingSeconds % 60;

  const formattedMinutes = String(minutesNumber).padStart(2, "0");
  const formattedSeconds = String(secondsNumber).padStart(2, "0");

  return (
    <div className="absolute bottom-0 right-4 w-44 bg-[#1a1207]/90 backdrop-blur-md border border-amber-500/20 rounded-2xl p-4 shadow-2xl z-20">
      <p className="text-[10px] text-amber-300 mb-1">Live Cooking</p>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xl font-bold tabular-nums">
            {formattedMinutes}:{formattedSeconds}
          </p>
          <p className="text-[9px] text-neutral-400">min left</p>
        </div>
        <button
          onClick={handleToggleTimer}
          className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center hover:bg-amber-400 transition"
        >
          {isRunning ? (
            <Pause size={14} className="fill-black text-black" />
          ) : (
            <Play size={14} className="fill-black text-black ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
}

