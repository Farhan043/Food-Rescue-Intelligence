"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Leaf,
  LogOut,
  RefreshCw,
  Package,
  PlusCircle,
  Utensils,
  Clock,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Menu,
  X,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

type Donation = [
  number, string, string, number, number,
  string, string, string | Date
];

export default function RestaurantDashboard() {
  const router = useRouter();

  const [token, setToken] = useState("");
  const [user, setUser] = useState<any>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [form, setForm] = useState({
    categoryId: "",
    foodName: "",
    description: "",
    quantity: "",
    unit: "KG",
    preparedAt: "",
    useBy: "",
  });

  useEffect(() => {
    const savedToken = sessionStorage.getItem("fr_token");
    const savedUser = sessionStorage.getItem("fr_user");

    if (!savedToken || !savedUser) {
      router.replace("/login");
      return;
    }

    try {
      const parsed = JSON.parse(savedUser);

      if (String(parsed.role).toUpperCase() !== "RESTAURANT") {
        router.replace("/login");
        return;
      }

      setToken(savedToken);
      setUser(parsed);
    } catch {
      router.replace("/login");
    }
  }, [router]);

  const loadDonations = useCallback(async (activeToken: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/api/donations/my`, {
        headers: {
          Authorization: `Bearer ${activeToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load donations");
      }

      setDonations(data.donations || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void loadDonations(token);
    }
  }, [token, loadDonations]);

  async function handleDonation(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setNotice("");
    setError("");

    if (!form.preparedAt || !form.useBy) {
      setError("Please select preparation and expiry date.");
      return;
    }

    if (new Date(form.useBy) <= new Date(form.preparedAt)) {
      setError("Expiry date must be after preparation date.");
      return;
    }

    if (new Date(form.useBy) <= new Date()) {
      setError("Food expiry date must be in the future.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API}/api/donations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          categoryId: Number(form.categoryId),
          foodName: form.foodName,
          description: form.description,
          quantity: Number(form.quantity),
          unit: form.unit,
          preparedAt: new Date(form.preparedAt).toISOString(),
          useBy: new Date(form.useBy).toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Donation failed");
      }

      setNotice(
        `Food donation created successfully! Donation ID: ${data.donationId}`
      );

      setForm({
        categoryId: "",
        foodName: "",
        description: "",
        quantity: "",
        unit: "KG",
        preparedAt: "",
        useBy: "",
      });

      await loadDonations(token);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create donation"
      );
    } finally {
      setSubmitting(false);
    }
  }

  function logout() {
    sessionStorage.removeItem("fr_token");
    sessionStorage.removeItem("fr_user");
    router.replace("/login");
  }

  const totalDonations = donations.length;

  const availableDonations = donations.filter(
    (d) => d[6] === "AVAILABLE" || d[6] === "PARTIALLY_RESERVED"
  ).length;

  const totalQuantity = donations.reduce(
    (sum, d) => sum + Number(d[3] || 0),
    0
  );

  return (
    <main className="min-h-screen bg-[#F5F0E4] text-[#123D32]">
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
        RESTAURANT PANEL
      </p>

      <nav className="mt-5 space-y-3 text-sm">

        <a
          href="/dashboard/restaurant"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl bg-white/10 p-3"
        >
          <Utensils size={18} />
          Dashboard
        </a>

        <a
          href="/dashboard/restaurant"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
        >
          <PlusCircle size={18} />
          Food Donations
        </a>

        <a
          href="/dashboard/restaurant"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
        >
          <Package size={18} />
          My Donations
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

      {/* SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-gradient-to-b from-[#01271E] to-[#075640] p-6 text-white md:flex">
        <div className="flex items-center gap-3 border-b border-white/15 pb-7">
          <div className="rounded-xl border border-[#D4AF37]/50 p-3 text-[#E5C76B]">
            <Leaf />
          </div>
          <div>
            <p className="font-bold tracking-wider">FOOD RESCUE</p>
            <p className="text-[10px] tracking-[4px] text-[#E5C76B]">
              INTELLIGENCE
            </p>
          </div>
        </div>

        <p className="mt-8 text-xs font-bold tracking-[3px] text-[#D4AF37]">
          RESTAURANT PANEL
        </p>

        <div className="mt-5 space-y-4 text-sm">
          <p className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <Utensils size={18} /> Dashboard
          </p>
          <p className="flex items-center gap-3 p-3">
            <PlusCircle size={18} /> Food Donations
          </p>
          <p className="flex items-center gap-3 p-3">
            <Package size={18} /> My Donations
          </p>
          <a
  href="/map"
  className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-white/10"
>
  <MapPin size={18} />
  Organization Map
</a>
        </div>

        <div className="mt-auto rounded-2xl border border-[#D4AF37]/30 p-4">
          <p className="font-semibold text-[#E5C76B]">
            Reduce Food Waste
          </p>
          <p className="mt-2 text-xs leading-6 text-emerald-100/75">
            Turn surplus food into meaningful support for communities.
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="md:pl-64">

        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#E7E0D2] bg-[#FFFEFA]/95 px-5 py-4 md:px-9">
        <button
  onClick={() => setMobileMenuOpen(true)}
  className="mr-3 rounded-lg border border-[#D8D1C2] bg-white p-2 md:hidden"
  aria-label="Open menu"
>
  <Menu size={22} />
</button>
          <div>
            <p className="text-[10px] font-bold tracking-[4px] text-[#A88A35]">
              RESTAURANT WORKSPACE
            </p>
            <h1 className="text-xl font-bold md:text-2xl">
              Restaurant Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => token && loadDonations(token)}
              className="flex items-center gap-2 rounded-xl border bg-white px-3 py-2 text-sm"
            >
              <RefreshCw size={15} /> Refresh
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">
                {user?.name || "Restaurant"}
              </p>
              <p className="text-xs text-gray-500">Restaurant Partner</p>
            </div>

            <button
              onClick={logout}
              className="rounded-full bg-[#064E3B] p-3 text-[#E5C76B]"
              title="Logout"
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-9">

          {/* WELCOME */}
          <section className="rounded-[26px] bg-gradient-to-r from-[#01271E] via-[#075640] to-[#087653] p-8 text-white shadow-lg">
            <p className="inline-flex rounded-full border border-[#D4AF37]/50 px-4 py-2 text-xs font-bold text-[#E5C76B]">
              RESTAURANT CONTROL CENTER
            </p>

            <h2 className="mt-6 font-serif text-3xl md:text-4xl">
              Welcome, {user?.name || "Restaurant Partner"}
            </h2>

            <p className="mt-3 text-sm text-emerald-50">
              Manage surplus food donations and help reduce food waste.
            </p>
          </section>

          {/* NOTIFICATIONS */}
          {notice && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              <CheckCircle2 className="mr-2 inline" size={18} />
              {notice}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mr-2 inline" size={18} />
              {error}
            </div>
          )}

          {/* STATISTICS */}
          <section>
            <h2 className="mb-4 text-lg font-bold">Donation Overview</h2>

            <div className="grid gap-4 sm:grid-cols-3">

              {[
                ["Total Donations", totalDonations, Package],
                ["Available Donations", availableDonations, CheckCircle2],
                ["Total Food Quantity", totalQuantity, Utensils],
              ].map(([label, value, Icon]) => {
                const I = Icon as typeof Package;

                return (
                  <div
                    key={String(label)}
                    className="rounded-2xl border border-[#E5DFD2] bg-[#FFFEFA] p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      {String(label)}
                      <span className="rounded-xl bg-[#E8EEE8] p-2 text-[#075640]">
                        <I size={19} />
                      </span>
                    </div>

                    <p className="mt-4 text-3xl font-bold">
                      {loading ? "..." : String(value)}
                    </p>
                  </div>
                );
              })}

            </div>
          </section>

          {/* CREATE DONATION */}
          <section className="rounded-2xl border border-[#E5DFD2] bg-[#FFFEFA] p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">
              <PlusCircle className="text-[#A88A35]" size={24} />
              <div>
                <h2 className="text-lg font-bold">Create Food Donation</h2>
                <p className="text-sm text-gray-500">
                  Add details about surplus food.
                </p>
              </div>
            </div>

            <form onSubmit={handleDonation} className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Food Category ID
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.categoryId}
                  onChange={(e) =>
                    setForm({ ...form, categoryId: e.target.value })
                  }
                  placeholder="Enter category ID"
                  className="w-full rounded-xl border p-3 outline-none focus:border-[#075640]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Food Name
                </label>
                <input
                  required
                  value={form.foodName}
                  onChange={(e) =>
                    setForm({ ...form, foodName: e.target.value })
                  }
                  placeholder="e.g. Vegetable Rice"
                  className="w-full rounded-xl border p-3 outline-none focus:border-[#075640]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                  placeholder="Enter quantity"
                  className="w-full rounded-xl border p-3 outline-none focus:border-[#075640]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Unit
                </label>
                <select
                  value={form.unit}
                  onChange={(e) =>
                    setForm({ ...form, unit: e.target.value })
                  }
                  className="w-full rounded-xl border bg-white p-3 outline-none"
                >
                  <option value="KG">KG</option>
                  <option value="PLATES">Plates</option>
                  <option value="PACKETS">Packets</option>
                  <option value="LITRES">Litres</option>
                  <option value="PIECES">Pieces</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Prepared At
                </label>
                <input
                  type="datetime-local"
                  required
                  value={form.preparedAt}
                  onChange={(e) =>
                    setForm({ ...form, preparedAt: e.target.value })
                  }
                  className="w-full rounded-xl border p-3 outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Use By / Expiry
                </label>
                <input
                  type="datetime-local"
                  required
                  value={form.useBy}
                  onChange={(e) =>
                    setForm({ ...form, useBy: e.target.value })
                  }
                  className="w-full rounded-xl border p-3 outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the donated food..."
                  className="w-full rounded-xl border p-3 outline-none focus:border-[#075640]"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#075640] py-4 font-bold text-white transition hover:bg-[#064E3B] disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Food Donation"}
                </button>
              </div>

            </form>
          </section>

          {/* MY DONATIONS */}
          <section className="rounded-2xl border border-[#E5DFD2] bg-[#FFFEFA] p-6 shadow-sm">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">My Food Donations</h2>
                <p className="text-sm text-gray-500">
                  Your donation history.
                </p>
              </div>
              <Clock className="text-[#A88A35]" />
            </div>

            {loading ? (
              <p className="py-8 text-center text-gray-500">
                Loading donations...
              </p>
            ) : donations.length === 0 ? (
              <p className="rounded-xl bg-[#F8F6EF] p-8 text-center text-sm text-gray-500">
                No donations created yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-[#F7F4EB] text-xs uppercase text-gray-500">
                    <tr>
                      <th className="p-3">ID</th>
                      <th className="p-3">Food</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Total Qty</th>
                      <th className="p-3">Available</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {donations.map((d) => (
                      <tr key={d[0]} className="border-b border-[#EEE9DE]">
                        <td className="p-3">#{d[0]}</td>
                        <td className="p-3 font-semibold">{d[1]}</td>
                        <td className="p-3">{d[2]}</td>
                        <td className="p-3">{d[3]} {d[5]}</td>
                        <td className="p-3">{d[4]} {d[5]}</td>
                        <td className="p-3">
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                            {d[6]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </section>

          <footer className="border-t border-[#E5DFD2] py-5 text-center text-xs text-gray-500">
            © 2026 Food Rescue Intelligence · Restaurant Workspace
          </footer>

        </div>
      </section>
    </main>
  );
}