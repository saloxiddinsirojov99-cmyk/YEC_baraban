import React from "react";

interface YecLogoProps {
  size?: "sm" | "md" | "lg" | "hub";
  className?: string;
}

export function YecLogo({ size = "md", className = "" }: YecLogoProps) {
  const sizeClasses = {
    sm: "h-10 w-10 p-1 rounded-xl",
    md: "h-14 w-14 sm:h-16 sm:w-16 p-1.5 rounded-2xl",
    lg: "h-20 w-20 sm:h-24 sm:w-24 p-2 rounded-2xl",
    hub: "w-full h-full p-1.5 rounded-full",
  }[size];

  return (
    <div
      className={`relative bg-white flex items-center justify-center shadow-[0_6px_24px_rgba(0,0,0,0.45)] ring-2 ring-amber-400/70 overflow-hidden shrink-0 ${sizeClasses} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/yec-logo.jpg"
        alt="YEC Gilam"
        className="w-full h-full object-contain select-none"
        draggable={false}
      />
    </div>
  );
}
