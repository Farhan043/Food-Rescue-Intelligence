// "use client";


// import { motion } from "framer-motion";
// import {
//   ArrowRight,
//   Heart,
//   Leaf,
//   MapPin,
//   ShieldCheck,
//   Utensils,
//   Users,
//   Truck,
//   Sparkles,
//   Menu,
// } from "lucide-react";

// const features = [
//   {
//     icon: Utensils,
//     title: "Food Donations",
//     description:
//       "Restaurants can share surplus food and help reduce unnecessary food waste.",
//   },
//   {
//     icon: Users,
//     title: "NGO Connections",
//     description:
//       "Connect verified NGOs with available food donations in their communities.",
//   },
//   {
//     icon: Truck,
//     title: "Smart Distribution",
//     description:
//       "Coordinate volunteers and manage food deliveries through one platform.",
//   },
//   {
//     icon: MapPin,
//     title: "Live Tracking",
//     description:
//       "Follow active deliveries and improve transparency throughout distribution.",
//   },
// ];

// const stats = [
//   { value: "01", label: "One Connected Platform" },
//   { value: "03", label: "Community Partner Roles" },
//   { value: "∞", label: "Opportunities to Help" },
// ];

// export default function Home() {
//   return (
//     <main className="min-h-screen bg-[#FAF7F0] text-[#18352B]">

//       {/* NAVBAR */}
//       <nav className="sticky top-0 z-50 border-b border-[#D4AF37]/20 bg-[#FAF7F0]/95 backdrop-blur-md">
//         <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

//           <a href="#" className="flex items-center gap-3">
//             <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#064E3B] text-[#D4AF37]">
//               <Leaf size={25} />
//             </div>

//             <div>
//               <h1 className="text-lg font-bold tracking-wide text-[#064E3B]">
//                 FOOD RESCUE
//               </h1>
//               <p className="text-[10px] font-semibold tracking-[3px] text-[#A78328]">
//                 INTELLIGENCE
//               </p>
//             </div>
//           </a>

//           <div className="hidden items-center gap-9 text-sm font-medium md:flex">
//             <a href="#home" className="hover:text-[#A78328]">Home</a>
//             <a href="#about" className="hover:text-[#A78328]">About</a>
//             <a href="#features" className="hover:text-[#A78328]">Features</a>
//             <a href="#impact" className="hover:text-[#A78328]">Our Impact</a>
//           </div>

//           <div className="hidden items-center gap-3 md:flex">
//             <a
//               href="/login"
//               className="rounded-full px-5 py-3 text-sm font-semibold text-[#064E3B] hover:bg-[#DCE8DF]"
//             >
//               Login
//             </a>

//             <a
//               href="/register"
//               className="rounded-full bg-[#064E3B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#022C22]"
//             >
//               Get Started <ArrowRight className="ml-2 inline" size={16} />
//             </a>
//           </div>

//           <button className="text-[#064E3B] md:hidden" aria-label="Menu">
//             <Menu size={26} />
//           </button>
//         </div>
//       </nav>

//       {/* HERO SECTION */}
//       <section
//         id="home"
//         className="relative overflow-hidden bg-[#022C22] text-white"
//       >
//         <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-[#D4AF37]/20" />
//         <div className="absolute -bottom-48 -left-24 h-96 w-96 rounded-full border border-[#D4AF37]/20" />

//         <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 md:grid-cols-2 md:py-32">

//           <motion.div
//             initial={{ opacity: 0, y: 25 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.8 }}
//           >
//             <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 px-4 py-2 text-xs tracking-wider text-[#E6C66D]">
//               <Sparkles size={15} />
//               TECHNOLOGY WITH A PURPOSE
//             </div>

//             <h2 className="text-5xl font-semibold leading-tight md:text-7xl">
//               Every Meal
//               <br />
//               Deserves a
//               <br />
//               <span className="font-serif italic text-[#D4AF37]">
//                 Second Chance.
//               </span>
//             </h2>

//             <p className="mt-8 max-w-lg text-base leading-8 text-[#D1DED7]">
//               Connecting restaurants, NGOs and volunteers to transform
//               surplus food into meaningful community support.
//             </p>

//             <div className="mt-10 flex flex-wrap gap-4">
//               <a
//                 href="/register"
//                 className="rounded-full bg-[#D4AF37] px-8 py-4 font-semibold text-[#022C22] transition hover:bg-[#E6C66D]"
//               >
//                 Start Making Impact <ArrowRight className="ml-2 inline" size={18} />
//               </a>

//               <a
//                 href="#about"
//                 className="rounded-full border border-white/30 px-8 py-4 font-semibold transition hover:bg-white/10"
//               >
//                 Discover Our Mission
//               </a>
//             </div>
//           </motion.div>

//           {/* HERO VISUAL CARD */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.9 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ duration: 0.9 }}
//             className="relative"
//           >
//             <div className="rounded-[2rem] border border-[#D4AF37]/30 bg-[#064E3B] p-5 shadow-2xl md:p-8">

//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm text-[#D1DED7]">Our Mission</p>
//                   <h3 className="mt-1 text-2xl font-semibold">
//                     Food for Everyone
//                   </h3>
//                 </div>

//                 <Heart className="text-[#D4AF37]" size={32} />
//               </div>

//               <div className="my-8 flex h-64 items-center justify-center rounded-2xl border border-[#D4AF37]/20 bg-[#022C22]">
//                 <div className="text-center">
//                   <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#064E3B]">
//                     <Leaf size={58} className="text-[#D4AF37]" />
//                   </div>

//                   <p className="mt-5 font-serif text-2xl italic text-[#E6C66D]">
//                     Rescue. Redistribute. Reconnect.
//                   </p>
//                 </div>
//               </div>

//               <div className="grid grid-cols-3 gap-3 text-center">
//                 <div className="rounded-xl bg-white/5 p-4">
//                   <Utensils className="mx-auto text-[#D4AF37]" />
//                   <p className="mt-2 text-xs text-[#D1DED7]">Restaurants</p>
//                 </div>

//                 <div className="rounded-xl bg-white/5 p-4">
//                   <Users className="mx-auto text-[#D4AF37]" />
//                   <p className="mt-2 text-xs text-[#D1DED7]">NGOs</p>
//                 </div>

//                 <div className="rounded-xl bg-white/5 p-4">
//                   <Truck className="mx-auto text-[#D4AF37]" />
//                   <p className="mt-2 text-xs text-[#D1DED7]">Volunteers</p>
//                 </div>
//               </div>
//             </div>
//           </motion.div>

//         </div>
//       </section>

//       {/* STATS */}
//       <section id="impact" className="border-b border-[#D4AF37]/20 bg-white">
//         <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3">

//           {stats.map((stat) => (
//             <div key={stat.label} className="text-center">
//               <h3 className="font-serif text-4xl font-bold text-[#A78328]">
//                 {stat.value}
//               </h3>
//               <p className="mt-2 text-sm text-gray-600">{stat.label}</p>
//             </div>
//           ))}

//         </div>
//       </section>

//       {/* ABOUT */}
//       <section id="about" className="mx-auto max-w-7xl px-6 py-24">

//         <div className="mx-auto max-w-2xl text-center">
//           <p className="text-xs font-bold tracking-[4px] text-[#A78328]">
//             OUR PURPOSE
//           </p>

//           <h2 className="mt-5 font-serif text-4xl font-bold text-[#064E3B] md:text-5xl">
//             Turning Surplus into Something Meaningful
//           </h2>

//           <p className="mt-6 leading-8 text-gray-600">
//             Food Rescue Intelligence is designed to improve coordination
//             between food donors, NGOs and volunteers through a connected
//             digital platform.
//           </p>
//         </div>

//         <div className="mt-16 grid gap-7 md:grid-cols-3">

//           <div className="rounded-2xl bg-[#DCE8DF] p-8">
//             <Heart className="text-[#A78328]" size={30} />
//             <h3 className="mt-5 text-xl font-bold">Reduce Food Waste</h3>
//             <p className="mt-3 text-sm leading-7 text-gray-600">
//               Give surplus food an opportunity to reach people who need it.
//             </p>
//           </div>

//           <div className="rounded-2xl bg-[#064E3B] p-8 text-white">
//             <Users className="text-[#D4AF37]" size={30} />
//             <h3 className="mt-5 text-xl font-bold">Connect Communities</h3>
//             <p className="mt-3 text-sm leading-7 text-[#D1DED7]">
//               Bring restaurants, NGOs and volunteers together in one system.
//             </p>
//           </div>

//           <div className="rounded-2xl bg-[#F0E8D5] p-8">
//             <ShieldCheck className="text-[#A78328]" size={30} />
//             <h3 className="mt-5 text-xl font-bold">Build Transparency</h3>
//             <p className="mt-3 text-sm leading-7 text-gray-600">
//               Maintain clear records of requests, allocations and deliveries.
//             </p>
//           </div>

//         </div>
//       </section>

//       {/* FEATURES */}
//       <section id="features" className="bg-white py-24">

//         <div className="mx-auto max-w-7xl px-6">

//           <div className="text-center">
//             <p className="text-xs font-bold tracking-[4px] text-[#A78328]">
//               PLATFORM CAPABILITIES
//             </p>

//             <h2 className="mt-5 font-serif text-4xl font-bold text-[#064E3B]">
//               One Platform. Multiple Possibilities.
//             </h2>
//           </div>

//           <div className="mt-16 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">

//             {features.map((feature, index) => {
//               const Icon = feature.icon;

//               return (
//                 <motion.div
//                   key={feature.title}
//                   initial={{ opacity: 0, y: 20 }}
//                   whileInView={{ opacity: 1, y: 0 }}
//                   viewport={{ once: true }}
//                   transition={{ delay: index * 0.12 }}
//                   className="rounded-2xl border border-[#DCE8DF] bg-[#FAF7F0] p-7 transition hover:-translate-y-2 hover:shadow-xl"
//                 >
//                   <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#064E3B] text-[#D4AF37]">
//                     <Icon size={27} />
//                   </div>

//                   <h3 className="mt-6 text-lg font-bold text-[#064E3B]">
//                     {feature.title}
//                   </h3>

//                   <p className="mt-3 text-sm leading-7 text-gray-600">
//                     {feature.description}
//                   </p>
//                 </motion.div>
//               );
//             })}

//           </div>
//         </div>
//       </section>

//       {/* CTA */}
//       <section className="bg-[#022C22] px-6 py-24 text-center text-white">

//         <p className="text-xs font-bold tracking-[4px] text-[#D4AF37]">
//           BE PART OF THE CHANGE
//         </p>

//         <h2 className="mx-auto mt-6 max-w-3xl font-serif text-4xl font-bold md:text-5xl">
//           Together, We Can Give Food a New Purpose.
//         </h2>

//         <p className="mx-auto mt-6 max-w-xl leading-8 text-[#D1DED7]">
//           Join a community that believes surplus food should create
//           opportunities, not waste.
//         </p>

//         <a
//           href="/register"
//           className="mt-10 inline-block rounded-full bg-[#D4AF37] px-9 py-4 font-bold text-[#022C22] transition hover:bg-[#E6C66D]"
//         >
//           Join Food Rescue <ArrowRight className="ml-2 inline" size={18} />
//         </a>

//       </section>

//       {/* FOOTER */}
//       <footer className="bg-[#011E17] px-6 py-10 text-center text-white">

//         <h3 className="font-serif text-2xl font-bold text-[#D4AF37]">
//           Food Rescue Intelligence
//         </h3>

//         <p className="mt-3 text-sm text-[#D1DED7]">
//           Rescuing Surplus Food, Connecting Communities, Reducing Waste.
//         </p>

//         <div className="mt-7 border-t border-white/10 pt-6 text-xs text-gray-400">
//           © 2026 Food Rescue Intelligence. MCA Project.
//         </div>

//       </footer>

//     </main>
//   );
// }



"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Leaf, LayoutDashboard, Utensils, Package, Truck, Clock, LogOut,
  Heart, ArrowUpRight, Menu, X, RefreshCw, Search, CheckCircle2,
  AlertCircle, CalendarClock, MapPin, History, Send, ShieldCheck,
  Boxes, HandHeart
} from "lucide-react";

type Row = any[];
type Donation = {
  id: number; restaurant: string; category: string; food: string;
  description: string; quantity: number; unit: string; preparedAt: any; useBy: any;
};
type FoodRequest = {
  id: number; food: string; quantity: number; unit: string;
  status: string; requestDate: any; requiredBy: any;
};
type Delivery = {
  id: number; requestId: number; food: string; quantity: number; unit: string;
  status: string; volunteer: string; assignedAt: any; completedAt: any;
  restaurant: string; pickupAddress: string;
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function formatDate(value: any) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}
function statusClass(status: string) {
  const s = String(status || "").toUpperCase();
  if (["APPROVED", "FULFILLED", "DELIVERED", "RECEIVED"].includes(s))
    return "bg-emerald-100 text-emerald-800";
  if (["PENDING", "ASSIGNED", "PICKED_UP", "IN_TRANSIT", "PARTIALLY_FULFILLED"].includes(s))
    return "bg-amber-100 text-amber-800";
  if (["REJECTED", "CANCELLED", "EXPIRED"].includes(s))
    return "bg-rose-100 text-rose-700";
  return "bg-stone-100 text-stone-700";
}

export default function NGODashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [profile, setProfile] = useState<any[] | null>(null);
  const [stats, setStats] = useState({ availableDonations: 0, myRequests: 0, activeDeliveries: 0, pendingRequests: 0 });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [requiredBy, setRequiredBy] = useState("");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [historyFor, setHistoryFor] = useState<number | null>(null);
  const [historyRows, setHistoryRows] = useState<Row[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    const savedToken = sessionStorage.getItem("fr_token");
    const savedUser = sessionStorage.getItem("fr_user");
    if (!savedToken || !savedUser) { router.replace("/login"); return; }
    try {
      const parsed = JSON.parse(savedUser);
      const role = String(parsed.role || parsed.user_role || parsed.USER_ROLE || "").toUpperCase();
      if (role !== "NGO") { router.replace("/login"); return; }
      setUser(parsed);
      setToken(savedToken);
    } catch {
      sessionStorage.removeItem("fr_token");
      sessionStorage.removeItem("fr_user");
      router.replace("/login");
    }
  }, [router]);

  const api = useCallback(async (path: string, options: RequestInit = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 || response.status === 403) {
      if (response.status === 401) {
        sessionStorage.removeItem("fr_token");
        sessionStorage.removeItem("fr_user");
        router.replace("/login");
      }
      throw new Error(data.message || "You are not authorized to perform this action.");
    }
    if (!response.ok || data.success === false) throw new Error(data.message || "Request failed.");
    return data;
  }, [token, router]);

  const loadDashboard = useCallback(async (showSpinner = true) => {
    if (!token) return;
    if (showSpinner) setRefreshing(true);
    setError("");
    try {
      const [dashboard, food, myRequests, myDeliveries] = await Promise.all([
        api("/api/ngo/dashboard"),
        api("/api/donations"),
        api("/api/requests/my"),
        api("/api/ngo/deliveries"),
      ]);
      setProfile(dashboard.profile || null);
      setStats(dashboard.stats || { availableDonations: 0, myRequests: 0, activeDeliveries: 0, pendingRequests: 0 });
      setDonations((food.donations || []).map((r: Row) => ({
        id: Number(r[0]), restaurant: r[1], category: r[2], food: r[3],
        description: r[4], quantity: Number(r[5]), unit: r[6], preparedAt: r[7], useBy: r[8],
      })));
      setRequests((myRequests.requests || []).map((r: Row) => ({
        id: Number(r[0]), food: r[1], quantity: Number(r[2]), unit: r[3],
        status: r[4], requestDate: r[5], requiredBy: r[6],
      })));
      setDeliveries((myDeliveries.deliveries || []).map((r: Row) => ({
        id: Number(r[0]), requestId: Number(r[1]), food: r[2], quantity: Number(r[3]),
        unit: r[4], status: r[5], volunteer: r[6], assignedAt: r[7],
        completedAt: r[8], restaurant: r[9], pickupAddress: r[10],
      })));
    } catch (e: any) {
      setError(e.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [api, token]);

  useEffect(() => { if (token) loadDashboard(false); }, [token, loadDashboard]);

  const name = user?.name || user?.fullName || user?.full_name || "NGO Partner";
  const ngoName = profile?.[1] || name;
  const verification = String(profile?.[4] || "PROFILE NOT FOUND").toUpperCase();
  const filteredDonations = useMemo(() => donations.filter(d =>
    `${d.food} ${d.restaurant} ${d.category} ${d.description}`.toLowerCase().includes(search.toLowerCase())
  ), [donations, search]);

  const logout = () => {
    sessionStorage.removeItem("fr_token");
    sessionStorage.removeItem("fr_user");
    router.replace("/login");
  };

  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDonation) return;
    const amount = Number(quantity);
    if (!Number.isInteger(amount) || amount < 1 || amount > selectedDonation.quantity) {
      setError(`Enter a whole quantity between 1 and ${selectedDonation.quantity}.`);
      return;
    }
    if (!requiredBy || new Date(requiredBy) <= new Date()) {
      setError("Please choose a future required-by date and time.");
      return;
    }
    setSubmitting(true); setError(""); setNotice("");
    try {
      const result = await api("/api/requests", {
        method: "POST",
        body: JSON.stringify({ donationId: selectedDonation.id, requestedQuantity: amount, requiredBy: new Date(requiredBy).toISOString(), remarks }),
      });
      setNotice(result.message || "Food request submitted successfully.");
      setSelectedDonation(null); setQuantity("1"); setRequiredBy(""); setRemarks("");
      await loadDashboard(false);
      document.getElementById("requests")?.scrollIntoView({ behavior: "smooth" });
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  const confirmReceipt = async (deliveryId: number) => {
    if (!window.confirm("Confirm that your NGO has received this food delivery?")) return;
    setError(""); setNotice("");
    try {
      const result = await api(`/api/ngo/deliveries/${deliveryId}/confirm`, { method: "PUT" });
      setNotice(result.message || "Food receipt confirmed.");
      await loadDashboard(false);
    } catch (e: any) { setError(e.message); }
  };

  const showHistory = async (deliveryId: number) => {
    if (historyFor === deliveryId) { setHistoryFor(null); return; }
    setHistoryFor(deliveryId); setHistoryLoading(true); setHistoryRows([]);
    try {
      const result = await api(`/api/deliveries/${deliveryId}/history`);
      setHistoryRows(result.history || []);
    } catch (e: any) { setError(e.message); }
    finally { setHistoryLoading(false); }
  };

  const nav = [
    { label: "Overview", href: "#overview", icon: LayoutDashboard },
    { label: "Available Food", href: "#food", icon: Utensils },
    { label: "My Requests", href: "#requests", icon: Package },
    { label: "Deliveries", href: "#deliveries", icon: Truck },
  ];

  if (loading || !user) return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F4EB] text-[#064E3B]">
      <div className="text-center"><Leaf className="mx-auto mb-3 animate-pulse" size={34} /><p className="font-semibold">Loading your NGO workspace…</p></div>
    </div>
  );

  const statCards = [
    { label: "Available Donations", value: stats.availableDonations, icon: Utensils, hint: "Food currently available" },
    { label: "My Requests", value: stats.myRequests, icon: Package, hint: "Requests submitted" },
    { label: "Active Deliveries", value: stats.activeDeliveries, icon: Truck, hint: "Not yet received" },
    { label: "Pending Requests", value: stats.pendingRequests, icon: Clock, hint: "Awaiting admin action" },
  ];

  return (
    <main className="min-h-screen bg-[#F6F4EB] text-[#153D30]">
      {mobileMenu && <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setMobileMenu(false)}>
        <aside className="flex h-full w-72 flex-col bg-[#032B21] p-6 text-white" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between"><span className="font-bold tracking-widest">FOOD RESCUE</span><button onClick={() => setMobileMenu(false)} aria-label="Close menu"><X /></button></div>
          <nav className="mt-10 space-y-2">{nav.map(item => { const Icon = item.icon; return <a key={item.label} href={item.href} onClick={() => setMobileMenu(false)} className="flex items-center gap-3 rounded-xl px-4 py-3 text-white/80 hover:bg-white/10"><Icon size={19} />{item.label}</a>; })}</nav>
          <button onClick={logout} className="mt-auto flex items-center gap-3 rounded-xl px-4 py-3 text-rose-200 hover:bg-white/10"><LogOut size={18} />Logout</button>
        </aside>
      </div>}

      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col bg-gradient-to-b from-[#01251C] to-[#07523D] p-6 text-white lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 pb-8">
          <div className="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3"><Leaf size={27} className="text-[#E7C968]" /></div>
          <div><h2 className="font-bold tracking-wider">FOOD RESCUE</h2><p className="text-[10px] tracking-[4px] text-[#E7C968]">INTELLIGENCE</p></div>
        </div>
        <p className="mb-4 mt-9 text-xs font-bold tracking-[3px] text-[#D4AF37]">WORKSPACE</p>
        <nav className="space-y-2">{nav.map((item, i) => { const Icon = item.icon; return <a key={item.label} href={item.href} className={`flex items-center gap-3 rounded-xl px-4 py-3 transition ${i === 0 ? "border border-[#D4AF37]/20 bg-[#D4AF37]/15 text-[#E7C968]" : "text-white/70 hover:bg-white/10 hover:text-white"}`}><Icon size={19} />{item.label}</a>; })}</nav>
        <div className="mt-auto rounded-2xl border border-[#D4AF37]/30 bg-white/[0.06] p-5"><Heart size={25} className="mb-3 text-[#E7C968]" /><h3 className="font-semibold">Every Meal Matters</h3><p className="mt-2 text-xs leading-6 text-white/60">Together, we connect surplus food with communities that need it.</p></div>
        <button onClick={logout} className="mt-5 flex items-center gap-3 rounded-xl px-4 py-3 text-white/70 transition hover:bg-red-500/20 hover:text-white"><LogOut size={19} />Logout</button>
      </aside>

      <section className="lg:ml-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E6E0D1] bg-[#FFFEFA]/95 px-5 py-4 backdrop-blur md:px-9">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenu(true)} className="rounded-lg p-2 hover:bg-[#F1EBDD] lg:hidden" aria-label="Open menu"><Menu /></button>
            <div><p className="text-[10px] font-bold tracking-[3px] text-[#A78328]">NGO WORKSPACE</p><h1 className="mt-1 text-xl font-bold text-[#064E3B] md:text-2xl">Dashboard Overview</h1></div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => loadDashboard()} disabled={refreshing} className="rounded-full border border-[#E5E0D5] p-3 text-[#064E3B] hover:bg-[#F5F0E4] disabled:opacity-50" title="Refresh dashboard"><RefreshCw size={18} className={refreshing ? "animate-spin" : ""} /></button>
            <div className="hidden text-right sm:block"><p className="text-sm font-bold">{name}</p><p className="text-xs text-gray-500">NGO Partner</p></div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#064E3B] font-bold text-[#E7C968]">{String(name).charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <div id="overview" className="p-5 md:p-9">
          {error && <div className="mb-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><AlertCircle size={19} className="mt-0.5 shrink-0" /><span>{error}</span><button className="ml-auto" onClick={() => setError("")} aria-label="Dismiss error"><X size={17} /></button></div>}
          {notice && <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><CheckCircle2 size={19} className="shrink-0" /><span>{notice}</span><button className="ml-auto" onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17} /></button></div>}

          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#01251C] via-[#064E3B] to-[#087052] p-8 text-white shadow-xl md:p-11">
            <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border border-[#D4AF37]/20" /><div className="absolute -right-10 -top-14 h-60 w-60 rounded-full border border-[#D4AF37]/20" />
            <div className="relative max-w-2xl">
              <span className="inline-block rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-2 text-xs font-bold tracking-widest text-[#E7C968]">✦ WELCOME TO FOOD RESCUE</span>
              <h2 className="mt-7 font-serif text-3xl leading-tight md:text-5xl">Welcome back,<br /><span className="italic text-[#E7C968]">{ngoName}</span></h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-white/75">Discover surplus food, connect with restaurants and help deliver meaningful change to communities.</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a href="#food" className="inline-flex items-center gap-3 rounded-xl bg-[#D4AF37] px-6 py-3 font-bold text-[#153D30] transition hover:bg-[#E7C968]">Explore Food Donations<ArrowUpRight size={18} /></a>
                <span className={`inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-xs font-bold ${verification === "VERIFIED" ? "text-emerald-200" : "text-amber-200"}`}><ShieldCheck size={16} />{verification.replaceAll("_", " ")}</span>
              </div>
            </div>
          </section>

          {!profile && <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><strong>NGO profile not found.</strong> Your login exists, but there is no matching row in the NGOS table for this user. Ask the project admin to create/verify the NGO profile before requesting food.</div>}
          {profile && verification !== "VERIFIED" && <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Your NGO verification status is <strong>{verification}</strong>. You can explore donations, but submitting food requests requires a VERIFIED NGO profile.</div>}

          <section className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold text-[#064E3B]">Your Activity</h2><p className="mt-2 text-sm text-gray-500">Live figures retrieved from your Oracle database.</p></div><span className="text-xs text-gray-400">Auto-refresh after actions</span></div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map(item => { const Icon = item.icon; return <div key={item.label} className="rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><div className="flex items-center justify-between"><p className="text-sm text-gray-500">{item.label}</p><div className="rounded-xl bg-[#064E3B]/10 p-3 text-[#064E3B]"><Icon size={22} /></div></div><h3 className="mt-5 text-3xl font-bold text-[#064E3B]">{item.value}</h3><p className="mt-2 text-xs text-gray-400">{item.hint}</p></div>; })}
            </div>
          </section>

          <section id="food" className="mt-10 rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-6 shadow-sm md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-bold text-[#064E3B]">Available Food Donations</h2><p className="mt-2 text-sm text-gray-500">Browse active donations shared by restaurants.</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{filteredDonations.length} available</span></div>
            <div className="relative mt-6"><Search className="absolute left-3 top-3 text-gray-400" size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search food, restaurant or category…" className="w-full rounded-xl border border-[#E6E0D1] bg-[#FAF9F4] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#A78328]" /></div>
            {filteredDonations.length === 0 ? <div className="mt-6 rounded-xl border border-dashed border-[#D4AF37]/50 bg-[#F9F7EF] p-10 text-center"><Utensils size={35} className="mx-auto text-[#A78328]" /><h3 className="mt-3 font-semibold text-[#064E3B]">{search ? "No matching donations" : "No food donations available right now"}</h3><p className="mt-2 text-sm text-gray-500">New restaurant donations will appear here automatically.</p></div> :
              <div className="mt-6 grid gap-4 xl:grid-cols-2">{filteredDonations.map(d => <article key={d.id} className="rounded-2xl border border-[#E8E1D2] bg-white p-5">
                <div className="flex items-start justify-between gap-3"><div><span className="rounded-full bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold text-[#8A6B21]">{d.category}</span><h3 className="mt-3 text-lg font-bold text-[#064E3B]">{d.food}</h3><p className="mt-1 text-sm text-gray-500">{d.restaurant}</p></div><div className="rounded-xl bg-[#064E3B]/10 p-3 text-[#064E3B]"><Utensils size={21} /></div></div>
                {d.description && <p className="mt-3 text-sm text-gray-600">{d.description}</p>}
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-gray-500"><p className="rounded-lg bg-[#F8F6EF] p-3"><Boxes size={15} className="mb-1 text-[#A78328]" />Available quantity<strong className="mt-1 block text-base text-[#064E3B]">{d.quantity} {d.unit}</strong></p><p className="rounded-lg bg-[#F8F6EF] p-3"><CalendarClock size={15} className="mb-1 text-[#A78328]" />Use before<strong className="mt-1 block text-sm text-[#064E3B]">{formatDate(d.useBy)}</strong></p></div>
                <button onClick={() => { setSelectedDonation(d); setQuantity("1"); setRequiredBy(""); setRemarks(""); setError(""); }} disabled={verification !== "VERIFIED"} className="mt-4 w-full rounded-xl bg-[#064E3B] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#087052] disabled:cursor-not-allowed disabled:opacity-40">Request This Food <ArrowUpRight className="ml-1 inline" size={16} /></button>
              </article>)}</div>}
          </section>

          {selectedDonation && <section className="mt-6 rounded-2xl border border-[#D4AF37]/50 bg-[#FFFEFA] p-6 shadow-lg md:p-7">
            <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold tracking-widest text-[#A78328]">NEW FOOD REQUEST</p><h2 className="mt-1 text-xl font-bold text-[#064E3B]">{selectedDonation.food}</h2><p className="mt-1 text-sm text-gray-500">Available: {selectedDonation.quantity} {selectedDonation.unit}</p></div><button onClick={() => setSelectedDonation(null)} className="rounded-lg p-2 hover:bg-stone-100" aria-label="Close request form"><X /></button></div>
            <form onSubmit={submitRequest} className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-[#315447]">Quantity requested ({selectedDonation.unit})<input type="number" min="1" max={selectedDonation.quantity} step="1" required value={quantity} onChange={e => setQuantity(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6E0D1] bg-white px-4 py-3 font-normal outline-none focus:border-[#A78328]" /></label>
              <label className="text-sm font-semibold text-[#315447]">Required by<input type="datetime-local" required min={new Date(Date.now() + 60000).toISOString().slice(0,16)} value={requiredBy} onChange={e => setRequiredBy(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6E0D1] bg-white px-4 py-3 font-normal outline-none focus:border-[#A78328]" /></label>
              <label className="text-sm font-semibold text-[#315447] md:col-span-2">Remarks (optional)<textarea rows={2} maxLength={250} value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Add any useful information for the restaurant/admin" className="mt-2 w-full rounded-xl border border-[#E6E0D1] bg-white px-4 py-3 font-normal outline-none focus:border-[#A78328]" /></label>
              <div className="flex flex-wrap gap-3 md:col-span-2"><button disabled={submitting} className="rounded-xl bg-[#D4AF37] px-6 py-3 font-bold text-[#153D30] hover:bg-[#E7C968] disabled:opacity-50">{submitting ? "Submitting…" : <><Send className="mr-2 inline" size={16} />Submit Request</>}</button><button type="button" onClick={() => setSelectedDonation(null)} className="rounded-xl border border-stone-300 px-6 py-3 font-semibold text-gray-600 hover:bg-stone-50">Cancel</button></div>
            </form>
          </section>}

          <section id="requests" className="mt-7 rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-6 shadow-sm md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-[#064E3B]">My Food Requests</h2><p className="mt-2 text-sm text-gray-500">Track request approvals and fulfilment.</p></div><Package className="text-[#A78328]" /></div>
            {requests.length === 0 ? <div className="mt-6 rounded-xl bg-[#F9F7EF] p-9 text-center text-sm text-gray-500">You have not submitted any food requests yet.</div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-[#F7F4EA] text-xs uppercase tracking-wider text-gray-500"><tr><th className="rounded-l-lg p-3">Food</th><th className="p-3">Quantity</th><th className="p-3">Requested on</th><th className="p-3">Required by</th><th className="rounded-r-lg p-3">Status</th></tr></thead><tbody>{requests.map(r => <tr key={r.id} className="border-b border-[#EEE9DD] last:border-0"><td className="p-3 font-semibold text-[#064E3B]">{r.food}<span className="block text-xs font-normal text-gray-400">Request #{r.id}</span></td><td className="p-3">{r.quantity} {r.unit}</td><td className="p-3 text-gray-500">{formatDate(r.requestDate)}</td><td className="p-3 text-gray-500">{formatDate(r.requiredBy)}</td><td className="p-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(r.status)}`}>{r.status.replaceAll("_", " ")}</span></td></tr>)}</tbody></table></div>}
          </section>

          <section id="deliveries" className="mt-7 rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-6 shadow-sm md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-[#064E3B]">Delivery Tracking</h2><p className="mt-2 text-sm text-gray-500">Track volunteer assignments and confirm received food.</p></div><Truck className="text-[#A78328]" /></div>
            {deliveries.length === 0 ? <div className="mt-6 rounded-xl bg-[#F9F7EF] p-9 text-center text-sm text-gray-500">No deliveries have been assigned to your NGO yet.</div> : <div className="mt-5 space-y-4">{deliveries.map(d => <article key={d.id} className="rounded-xl border border-[#E8E1D2] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-gray-400">DELIVERY #{d.id} · REQUEST #{d.requestId}</p><h3 className="mt-1 text-lg font-bold text-[#064E3B]">{d.food}</h3><p className="mt-1 text-sm text-gray-500">{d.quantity} {d.unit} · From {d.restaurant}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(d.status)}`}>{d.status.replaceAll("_", " ")}</span></div>
              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><p className="flex items-start gap-2 text-gray-600"><HandHeart size={17} className="mt-0.5 text-[#A78328]" />Volunteer: <strong>{d.volunteer || "Not available"}</strong></p><p className="flex items-start gap-2 text-gray-600"><MapPin size={17} className="mt-0.5 text-[#A78328]" />Pickup: {d.pickupAddress || "Address not available"}</p><p className="text-xs text-gray-400">Assigned: {formatDate(d.assignedAt)}</p>{d.completedAt && <p className="text-xs text-gray-400">Completed: {formatDate(d.completedAt)}</p>}</div>
              <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => showHistory(d.id)} className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/50 px-4 py-2 text-xs font-semibold text-[#8A6B21] hover:bg-[#D4AF37]/10"><History size={15} />{historyFor === d.id ? "Hide history" : "View history"}</button>{d.status === "DELIVERED" && <button onClick={() => confirmReceipt(d.id)} className="inline-flex items-center gap-2 rounded-lg bg-[#064E3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#087052]"><CheckCircle2 size={15} />Confirm receipt</button>}{d.status === "RECEIVED" && <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800"><CheckCircle2 size={15} />Receipt confirmed</span>}</div>
              {historyFor === d.id && <div className="mt-4 rounded-xl bg-[#F8F6EF] p-4"><h4 className="mb-3 text-sm font-bold text-[#064E3B]">Delivery timeline</h4>{historyLoading ? <p className="text-xs text-gray-500">Loading history…</p> : historyRows.length === 0 ? <p className="text-xs text-gray-500">No timeline updates recorded yet.</p> : <ol className="space-y-3">{historyRows.map((h: Row, index) => <li key={h[0] ?? index} className="flex gap-3 text-xs"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#A78328]" /><div><p className="font-bold text-[#064E3B]">{String(h[1]).replaceAll("_", " ")}</p><p className="mt-0.5 text-gray-600">{h[2] || "Status updated"} · {h[4] || "System"}</p><p className="mt-0.5 text-gray-400">{formatDate(h[3])}</p></div></li>)}</ol>}</div>}
            </article>)}</div>}
          </section>

          <footer className="mt-10 border-t border-[#E5E0D5] py-7 text-center text-xs text-gray-500">© 2026 Food Rescue Intelligence · Rescuing Surplus Food, Connecting Communities.</footer>
        </div>
      </section>
    </main>
  );
}
