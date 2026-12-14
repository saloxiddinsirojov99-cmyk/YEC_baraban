import React from "react";

export function LuxuryBackdrop() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Realistic luxury Persian carpet texture */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
        style={{ backgroundImage: "url('/images/luxury-carpet-bg.jpg')" }}
      />
      {/* Subtle dark overlay so the carpet stays rich yet never competes with the drum */}
      <div className="absolute inset-0 bg-[#050811]/65" />
      {/* Radial spotlight vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(212, 175, 55, 0.08) 0%, rgba(5, 8, 17, 0.55) 48%, rgba(3, 5, 10, 0.9) 100%)",
        }}
      />
    </div>
  );
}
