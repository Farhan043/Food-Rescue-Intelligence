"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Leaf, LayoutDashboard, Utensils, Package, Truck, Clock, LogOut,
  Menu, X, RefreshCw, Search, MapPin, CalendarClock, CheckCircle2,
  AlertCircle, Heart, ArrowUpRight, History, ShieldCheck
} from "lucide-react";

type Donation = {
  id: number; restaurant: string; category: string; food: string;
  description: string; quantity: number; unit: string;
  preparedAt: string; useBy: string;
};
type FoodRequest = {
  id: number; food: string; quantity: number; unit: string;
  status: string; requestedAt: string; requiredBy: string;
};
type Delivery = {
  id: number; requestId: number; food: string; quantity: number;
  unit: string; status: string; volunteer: string; assignedAt: string;
  completedAt: string; restaurant: string; pickupAddress: string;
};
type HistoryItem = {
  id: number; status: string; description: string; updatedAt: string; updatedBy: string;
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const moneyDate = (value: unknown) => {
  if (!value) return "—";
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};
const rowsOf = (payload: any, key: string): any[] => {
  const value = payload?.[key] ?? payload?.data?.[key] ?? payload?.[key?.toLowerCase()];
  return Array.isArray(value) ? value : [];
};
const statusTone = (status: string) => {
  const s = status.toUpperCase();
  if (["RECEIVED", "DELIVERED", "FULFILLED", "APPROVED"].includes(s)) return "bg-emerald-100 text-emerald-800";
  if (["REJECTED", "CANCELLED", "EXPIRED"].includes(s)) return "bg-red-100 text-red-700";
  return "bg-amber-100 text-amber-800";
};

export default function NGODashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState({ availableDonations: 0, myRequests: 0, activeDeliveries: 0, pendingRequests: 0 });
  const [donations, setDonations] = useState<Donation[]>([]);
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [search, setSearch] = useState("");
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [requiredBy, setRequiredBy] = useState("");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [historyFor, setHistoryFor] = useState<number | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const authHeaders = useMemo(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  }), [token]);

  const fetchJson = useCallback(async (path: string, options: RequestInit = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: { ...authHeaders, ...(options.headers || {}) },
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
    return data;
  }, [authHeaders]);

  const loadDashboard = useCallback(async (showSpinner = false) => {
    if (!token) return;
    if (showSpinner) setRefreshing(true);
    setError("");
    try {
      const [dash, donationData, requestData, deliveryData] = await Promise.all([
        fetchJson("/api/ngo/dashboard"),
        fetchJson("/api/donations"),
        fetchJson("/api/requests/my"),
        fetchJson("/api/ngo/deliveries"),
      ]);

      setProfile(dash.profile || null);
      if (dash.stats) setStats({
        availableDonations: Number(dash.stats.availableDonations || 0),
        myRequests: Number(dash.stats.myRequests || 0),
        activeDeliveries: Number(dash.stats.activeDeliveries || 0),
        pendingRequests: Number(dash.stats.pendingRequests || 0),
      });

      const donationRows = rowsOf(donationData, "donations");
      const parsedDonations: Donation[] = donationRows.map((r: any) => Array.isArray(r) ? ({
        id: Number(r[0]), restaurant: String(r[1] ?? "Restaurant"), category: String(r[2] ?? "Food"),
        food: String(r[3] ?? "Food donation"), description: String(r[4] ?? ""),
        quantity: Number(r[5] ?? 0), unit: String(r[6] ?? "units"),
        preparedAt: String(r[7] ?? ""), useBy: String(r[8] ?? ""),
      }) : ({
        id: Number(r.DONATION_ID), restaurant: String(r.RESTAURANT_NAME ?? "Restaurant"),
        category: String(r.CATEGORY_NAME ?? "Food"), food: String(r.FOOD_NAME ?? "Food donation"),
        description: String(r.DESCRIPTION ?? ""), quantity: Number(r.AVAILABLE_QUANTITY ?? 0),
        unit: String(r.UNIT ?? "units"), preparedAt: String(r.PREPARED_AT ?? ""), useBy: String(r.USE_BY ?? ""),
      }));
      setDonations(parsedDonations);

      const requestRows = rowsOf(requestData, "requests");
      const parsedRequests: FoodRequest[] = requestRows.map((r: any) => Array.isArray(r) ? ({
        id: Number(r[0]), food: String(r[1] ?? "Food"), quantity: Number(r[2] ?? 0),
        unit: String(r[3] ?? "units"), status: String(r[4] ?? "PENDING"),
        requestedAt: String(r[5] ?? ""), requiredBy: String(r[6] ?? ""),
      }) : ({
        id: Number(r.REQUEST_ID), food: String(r.FOOD_NAME ?? "Food"),
        quantity: Number(r.REQUESTED_QUANTITY ?? 0), unit: String(r.UNIT ?? "units"),
        status: String(r.REQUEST_STATUS ?? "PENDING"), requestedAt: String(r.REQUEST_DATE ?? ""),
        requiredBy: String(r.REQUIRED_BY ?? ""),
      }));
      setRequests(parsedRequests);

      const deliveryRows = rowsOf(deliveryData, "deliveries");
      const parsedDeliveries: Delivery[] = deliveryRows.map((r: any) => Array.isArray(r) ? ({
        id: Number(r[0]), requestId: Number(r[1]), food: String(r[2] ?? "Food"),
        quantity: Number(r[3] ?? 0), unit: String(r[4] ?? "units"), status: String(r[5] ?? "ASSIGNED"),
        volunteer: String(r[6] ?? "Not assigned"), assignedAt: String(r[7] ?? ""),
        completedAt: String(r[8] ?? ""), restaurant: String(r[9] ?? "Restaurant"),
        pickupAddress: String(r[10] ?? ""),
      }) : ({
        id: Number(r.DISTRIBUTION_ID), requestId: Number(r.REQUEST_ID), food: String(r.FOOD_NAME ?? "Food"),
        quantity: Number(r.ALLOCATED_QUANTITY ?? 0), unit: String(r.UNIT ?? "units"),
        status: String(r.DISTRIBUTION_STATUS ?? "ASSIGNED"), volunteer: String(r.VOLUNTEER_NAME ?? "Not assigned"),
        assignedAt: String(r.ASSIGNED_AT ?? ""), completedAt: String(r.COMPLETED_AT ?? ""),
        restaurant: String(r.RESTAURANT_NAME ?? "Restaurant"), pickupAddress: String(r.PICKUP_ADDRESS ?? ""),
      }));
      setDeliveries(parsedDeliveries);

      // If the current backend still returns the original welcome-only dashboard response,
      // calculate the visible request counts from the request list rather than showing placeholders.
      if (!dash.stats) {
        setStats({
          availableDonations: parsedDonations.length,
          myRequests: parsedRequests.length,
          pendingRequests: parsedRequests.filter((r) => r.status.toUpperCase() === "PENDING").length,
          activeDeliveries: parsedDeliveries.filter((d) => !["RECEIVED", "CANCELLED"].includes(d.status.toUpperCase())).length,
        });
      }
    } catch (e: any) {
      setError(e.message || "Dashboard data could not be loaded.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchJson, token]);

  useEffect(() => {
    const savedToken = sessionStorage.getItem("fr_token");
    const storedUser = sessionStorage.getItem("fr_user");
    if (!savedToken || !storedUser) { router.replace("/login"); return; }
    try {
      const parsed = JSON.parse(storedUser);
      const role = String(parsed.role || parsed.user_role || parsed.USER_ROLE || "").toUpperCase();
      if (role !== "NGO") { router.replace("/login"); return; }
      setUser(parsed);
      setToken(savedToken);
    } catch { router.replace("/login"); }
  }, [router]);

  useEffect(() => { if (token) loadDashboard(); }, [token, loadDashboard]);

  const logout = () => {
    sessionStorage.removeItem("fr_token");
    sessionStorage.removeItem("fr_user");
    router.replace("/login");
  };

  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDonation) return;
    if (!profile || String(profile[4] ?? profile.VERIFICATION_STATUS ?? "").toUpperCase() !== "VERIFIED") {
      setError("Your NGO profile must be VERIFIED before submitting a food request.");
      return;
    }
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0 || qty > selectedDonation.quantity) {
      setError(`Enter a whole number between 1 and ${selectedDonation.quantity}.`);
      return;
    }
    if (!requiredBy || new Date(requiredBy) <= new Date()) {
      setError("Please choose a required-by date and time in the future.");
      return;
    }
    setSubmitting(true); setError(""); setNotice("");
    try {
      await fetchJson("/api/requests", {
        method: "POST",
        body: JSON.stringify({ donationId: selectedDonation.id, requestedQuantity: qty, requiredBy: new Date(requiredBy).toISOString(), remarks }),
      });
      setNotice("Food request submitted successfully. You can track its status under My Requests.");
      setSelectedDonation(null); setQuantity("1"); setRequiredBy(""); setRemarks("");
      await loadDashboard();
    } catch (e: any) { setError(e.message || "Could not submit the request."); }
    finally { setSubmitting(false); }
  };

  const openHistory = async (deliveryId: number) => {
    setHistoryFor(deliveryId); setHistory([]); setHistoryLoading(true);
    try {
      const data = await fetchJson(`/api/deliveries/${deliveryId}/history`);
      const rows = rowsOf(data, "history");
      setHistory(rows.map((r: any) => Array.isArray(r) ? ({
        id: Number(r[0]), status: String(r[1] ?? ""), description: String(r[2] ?? ""),
        updatedAt: String(r[3] ?? ""), updatedBy: String(r[4] ?? ""),
      }) : ({
        id: Number(r.UPDATE_ID), status: String(r.DELIVERY_STATUS ?? ""), description: String(r.DESCRIPTION ?? ""),
        updatedAt: String(r.UPDATED_AT ?? ""), updatedBy: String(r.UPDATED_BY ?? ""),
      })));
    } catch (e: any) { setError(e.message || "Unable to load delivery history."); }
    finally { setHistoryLoading(false); }
  };

  const confirmReceipt = async (delivery: Delivery) => {
    if (delivery.status.toUpperCase() !== "DELIVERED") return;
    setConfirmingId(delivery.id); setError(""); setNotice("");
    try {
      await fetchJson(`/api/ngo/deliveries/${delivery.id}/confirm`, { method: "PUT", body: JSON.stringify({}) });
      setNotice(`Receipt confirmed for ${delivery.food}.`);
      await loadDashboard();
    } catch (e: any) { setError(e.message || "Unable to confirm receipt."); }
    finally { setConfirmingId(null); }
  };

  const filteredDonations = donations.filter((d) => `${d.food} ${d.restaurant} ${d.category}`.toLowerCase().includes(search.toLowerCase()));
  const name = user?.name || user?.fullName || user?.full_name || user?.FULL_NAME || "NGO Partner";
  const profileName = Array.isArray(profile) ? profile[1] : profile?.NGO_NAME;
  const verification = Array.isArray(profile) ? profile[4] : profile?.VERIFICATION_STATUS;
  const verified = String(verification || "").toUpperCase() === "VERIFIED";

  const nav = [
  { label: "Overview", icon: LayoutDashboard, href: "#overview" },
  { label: "Available Food", icon: Utensils, href: "#food" },
  { label: "My Requests", icon: Package, href: "#requests" },
  { label: "Deliveries", icon: Truck, href: "#deliveries" },
  { label: "Organization Map", icon: MapPin, href: "/map" },
];

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#F6F4EB] text-[#064E3B]">Loading your NGO workspace...</div>;

  return (
    <main className="min-h-screen bg-[#F6F4EB] text-[#153D30]">
      {mobileMenu && <div className="fixed inset-0 z-50 bg-black/50 lg:hidden"><aside className="h-full w-72 bg-[#032B21] p-6 text-white"><div className="flex justify-between"><b>FOOD RESCUE</b><button onClick={() => setMobileMenu(false)} aria-label="Close menu"><X /></button></div><nav className="mt-10 space-y-2">{nav.map((n) => { const Icon = n.icon; return <a key={n.label} href={n.href} onClick={() => setMobileMenu(false)} className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-white/10"><Icon size={18}/>{n.label}</a>; })}</nav><button onClick={logout} className="mt-10 flex items-center gap-3 px-4 py-3 text-red-200"><LogOut size={18}/>Logout</button></aside></div>}

      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col bg-gradient-to-b from-[#01251C] to-[#07523D] p-6 text-white lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 pb-8"><div className="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3"><Leaf size={27} className="text-[#E7C968]"/></div><div><h2 className="font-bold tracking-wider">FOOD RESCUE</h2><p className="text-[10px] tracking-[4px] text-[#E7C968]">INTELLIGENCE</p></div></div>
        <p className="mb-4 mt-9 text-xs font-bold tracking-[3px] text-[#D4AF37]">WORKSPACE</p>
        <nav className="space-y-2">{nav.map((n, i) => { const Icon = n.icon; return <a key={n.label} href={n.href} className={`flex items-center gap-3 rounded-xl px-4 py-3 transition ${i === 0 ? "border border-[#D4AF37]/20 bg-[#D4AF37]/15 text-[#E7C968]" : "text-white/70 hover:bg-white/10 hover:text-white"}`}><Icon size={19}/>{n.label}</a>; })}</nav>
        <div className="mt-auto rounded-2xl border border-[#D4AF37]/30 bg-white/[0.06] p-5"><Heart size={25} className="mb-3 text-[#E7C968]"/><h3 className="font-semibold">Every Meal Matters</h3><p className="mt-2 text-xs leading-6 text-white/60">Together, we connect surplus food with communities that need it.</p></div>
        <button onClick={logout} className="mt-5 flex items-center gap-3 rounded-xl px-4 py-3 text-white/70 hover:bg-red-500/20 hover:text-white"><LogOut size={19}/>Logout</button>
      </aside>

      <section className="lg:ml-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E6E0D1] bg-[#FFFEFA]/95 px-5 py-5 backdrop-blur md:px-9">
          <div className="flex items-center gap-3"><button onClick={() => setMobileMenu(true)} className="rounded-lg p-2 hover:bg-[#F1EBDD] lg:hidden" aria-label="Open menu"><Menu/></button><div><p className="text-[10px] font-bold tracking-[3px] text-[#A78328]">NGO WORKSPACE</p><h1 className="mt-1 text-xl font-bold text-[#064E3B] md:text-2xl">Dashboard Overview</h1></div></div>
          <div className="flex items-center gap-3"><button onClick={() => loadDashboard(true)} disabled={refreshing} className="flex items-center gap-2 rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm text-[#064E3B] hover:bg-[#F5F0E4] disabled:opacity-50"><RefreshCw size={16} className={refreshing ? "animate-spin" : ""}/><span className="hidden sm:inline">Refresh</span></button><div className="hidden text-right sm:block"><p className="text-sm font-bold">{name}</p><p className="text-xs text-gray-500">NGO Partner</p></div><div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#064E3B] font-bold text-[#E7C968]">{String(name).charAt(0).toUpperCase()}</div><button
  onClick={logout}
  className="hidden lg:inline-flex items-center gap-2 rounded-xl border border-[#E5E0D5] px-4 py-2 text-sm font-semibold text-[#064E3B] transition hover:bg-red-50 hover:text-red-700"
>
  <LogOut size={17} />
  Logout
</button></div>
        </header>

        <div id="overview" className="p-5 md:p-9">
          {error && <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><AlertCircle size={18} className="mt-0.5 shrink-0"/><span>{error}</span><button className="ml-auto" onClick={() => setError("")} aria-label="Dismiss error"><X size={17}/></button></div>}
          {notice && <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><CheckCircle2 size={18} className="mt-0.5 shrink-0"/><span>{notice}</span><button className="ml-auto" onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}

          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#01251C] via-[#064E3B] to-[#087052] p-8 text-white shadow-xl md:p-11"><div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border border-[#D4AF37]/20"/><div className="relative max-w-2xl"><span className="inline-block rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-2 text-xs font-bold tracking-widest text-[#E7C968]">✦ WELCOME TO FOOD RESCUE</span><h2 className="mt-7 font-serif text-3xl leading-tight md:text-5xl">Welcome back,<br/><span className="italic text-[#E7C968]">{profileName || name}</span></h2><p className="mt-5 max-w-lg text-sm leading-7 text-white/75">Discover surplus food, connect with restaurants and help deliver meaningful change to communities.</p><a href="#food" className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#D4AF37] px-6 py-3 font-bold text-[#153D30] hover:bg-[#E7C968]">Explore Food Donations <ArrowUpRight size={18}/></a></div></section>

          <section className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-5"><div className="flex items-center gap-3"><ShieldCheck className="text-[#A78328]"/><div><p className="font-semibold">NGO Verification</p><p className="text-sm text-gray-500">{profileName || "NGO profile"}</p></div></div><span className={`rounded-full px-4 py-2 text-xs font-bold ${verified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{verification || "PROFILE NOT FOUND"}</span></section>

          <section className="mt-9"><h2 className="text-xl font-bold text-[#064E3B]">Your Activity</h2><p className="mt-2 text-sm text-gray-500">Live summary of your food rescue activity.</p><div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{[
            { title: "Available Donations", value: stats.availableDonations, icon: Utensils },
            { title: "My Requests", value: stats.myRequests, icon: Package },
            { title: "Active Deliveries", value: stats.activeDeliveries, icon: Truck },
            { title: "Pending Requests", value: stats.pendingRequests, icon: Clock },
          ].map((item) => { const Icon = item.icon; return <div key={item.title} className="rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-6 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm text-gray-500">{item.title}</p><div className="rounded-xl bg-[#064E3B]/10 p-3 text-[#064E3B]"><Icon size={22}/></div></div><h3 className="mt-5 text-3xl font-bold text-[#064E3B]">{item.value}</h3><p className="mt-2 text-xs text-gray-400">Updated from the database</p></div>; })}</div></section>

          <section id="food" className="mt-10 rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-6 shadow-sm md:p-7"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-bold text-[#064E3B]">Available Food Donations</h2><p className="mt-2 text-sm text-gray-500">Browse food shared by verified restaurants.</p></div><div className="relative"><Search size={17} className="absolute left-3 top-3 text-gray-400"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search food or restaurant" className="w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#A78328] sm:w-64"/></div></div>
            {filteredDonations.length === 0 ? <div className="mt-7 rounded-xl border border-dashed border-[#D4AF37]/50 bg-[#F9F7EF] p-10 text-center"><Utensils size={36} className="mx-auto text-[#A78328]"/><h3 className="mt-4 font-semibold text-[#064E3B]">No available donations found</h3><p className="mt-2 text-sm text-gray-500">New restaurant donations will appear here when available.</p></div> : <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{filteredDonations.map((d) => <article key={d.id} className="rounded-2xl border border-[#E8E1D2] bg-white p-5"><div className="flex items-start justify-between gap-3"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{d.category}</span><span className="text-xs text-gray-400">#{d.id}</span></div><h3 className="mt-4 text-lg font-bold text-[#064E3B]">{d.food}</h3><p className="mt-1 text-sm text-gray-500">{d.restaurant}</p>{d.description && <p className="mt-3 line-clamp-2 text-sm text-gray-600">{d.description}</p>}<div className="mt-4 flex items-center justify-between text-sm"><span className="font-semibold">{d.quantity} {d.unit} available</span><span className="text-xs text-gray-500">Use by: {moneyDate(d.useBy)}</span></div><button onClick={() => { setSelectedDonation(d); setQuantity("1"); setRemarks(""); }} disabled={!verified} className="mt-5 w-full rounded-xl bg-[#064E3B] px-4 py-3 text-sm font-bold text-white hover:bg-[#087052] disabled:cursor-not-allowed disabled:bg-gray-300">{verified ? "Request This Food" : "Verification Required"}</button></article>)}</div>}
          </section>

          <section id="requests" className="mt-7 rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-6 shadow-sm md:p-7"><h2 className="text-xl font-bold text-[#064E3B]">My Food Requests</h2><p className="mt-2 text-sm text-gray-500">Monitor request history and approval status.</p>{requests.length === 0 ? <div className="mt-6 rounded-xl bg-[#F9F7EF] p-9 text-center text-sm text-gray-500">You have not submitted any food requests yet.</div> : <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-[#F5F1E7] text-xs uppercase tracking-wide text-gray-500"><tr><th className="p-3">Request</th><th className="p-3">Food</th><th className="p-3">Quantity</th><th className="p-3">Status</th><th className="p-3">Required by</th></tr></thead><tbody>{requests.map((r) => <tr key={r.id} className="border-b border-[#EEE9DE]"><td className="p-3 font-semibold">#{r.id}</td><td className="p-3">{r.food}</td><td className="p-3">{r.quantity} {r.unit}</td><td className="p-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusTone(r.status)}`}>{r.status}</span></td><td className="p-3">{moneyDate(r.requiredBy)}</td></tr>)}</tbody></table></div>}</section>

          <section id="deliveries" className="mt-7 rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-6 shadow-sm md:p-7"><h2 className="text-xl font-bold text-[#064E3B]">Delivery Tracking</h2><p className="mt-2 text-sm text-gray-500">Follow deliveries assigned to volunteers for your requests.</p>{deliveries.length === 0 ? <div className="mt-6 rounded-xl bg-[#F9F7EF] p-9 text-center text-sm text-gray-500">No deliveries have been assigned to your requests yet.</div> : <div className="mt-6 grid gap-4">{deliveries.map((d) => <article key={d.id} className="rounded-xl border border-[#E8E1D2] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-gray-400">DELIVERY #{d.id} · REQUEST #{d.requestId}</p><h3 className="mt-1 font-bold text-[#064E3B]">{d.food}</h3><p className="mt-1 text-sm text-gray-500">{d.quantity} {d.unit} · Volunteer: {d.volunteer}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusTone(d.status)}`}>{d.status}</span></div><div className="mt-4 grid gap-2 text-xs text-gray-500 sm:grid-cols-2"><p className="flex items-center gap-2"><MapPin size={14}/>Pickup: {d.restaurant}{d.pickupAddress ? `, ${d.pickupAddress}` : ""}</p><p className="flex items-center gap-2"><CalendarClock size={14}/>Assigned: {moneyDate(d.assignedAt)}</p></div><div className="mt-4 flex flex-wrap gap-2"><button onClick={() => openHistory(d.id)} className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/60 px-3 py-2 text-xs font-semibold text-[#80621D] hover:bg-[#D4AF37]/10"><History size={14}/>View history</button>{d.status.toUpperCase() === "DELIVERED" && <button onClick={() => confirmReceipt(d)} disabled={confirmingId === d.id} className="rounded-lg bg-[#064E3B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#087052] disabled:opacity-50">{confirmingId === d.id ? "Confirming..." : "Confirm receipt"}</button>}</div></article>)}</div>}</section>

          <footer className="mt-10 border-t border-[#E5E0D5] py-7 text-center text-xs text-gray-500">© 2026 Food Rescue Intelligence · Rescuing Surplus Food, Connecting Communities.</footer>
        </div>
      </section>

      {selectedDonation && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"><form onSubmit={submitRequest} className="w-full max-w-lg rounded-2xl bg-[#FFFEFA] p-6 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-xs font-bold tracking-widest text-[#A78328]">FOOD REQUEST</p><h2 className="mt-1 text-xl font-bold text-[#064E3B]">{selectedDonation.food}</h2><p className="mt-1 text-sm text-gray-500">{selectedDonation.quantity} {selectedDonation.unit} available</p></div><button type="button" onClick={() => setSelectedDonation(null)} aria-label="Close request form"><X/></button></div><label className="mt-5 block text-sm font-semibold">Requested quantity</label><input type="number" min="1" max={selectedDonation.quantity} step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} required className="mt-2 w-full rounded-xl border border-[#E5E0D5] p-3 outline-none focus:border-[#A78328]"/><label className="mt-4 block text-sm font-semibold">Required by</label><input type="datetime-local" value={requiredBy} onChange={(e) => setRequiredBy(e.target.value)} required className="mt-2 w-full rounded-xl border border-[#E5E0D5] p-3 outline-none focus:border-[#A78328]"/><label className="mt-4 block text-sm font-semibold">Remarks (optional)</label><textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} maxLength={250} rows={3} className="mt-2 w-full rounded-xl border border-[#E5E0D5] p-3 outline-none focus:border-[#A78328]" placeholder="Add a note for the restaurant or admin"/><div className="mt-6 flex gap-3"><button type="button" onClick={() => setSelectedDonation(null)} className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold">Cancel</button><button disabled={submitting} className="flex-1 rounded-xl bg-[#064E3B] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{submitting ? "Submitting..." : "Submit request"}</button></div></form></div>}

      {historyFor !== null && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"><div className="w-full max-w-lg rounded-2xl bg-[#FFFEFA] p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="text-lg font-bold text-[#064E3B]">Delivery history · #{historyFor}</h2><button onClick={() => setHistoryFor(null)} aria-label="Close history"><X/></button></div>{historyLoading ? <p className="py-8 text-center text-sm text-gray-500">Loading history...</p> : history.length === 0 ? <p className="py-8 text-center text-sm text-gray-500">No history updates found.</p> : <div className="mt-5 space-y-4">{history.map((h) => <div key={h.id} className="border-l-2 border-[#D4AF37] pl-4"><p className="font-semibold text-[#064E3B]">{h.status}</p><p className="mt-1 text-sm text-gray-600">{h.description}</p><p className="mt-1 text-xs text-gray-400">{moneyDate(h.updatedAt)} · {h.updatedBy}</p></div>)}</div>}<button onClick={() => setHistoryFor(null)} className="mt-5 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold">Close</button></div></div>}
    </main>
  );
}
