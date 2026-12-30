
"use client";

export default function HolidayBanner() {
  return (
    <div className="mx-auto mb-6 max-w-4xl px-4">
      <div className="flex flex-col items-center gap-2 rounded-xl bg-gradient-to-r from-red-900/60 via-red-800/60 to-amber-900/60 p-4 text-center shadow-lg ring-1 ring-amber-500/30">
        <p className="text-lg font-bold text-amber-200">
          🎄 Joyeux Noël & Bonne Année 2026 ! 🎆
        </p>
        <p className="text-sm text-neutral-200">
          Toute l&apos;équipe de TradeBot vous souhaite d&apos;excellentes fêtes
          et une année pleine de réussite et de prospérité. 🥂
        </p>
      </div>
    </div>
  );
}
