"use client";

import { useEffect, useState } from "react";
import {
  Leaf,
  Truck,
  Package,
  MapPin,
  RefreshCw,
  LogOut,
  CheckCircle,
  Clock,
  Menu,
  X,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Delivery = {
  id: number;
  requestId: number;
  food: string;
  quantity: number;
  unit: string;
  status: string;
  ngo: string;
  address: string;
};

export default function VolunteerDashboard() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("Volunteer");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const token =
    typeof window !== "undefined"
      ? sessionStorage.getItem("fr_token")
      : null;

  async function loadDeliveries() {
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/volunteer/deliveries`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load deliveries");
      }

      const formatted = data.deliveries.map((row: any[]) => ({
        id: row[0],
        requestId: row[1],
        food: row[2],
        quantity: row[3],
        unit: row[4],
        status: row[5],
        ngo: row[6],
        address: row[7],
      }));

      setDeliveries(formatted);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const user = sessionStorage.getItem("fr_user");

    if (user) {
      try {
        const parsed = JSON.parse(user);
        setName(parsed.name || parsed.fullName || "Volunteer");
      } catch {}
    }

    if (token) {
      loadDeliveries();
    } else {
      setMessage("Please login again.");
      setLoading(false);
    }
  }, []);

  async function updateStatus(id: number, status: string) {
    setUpdating(id);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/volunteer/deliveries/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Status update failed");
      }

      setMessage(data.message);
      await loadDeliveries();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setUpdating(null);
    }
  }

  function logout() {
    sessionStorage.removeItem("fr_token");
    sessionStorage.removeItem("fr_user");
    window.location.href = "/login";
  }

  const assigned = deliveries.filter(
    (d) => d.status === "ASSIGNED"
  ).length;

  const active = deliveries.filter(
    (d) => ["PICKED_UP", "IN_TRANSIT"].includes(d.status)
  ).length;

  const completed = deliveries.filter(
    (d) => d.status === "DELIVERED"
  ).length;

  function nextAction(delivery: Delivery) {
    if (delivery.status === "ASSIGNED") {
      return {
        label: "Confirm Pickup",
        status: "PICKED_UP",
      };
    }

    if (delivery.status === "PICKED_UP") {
      return {
        label: "Start Delivery",
        status: "IN_TRANSIT",
      };
    }

    if (delivery.status === "IN_TRANSIT") {
      return {
        label: "Mark Delivered",
        status: "DELIVERED",
      };
    }

    return null;
  }

  return (
    <div className="min-h-screen bg-[#F5F1E5] text-[#073B2E]">
      {/* MOBILE MENU */}
{mobileMenuOpen && (
  <div className="fixed inset-0 z-50 md:hidden">

    <div
      className="absolute inset-0 bg-black/50"
      onClick={() => setMobileMenuOpen(false)}
    />

    <aside className="absolute inset-y-0 left-0 flex w-[270px] max-w-[85%] flex-col bg-gradient-to-b from-[#01271E] to-[#075640] p-6 text-white shadow-2xl">

      <div className="flex items-center justify-between border-b border-white/15 pb-6">
        <div>
          <p className="font-bold tracking-wider">FOOD RESCUE</p>
          <p className="text-[10px] tracking-[4px] text-[#E5C76B]">
            INTELLIGENCE
          </p>
        </div>

        <button
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close menu"
          className="rounded-lg p-2 hover:bg-white/10"
        >
          <X size={23} />
        </button>
      </div>

      <p className="mt-8 text-xs font-bold tracking-[3px] text-[#D4AF37]">
        VOLUNTEER PANEL
      </p>

      <nav className="mt-5 space-y-3 text-sm">

        <a
          href="/dashboard/volunteer"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl bg-white/10 p-3"
        >
          <Truck size={18} />
          My Deliveries
        </a>

        <a
          href="/map"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
        >
          <MapPin size={18} />
          Organization Map
        </a>

      </nav>

      <button
        onClick={logout}
        className="mt-auto flex items-center gap-3 rounded-xl p-3 text-sm hover:bg-white/10"
      >
        <LogOut size={18} />
        Logout
      </button>

    </aside>
  </div>
)}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col bg-[#003B2E] p-6 text-white md:flex">
        <div className="flex items-center gap-3 border-b border-white/15 pb-7">
          <div className="rounded-xl border border-[#D4AF37] p-3">
            <Leaf className="text-[#D4AF37]" />
          </div>
          <div>
            <h2 className="font-bold tracking-wide">FOOD RESCUE</h2>
            <p className="text-xs tracking-[3px] text-[#D4AF37]">
              INTELLIGENCE
            </p>
          </div>
        </div>

        <p className="mt-10 text-xs font-bold tracking-[3px] text-[#D4AF37]">
          VOLUNTEER PANEL
        </p>

        <div className="mt-5 rounded-xl bg-white/10 p-4">
          <Truck size={19} className="mb-2 text-[#D4AF37]" />
          My Deliveries
        </div>

        <a
  href="/map"
  className="mt-3 flex items-center gap-3 rounded-xl p-4 text-sm transition hover:bg-white/10"
>
  <MapPin size={19} />
  Organization Map
</a>

        <div className="mt-auto rounded-xl border border-[#D4AF37]/40 bg-white/5 p-4">
          <p className="font-semibold text-[#D4AF37]">
            Every Delivery Matters
          </p>
          <p className="mt-2 text-sm text-white/70">
            Help connect surplus food with communities in need.
          </p>
        </div>
      </aside>

      <main className="md:ml-64">
        <header className="flex items-center justify-between border-b border-[#DED9C9] bg-white px-5 py-5 md:px-9">
          <button
  onClick={() => setMobileMenuOpen(true)}
  className="mr-3 rounded-lg border border-[#D8D3C5] bg-white p-2 md:hidden"
  aria-label="Open menu"
>
  <Menu size={22} />
</button>
          <div>
            <p className="text-xs font-bold tracking-[3px] text-[#A78B36]">
              VOLUNTEER WORKSPACE
            </p>
            <h1 className="text-xl font-bold md:text-2xl">
              My Deliveries
            </h1>

          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadDeliveries}
              className="flex items-center gap-2 rounded-lg border border-[#D8D3C5] bg-white px-3 py-2 text-sm"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold">{name}</p>
              <p className="text-xs text-gray-500">Volunteer</p>
            </div>

            <button
              onClick={logout}
              className="rounded-full bg-[#004D3A] p-3 text-white"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-9">
          <section className="rounded-3xl bg-gradient-to-r from-[#003B2E] to-[#087B59] p-8 text-white shadow-lg md:p-12">
            <p className="mb-4 inline-block rounded-full border border-[#D4AF37]/50 px-4 py-2 text-xs font-bold tracking-wider text-[#E7C75A]">
              VOLUNTEER CONTROL CENTER
            </p>

            <h2 className="text-3xl font-semibold md:text-4xl">
              Welcome back, {name}
            </h2>

            <p className="mt-3 text-sm text-white/80">
              Track your assigned deliveries and help communities receive food.
            </p>
          </section>

          {message && (
            <div className="rounded-xl border border-[#D4AF37]/40 bg-white p-4 text-sm">
              {message}
            </div>
          )}

          <section>
            <h2 className="mb-4 text-lg font-bold">Delivery Overview</h2>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  title: "Assigned",
                  value: assigned,
                  icon: Package,
                },
                {
                  title: "Active Deliveries",
                  value: active,
                  icon: Truck,
                },
                {
                  title: "Completed",
                  value: completed,
                  icon: CheckCircle,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#E4DFD1] bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">
                        {item.title}
                      </p>
                      <Icon className="text-[#087B59]" />
                    </div>

                    <p className="mt-4 text-3xl font-bold">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E4DFD1] bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Assigned Deliveries</h2>
                <p className="text-sm text-gray-500">
                  View and update your delivery progress.
                </p>
              </div>
              <Truck className="text-[#A78B36]" />
            </div>

            {loading ? (
              <p className="py-10 text-center text-gray-500">
                Loading deliveries...
              </p>
            ) : deliveries.length === 0 ? (
              <div className="rounded-xl bg-[#F8F7F1] py-12 text-center">
                <Package className="mx-auto mb-3 text-[#A78B36]" size={35} />
                <p className="font-semibold">No deliveries assigned yet.</p>
                <p className="mt-1 text-sm text-gray-500">
                  New assignments will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {deliveries.map((delivery) => {
                  const action = nextAction(delivery);

                  return (
                    <div
                      key={delivery.id}
                      className="rounded-xl border border-[#E4DFD1] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-gray-500">
                            DISTRIBUTION #{delivery.id}
                          </p>
                          <h3 className="mt-1 text-lg font-bold">
                            {delivery.food}
                          </h3>
                          <p className="mt-1 text-sm text-gray-600">
                            Request #{delivery.requestId}
                          </p>
                        </div>

                        <span className="rounded-full bg-[#F8EFCB] px-3 py-1 text-xs font-bold text-[#8A6712]">
                          {delivery.status.replaceAll("_", " ")}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div>
                          <p className="text-xs text-gray-500">Quantity</p>
                          <p className="mt-1 font-semibold">
                            {delivery.quantity} {delivery.unit}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">
                            NGO / Receiver
                          </p>
                          <p className="mt-1 font-semibold">
                            {delivery.ngo}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-start gap-2 text-sm text-gray-600">
                        <MapPin size={18} className="shrink-0 text-[#A78B36]" />
                        {delivery.address}
                      </div>

                      {action ? (
                        <button
                          disabled={updating === delivery.id}
                          onClick={() =>
                            updateStatus(delivery.id, action.status)
                          }
                          className="mt-5 w-full rounded-xl bg-[#00523D] px-5 py-3 font-semibold text-white transition hover:bg-[#087B59] disabled:opacity-50 sm:w-auto"
                        >
                          {updating === delivery.id
                            ? "Updating..."
                            : action.label}
                        </button>
                      ) : (
                        <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-green-700">
                          <CheckCircle size={18} />
                          Delivery completed
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <footer className="flex items-center justify-center gap-2 border-t border-[#DED9C9] py-6 text-xs text-gray-500">
            <Clock size={14} />
            © 2026 Food Rescue Intelligence · Volunteer Workspace
          </footer>
        </div>
      </main>
    </div>
  );
}