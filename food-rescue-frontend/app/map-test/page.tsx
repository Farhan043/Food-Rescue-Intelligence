"use client";

import dynamic from "next/dynamic";

const FoodMap = dynamic(
  () => import("@/components/FoodMap"),
  { ssr: false }
);

export default function MapTestPage() {
  return (
    <main className="min-h-screen bg-[#f5f1e5] p-6">
      <h1 className="mb-4 text-2xl font-bold text-[#064e3b]">
        Food Rescue – Location Tracking
      </h1>

      <FoodMap
        latitude={31.3260}
        longitude={75.5762}
        locationName="Demo Pickup Location – Jalandhar"
      />
    </main>
  );
}