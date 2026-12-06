"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity, Building2, CheckCircle2, Clock3, Leaf, LogOut,
  RefreshCw, ShieldCheck, Users, Utensils, XCircle, PackageCheck ,  MapPin, Menu,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

type Row = unknown[];
type Volunteer = [number, string, string, string];
type Notice = { kind: "success" | "error"; text: string } | null;

async function api(path: string, token: string, options: RequestInit = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [user, setUser] = useState<{ name?: string; role?: string } | null>(null);
  const [organizations, setOrganizations] = useState<Row[]>([]);
  const [requests, setRequests] = useState<Row[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
const [selectedVolunteer, setSelectedVolunteer] = useState("");
  const [users, setUsers] = useState<Row[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const savedToken = sessionStorage.getItem("fr_token");
    const savedUser = sessionStorage.getItem("fr_user");
    if (!savedToken || !savedUser) {
      router.replace("/login");
      return;
    }
    try {
      const parsed = JSON.parse(savedUser);
      if (String(parsed.role).toUpperCase() !== "ADMIN") {
        router.replace("/login");
        return;
      }
      setToken(savedToken);
      setUser(parsed);
    } catch {
      router.replace("/login");
    }
  }, [router]);

  const load = useCallback(async (activeToken: string) => {
    setLoading(true);
    setNotice(null);
    try {
      const [
  orgData,
  requestData,
  userData,
  overviewData,
  volunteerData,
] = await Promise.all([
  api("/api/admin/organizations", activeToken),
  api("/api/requests", activeToken),
  api("/api/users", activeToken),
  api("/api/admin/overview", activeToken),
  api("/api/admin/available-volunteers", activeToken),
]);
      setOrganizations(orgData.organizations || []);
      setRequests(requestData.requests || []);
      setVolunteers(volunteerData.volunteers || []);
      setUsers(userData.users || []);
      setStats(overviewData.stats || {});
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Unable to load admin data." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) void load(token);
  }, [token, load]);

  async function updateOrganization(type: string, id: number, status: "VERIFIED" | "REJECTED") {
    const key = `${type}-${id}`;
    setBusy(key);
    setNotice(null);
    try {
      const result = await api(`/api/admin/organizations/${type}/${id}/status`, token, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setNotice({ kind: "success", text: result.message || `Organization ${status.toLowerCase()}.` });
      await load(token);
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Update failed." });
    } finally {
      setBusy("");
    }
  }

  async function updateRequest(id: number, action: "approve" | "reject") {
    setBusy(`request-${id}`);
    setNotice(null);
    try {
      await api(`/api/requests/${id}/${action}`, token, { method: "PUT" });
      setNotice({ kind: "success", text: `Request #${id} ${action}d successfully.` });
      await load(token);
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Request update failed." });
    } finally {
      setBusy("");
    }
  }

  async function createDistribution(
  requestId: number,
  allocatedQuantity: number
) {
  if (!selectedVolunteer) {
    setNotice({
      kind: "error",
      text: "Please select an available volunteer.",
    });
    return;
  }

  setBusy(`distribution-${requestId}`);
  setNotice(null);

  try {
    const result = await api("/api/distributions", token, {
      method: "POST",
      body: JSON.stringify({
        requestId,
        volunteerId: Number(selectedVolunteer),
        allocatedQuantity,
      }),
    });

    setNotice({
      kind: "success",
      text: `${result.message}. Distribution ID: ${result.distributionId}`,
    });

    setSelectedVolunteer("");
    await load(token);
  } catch (error) {
    setNotice({
      kind: "error",
      text:
        error instanceof Error
          ? error.message
          : "Volunteer assignment failed.",
    });
  } finally {
    setBusy("");
  }
}

  function logout() {
    sessionStorage.removeItem("fr_token");
    sessionStorage.removeItem("fr_user");
    router.replace("/login");
  }

  const pendingOrganizations = organizations.filter((r) => String(r[8]).toUpperCase() === "PENDING");
  const pendingRequests = requests.filter((r) => String(r[5]).toUpperCase() === "PENDING");

  return (
    <main className="min-h-screen bg-[#F5F0E4] text-[#123D32]">
      {/* MOBILE MENU OVERLAY */}
{mobileMenuOpen && (
  <div className="fixed inset-0 z-50 md:hidden">

    {/* Background */}
    <div
      className="absolute inset-0 bg-black/50"
      onClick={() => setMobileMenuOpen(false)}
    />

    {/* Drawer */}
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
          className="rounded-lg p-2 hover:bg-white/10"
          aria-label="Close menu"
        >
          <X size={23} />
        </button>

      </div>

      <p className="mt-8 text-xs font-bold tracking-[3px] text-[#D4AF37]">
        ADMIN WORKSPACE
      </p>

      <nav className="mt-5 space-y-3 text-sm">

        <a
          href="/dashboard/admin"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl bg-white/10 p-3"
        >
          <Activity size={18} />
          Overview
        </a>

        <a
          href="/dashboard/admin"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
        >
          <ShieldCheck size={18} />
          Verification
        </a>

        <a
          href="/dashboard/admin"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
        >
          <PackageCheck size={18} />
          Food Requests
        </a>

        <a
          href="/dashboard/admin"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
        >
          <Users size={18} />
          Users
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
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-gradient-to-b from-[#01271E] to-[#075640] p-6 text-white md:flex">
        <div className="flex items-center gap-3 border-b border-white/15 pb-7">
          <div className="rounded-xl border border-[#D4AF37]/50 bg-white/5 p-3 text-[#E5C76B]"><Leaf /></div>
          <div><p className="font-bold tracking-wider">FOOD RESCUE</p><p className="text-[10px] tracking-[4px] text-[#E5C76B]">INTELLIGENCE</p></div>
        </div>
        <p className="mt-8 text-xs font-bold tracking-[3px] text-[#D4AF37]">ADMIN WORKSPACE</p>
        <div className="mt-5 space-y-4 text-sm text-emerald-50">

  <p className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
    <Activity size={18}/> Overview
  </p>

  <p className="flex items-center gap-3 p-3">
    <ShieldCheck size={18}/> Verification
  </p>

  <p className="flex items-center gap-3 p-3">
    <PackageCheck size={18}/> Food Requests
  </p>

  <p className="flex items-center gap-3 p-3">
    <Users size={18}/> Users
  </p>

  <a
    href="/map"
    className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-white/10"
  >
    <MapPin size={18}/> Organization Map
  </a>

</div>
        <div className="mt-auto rounded-2xl border border-[#D4AF37]/30 bg-white/5 p-4">
          <p className="font-semibold text-[#E5C76B]">Manage responsibly</p>
          <p className="mt-2 text-xs leading-6 text-emerald-100/75">Verify partners and coordinate food rescue operations.</p>
        </div>
      </aside>

      <section className="md:pl-64">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#E7E0D2] bg-[#FFFEFA]/95 px-5 py-4 backdrop-blur md:px-9">
        <button
  onClick={() => setMobileMenuOpen(true)}
  className="mr-3 rounded-lg border border-[#D8D1C2] bg-white p-2 md:hidden"
  aria-label="Open menu"
>
  <Menu size={22} />
</button>
          <div><p className="text-[10px] font-bold tracking-[4px] text-[#A88A35]">ADMIN WORKSPACE</p><h1 className="text-xl font-bold md:text-2xl">Dashboard Overview</h1></div>
          <div className="flex items-center gap-3">
            <button onClick={() => token && load(token)} className="flex items-center gap-2 rounded-xl border border-[#D8D1C2] bg-white px-3 py-2 text-sm hover:bg-[#F8F4EA]"><RefreshCw size={15}/> Refresh</button>
            <div className="hidden text-right sm:block"><p className="text-sm font-semibold">{user?.name || "Admin"}</p><p className="text-xs text-gray-500">Administrator</p></div>
            <button onClick={logout} title="Logout" className="rounded-full bg-[#064E3B] p-3 text-[#E5C76B]"><LogOut size={17}/></button>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-9">
          <section className="rounded-[26px] bg-gradient-to-r from-[#01271E] via-[#075640] to-[#087653] p-7 text-white shadow-lg md:p-10">
            <p className="inline-flex rounded-full border border-[#D4AF37]/50 bg-white/5 px-4 py-2 text-[10px] font-bold tracking-[2px] text-[#E5C76B]">✦ ADMIN CONTROL CENTER</p>
            <h2 className="mt-6 font-serif text-3xl md:text-4xl">Welcome back, {user?.name || "Administrator"}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-emerald-50/85">Review partner registrations, manage food requests and oversee the rescue network.</p>
          </section>

          {notice && <div role="alert" className={`rounded-xl border p-4 text-sm ${notice.kind === "success" ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-700"}`}>{notice.text}</div>}

          <section>
            <div className="mb-4"><h2 className="text-lg font-bold">Platform Activity</h2><p className="text-sm text-gray-500">Live totals from the database.</p></div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Total Users", stats.totalUsers ?? users.length, Users],
                ["NGO Partners", stats.ngos ?? organizations.filter(r => r[0] === "NGO").length, ShieldCheck],
                ["Restaurants", stats.restaurants ?? organizations.filter(r => r[0] === "RESTAURANT").length, Utensils],
                ["Food Requests", stats.requests ?? requests.length, PackageCheck],
              ].map(([label, value, Icon]) => {
                const I = Icon as typeof Users;
                return <div key={String(label)} className="rounded-2xl border border-[#E5DFD2] bg-[#FFFEFA] p-5 shadow-sm"><div className="flex items-center justify-between text-sm text-gray-500"><span>{String(label)}</span><span className="rounded-xl bg-[#E8EEE8] p-2 text-[#075640]"><I size={19}/></span></div><p className="mt-4 text-3xl font-bold">{loading ? "…" : String(value)}</p></div>;
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E5DFD2] bg-[#FFFEFA] p-5 shadow-sm md:p-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-lg font-bold">Partner Verification</h2><p className="text-sm text-gray-500">Approve or reject NGO and restaurant profiles.</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{pendingOrganizations.length} pending</span></div>
            {loading ? <p className="py-8 text-center text-sm text-gray-500">Loading partners…</p> : organizations.length === 0 ? <p className="rounded-xl bg-[#F8F6EF] p-8 text-center text-sm text-gray-500">No partner profiles found.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#F7F4EB] text-xs uppercase tracking-wide text-gray-500"><tr><th className="p-3">Type / Organization</th><th className="p-3">Account Holder</th><th className="p-3">Location</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead><tbody>{organizations.map((r, i) => { const type=String(r[0]); const id=Number(r[1]); const status=String(r[8]); return <tr key={`${type}-${id}`} className="border-b border-[#EEE9DE]"><td className="p-3"><p className="font-semibold">{String(r[3])}</p><p className="text-xs text-gray-500">{type}</p></td><td className="p-3">{String(r[4])}<p className="text-xs text-gray-500">{String(r[5])}</p></td><td className="p-3">{String(r[6])}, {String(r[7])}</td><td className="p-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${status==="VERIFIED"?"bg-green-100 text-green-800":status==="REJECTED"?"bg-red-100 text-red-700":"bg-amber-100 text-amber-800"}`}>{status}</span></td><td className="p-3"><div className="flex gap-2">{status!=="VERIFIED" && <button disabled={busy===`${type}-${id}`} onClick={() => updateOrganization(type,id,"VERIFIED")} className="rounded-lg bg-[#075640] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy===`${type}-${id}`?"Saving…":"Approve"}</button>}{status!=="REJECTED" && <button disabled={busy===`${type}-${id}`} onClick={() => updateOrganization(type,id,"REJECTED")} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Reject</button>}</div></td></tr>;})}</tbody></table></div>}
          </section>

          <section className="rounded-2xl border border-[#E5DFD2] bg-[#FFFEFA] p-5 shadow-sm md:p-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-lg font-bold">Food Request Management</h2><p className="text-sm text-gray-500">Review requests submitted by verified NGOs.</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{pendingRequests.length} pending</span></div>
            {loading ? <p className="py-8 text-center text-sm text-gray-500">Loading requests…</p> : requests.length===0 ? <p className="rounded-xl bg-[#F8F6EF] p-8 text-center text-sm text-gray-500">No food requests yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-[#F7F4EB] text-xs uppercase tracking-wide text-gray-500"><tr><th className="p-3">Request</th><th className="p-3">NGO</th><th className="p-3">Food</th><th className="p-3">Quantity</th><th className="p-3">Status</th><th className="p-3">Action</th></tr></thead><tbody>{requests.map((r) => {const id=Number(r[0]);const status=String(r[5]);return <tr key={id} className="border-b border-[#EEE9DE]"><td className="p-3">#{id}</td><td className="p-3">{String(r[1])}</td><td className="p-3">{String(r[2])}</td><td className="p-3">{String(r[3])} {String(r[4])}</td><td className="p-3">{status}</td><td className="p-3">
  <div className="flex min-w-[220px] flex-col gap-2">

    {status === "PENDING" && (
      <div className="flex gap-2">
        <button
          disabled={busy === `request-${id}`}
          onClick={() => updateRequest(id, "approve")}
          className="rounded-lg bg-[#075640] px-3 py-2 text-xs font-semibold text-white"
        >
          Approve
        </button>

        <button
          disabled={busy === `request-${id}`}
          onClick={() => updateRequest(id, "reject")}
          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"
        >
          Reject
        </button>
      </div>
    )}

    {status === "APPROVED" && (
      <>
        <select
          value={selectedVolunteer}
          onChange={(e) => setSelectedVolunteer(e.target.value)}
          className="w-full rounded-lg border border-[#D8D1C2] bg-white p-2 text-xs"
        >
          <option value="">Select Volunteer</option>

          {volunteers.map((volunteer) => (
            <option key={volunteer[0]} value={volunteer[0]}>
              {volunteer[1]} (ID: {volunteer[0]})
            </option>
          ))}
        </select>

        <button
          disabled={
            busy === `distribution-${id}` ||
            !selectedVolunteer ||
            volunteers.length === 0
          }
          onClick={() => createDistribution(id, Number(r[3]))}
          className="rounded-lg bg-[#075640] px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy === `distribution-${id}` ? "Assigning..." : "Assign Volunteer"}
        </button>
      </>
    )}

    {status !== "PENDING" && status !== "APPROVED" && (
      <span className="text-xs text-gray-500">
        {status}
      </span>
    )}

  </div>
</td></tr>;})}</tbody></table></div>}
          </section>

          <section className="rounded-2xl border border-[#E5DFD2] bg-[#FFFEFA] p-5 shadow-sm md:p-6">
            <div className="mb-4 flex items-center gap-2"><Users className="text-[#A88A35]"/><div><h2 className="text-lg font-bold">Registered Users</h2><p className="text-sm text-gray-500">Account list from USERS table.</p></div></div>
            {loading ? <p className="py-6 text-center text-sm text-gray-500">Loading users…</p> : <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="bg-[#F7F4EB] text-xs uppercase text-gray-500"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Account Status</th></tr></thead><tbody>{users.map((u,i)=><tr key={String(u[0])} className="border-b border-[#EEE9DE]"><td className="p-3 font-medium">{String(u[1])}</td><td className="p-3">{String(u[2])}</td><td className="p-3">{String(u[3])}</td><td className="p-3">{String(u[4])}</td></tr>)}</tbody></table></div>}
          </section>
          <footer className="border-t border-[#E5DFD2] py-5 text-center text-xs text-gray-500">© 2026 Food Rescue Intelligence · Admin Workspace</footer>
        </div>
      </section>
    </main>
  );
}
