import React from "react";

export default function AuthBrandingPanel() {
  return (
    <>
      {/* Desktop Left Panel: Original CookVerse Chef Robot Illustration */}
      <div className="relative md:w-[46%] lg:w-[44%] shrink-0 bg-[#0B0E14] overflow-hidden hidden md:block select-none">
        <img
          src="/loginRobot.png"
          alt="CookVerse Chef Robot"
          className="h-full w-full object-cover object-center select-none"
        />
        <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#0D1017] to-transparent pointer-events-none" />
      </div>

      {/* Mobile Hero Banner (< 768px screens) */}
      <div className="relative w-full h-36 sm:h-44 shrink-0 bg-[#0B0E14] overflow-hidden md:hidden select-none">
        <img
          src="/loginRobot.png"
          alt="CookVerse Chef Robot"
          className="h-full w-full object-cover object-[center_35%] select-none"
        />
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0D1017] to-transparent pointer-events-none" />
      </div>
    </>
  );
}
