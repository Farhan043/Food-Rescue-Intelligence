"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Leaf, MapPin, RefreshCw, ArrowLeft } from "lucide-react";

import type { Organization } from "@/components/OrganizationMap";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const OrganizationMap = dynamic(
  () => import("@/components/OrganizationMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[500px] items-center justify-center rounded-2xl bg-gray-100">
        Loading map...
      </div>
    ),
  }
);

export default function MapPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOrganizations() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/organizations/locations`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load organization locations."
        );
      }

      setOrganizations(data.organizations || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrganizations();
  }, []);

  const ngoCount = organizations.filter(
    (org) => org.type === "NGO"
  ).length;

  const restaurantCount = organizations.filter(
    (org) => org.type === "RESTAURANT"
  ).length;

  return (
    <main className="min-h-screen bg-[#F5F0E4] px-4 py-8 text-[#153D30] md:px-8">

      <div className="mx-auto max-w-7xl">

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#064E3B] p-3">
              <Leaf className="text-[#D4AF37]" size={28} />
            </div>

            <div>
              <h1 className="text-xl font-bold">
                FOOD RESCUE INTELLIGENCE
              </h1>
              <p className="text-xs tracking-widest text-[#A78328]">
                ORGANIZATION LOCATION MAP
              </p>
            </div>
          </div>

          <div className="flex gap-3">

            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg border border-[#064E3B] px-4 py-2 text-sm font-semibold"
            >
              <ArrowLeft size={16} />
              Home
            </Link>

            <button
              onClick={loadOrganizations}
              className="flex items-center gap-2 rounded-lg bg-[#064E3B] px-4 py-2 text-sm font-semibold text-white"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>
        </header>

        <section className="mb-8 rounded-2xl bg-gradient-to-r from-[#022C22] to-[#087653] p-7 text-white">

          <p className="mb-2 text-sm font-semibold tracking-widest text-[#E6C66D]">
            FOOD RESCUE NETWORK
          </p>

          <h2 className="mb-3 text-3xl font-bold">
            Explore Nearby Organizations
          </h2>

          <p className="max-w-2xl text-sm text-white/80">
            Discover verified restaurants and NGOs participating
            in food donation and distribution.
          </p>

        </section>

        <section className="mb-6 grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-[#D4AF37]/40 bg-white p-5">
            <p className="text-sm text-gray-500">Total Organizations</p>
            <h3 className="mt-2 text-3xl font-bold">
              {organizations.length}
            </h3>
          </div>

          <div className="rounded-xl border border-[#D4AF37]/40 bg-white p-5">
            <p className="text-sm text-gray-500">Verified NGOs</p>
            <h3 className="mt-2 text-3xl font-bold text-[#087653]">
              {ngoCount}
            </h3>
          </div>

          <div className="rounded-xl border border-[#D4AF37]/40 bg-white p-5">
            <p className="text-sm text-gray-500">Verified Restaurants</p>
            <h3 className="mt-2 text-3xl font-bold text-[#A78328]">
              {restaurantCount}
            </h3>
          </div>

        </section>

        <section className="rounded-2xl border border-[#D4AF37]/40 bg-white p-4 shadow-sm md:p-6">

          <div className="mb-5 flex items-center gap-2">
            <MapPin className="text-[#A78328]" />
            <h2 className="text-xl font-bold">
              Organization Map
            </h2>
          </div>

          {loading ? (
            <div className="flex h-40 items-center justify-center">
              Loading organization locations...
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 p-5 text-center text-red-700">
              {error}
              <button
                onClick={loadOrganizations}
                className="ml-2 font-bold underline"
              >
                Try Again
              </button>
            </div>
          ) : organizations.length === 0 ? (
            <div className="rounded-xl bg-amber-50 p-8 text-center text-amber-800">
              No verified organization locations are available yet.
            </div>
          ) : (
            <OrganizationMap organizations={organizations} />
          )}

        </section>

        <div className="mt-4 flex flex-wrap items-center gap-6 rounded-xl border border-[#D4AF37]/30 bg-white p-4">

  <div className="flex items-center gap-2">
    <span className="h-3 w-3 rounded-full bg-green-600"></span>
    <span className="text-sm font-medium text-gray-700">
      Verified Restaurants
    </span>
  </div>

  <div className="flex items-center gap-2">
    <span className="h-3 w-3 rounded-full bg-red-600"></span>
    <span className="text-sm font-medium text-gray-700">
      Verified NGOs
    </span>
  </div>

</div>

        <p className="mt-5 text-center text-xs text-gray-500">
          Map data © OpenStreetMap contributors.
        </p>

      </div>
    </main>
  );
}