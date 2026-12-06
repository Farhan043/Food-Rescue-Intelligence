
"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

const FoodMap = dynamic(() => import("@/components/FoodMap"), {
  ssr: false,
});
import {
  Leaf,
  Eye,
  EyeOff,
  ArrowLeft,
  Users,
  Sparkles,
  Crown,
  CheckCircle2,
  Loader2,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [showMapPicker, setShowMapPicker] = useState(false);
const [mapSelected, setMapSelected] = useState(false);

  function captureLocation() {
    setLocationMessage("");

    if (!navigator.geolocation) {
      setLocationMessage("Location is not supported by this browser.");
      return;
    }

    setLocationMessage("Getting your location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setLocationMessage("Location captured successfully.");
      },
      (geoError) => {
  console.error("Geolocation Error:", {
    code: geoError.code,
    message: geoError.message,
  });

  let errorMessage = "";

  switch (geoError.code) {
    case 1:
      errorMessage = "Permission denied. Please check browser location settings.";
      break;
    case 2:
      errorMessage = "Location unavailable. Check your device location or network.";
      break;
    case 3:
      errorMessage = "Location request timed out. Please try again.";
      break;
    default:
      errorMessage = "Unknown location error: " + geoError.message;
  }

  setLocationMessage(errorMessage);
},
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 300000 }
    );
  }

  function handleMapLocationSelect(lat: number, lng: number) {
  setLatitude(lat);
  setLongitude(lng);
  setMapSelected(true);
  setLocationMessage("Map location selected. Click Confirm to save it.");
}

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();

  const form = e.currentTarget;

    setMessage("");
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      password: String(formData.get("password") || ""),
      role: String(formData.get("role") || ""),
      organizationName: String(formData.get("organizationName") || "").trim(),
      address: String(formData.get("address") || "").trim(),
      city: String(formData.get("city") || "").trim(),
      latitude,
      longitude,
    };

    try {
      const response = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage(
        data.message ||
          "Account created successfully! Your account is awaiting admin approval."
      );

     form.reset();
     setSelectedRole("");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F0E4] px-4 py-10">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#D4AF37]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#064E3B]/10 blur-3xl" />

      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-[#B89A4A]/40 bg-[#FFFEFA] shadow-[0_30px_100px_-30px_rgba(2,44,34,0.35)] lg:grid-cols-2">

        {/* LEFT ROYAL PANEL */}
        <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#011F18] via-[#023C2D] to-[#075641] p-8 text-white md:p-12 lg:p-14">

          {/* Decorative circles */}
          <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full border border-[#D4AF37]/20" />
          <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full border border-[#D4AF37]/15" />
          <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full border border-[#D4AF37]/20" />

          <Link href="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 shadow-lg">
              <Leaf size={30} className="text-[#E5C76B]" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-wider">
                FOOD RESCUE
              </h2>

              <p className="text-[10px] font-semibold tracking-[5px] text-[#E5C76B]">
                INTELLIGENCE
              </p>
            </div>
          </Link>

          <div className="relative z-10 my-16">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-5 py-2.5 text-xs font-bold tracking-[2px] text-[#E5C76B]">
              <Crown size={16} />
              JOIN OUR COMMUNITY
            </div>

            <h1 className="font-serif text-5xl leading-tight md:text-6xl">
              Be Part of a

              <span className="mt-2 block italic text-[#E5C76B]">
                Meaningful Change.
              </span>
            </h1>

            <p className="mt-7 max-w-md text-base leading-8 text-[#D5E4DC]">
              Connect with restaurants, NGOs and volunteers.
              Together, we can transform surplus food into
              meaningful opportunities.
            </p>

            {/* Community Card */}
            <div className="mt-12 rounded-2xl border border-[#D4AF37]/30 bg-white/[0.06] p-6 shadow-xl backdrop-blur-sm">

              <Users size={34} className="text-[#E5C76B]" />

              <h3 className="mt-5 text-xl font-semibold">
                One Connected Community
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#D5E4DC]">
                Every restaurant, NGO and volunteer plays
                an important role in building a better
                food distribution system.
              </p>

              <div className="mt-6 flex gap-2">
                <span className="h-1 w-12 rounded-full bg-[#E5C76B]" />
                <span className="h-1 w-5 rounded-full bg-white/30" />
                <span className="h-1 w-5 rounded-full bg-white/30" />
              </div>

            </div>

          </div>

          <p className="relative z-10 text-xs tracking-wider text-[#B9CBBF]">
            RESCUING FOOD · RECONNECTING COMMUNITIES
          </p>

        </section>

        {/* RIGHT REGISTER FORM */}
        <section className="flex items-center justify-center bg-[#FFFEFA] px-6 py-12 md:px-12 lg:px-16">

          <div className="w-full max-w-md">

            <Link
              href="/"
              className="mb-9 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-[#A78328]"
            >
              <ArrowLeft size={17} />
              Back to Home
            </Link>

            <div className="mb-8">

              <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[4px] text-[#A78328]">
                <Sparkles size={15} />
                BECOME A PARTNER
              </div>

              <h2 className="font-serif text-4xl font-bold text-[#064E3B] md:text-5xl">
                Create Account
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                Begin your journey with the Food Rescue community.
              </p>

            </div>

            {/* Success Message */}
            {message && (
              <div className="mb-6 flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <CheckCircle2 className="shrink-0" size={20} />
                <p>{message}</p>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-5">

              {/* FULL NAME */}
              <div>
                <label htmlFor="fullName" className="mb-2 block text-sm font-semibold text-[#18352B]">
                  Full Name
                </label>

                <input
                  id="fullName"
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  required
                  className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-3.5 text-base text-[#18352B] placeholder:text-gray-400 outline-none transition focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                />
              </div>

              {/* EMAIL */}
              <div>
                <label htmlFor="registerEmail" className="mb-2 block text-sm font-semibold text-[#18352B]">
                  Email Address
                </label>

                <input
                  id="registerEmail"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  required
                  className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-3.5 text-base text-[#18352B] placeholder:text-gray-400 outline-none transition focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                />
              </div>

              {/* MOBILE NUMBER */}
              <div>
                <label htmlFor="registerPhone" className="mb-2 block text-sm font-semibold text-[#18352B]">
                  Mobile Number
                </label>

                <input
                  id="registerPhone"
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="Enter your mobile number"
                  minLength={7}
                  maxLength={15}
                  pattern="[+0-9\\s()-]{7,15}"
                  required
                  className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-3.5 text-base text-[#18352B] placeholder:text-gray-400 outline-none transition focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                />
              </div>

              {/* PASSWORD */}
              <div>
                <label htmlFor="registerPassword" className="mb-2 block text-sm font-semibold text-[#18352B]">
                  Password
                </label>

                <div className="relative">
                  <input
                    id="registerPassword"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    required
                    className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-3.5 pr-12 text-base text-[#18352B] placeholder:text-gray-400 outline-none transition focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#A78328]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* ROLE */}
              <div>
                <label htmlFor="role" className="mb-2 block text-sm font-semibold text-[#18352B]">
                  Register As
                </label>

                <select
                  id="role"
                  name="role"
                  required
                  value={selectedRole}
                  onChange={(event) => setSelectedRole(event.target.value)}
                  className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-3.5 text-base text-[#18352B] outline-none transition focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                >
                  <option value="" disabled>Select your role</option>
                  <option value="RESTAURANT">Restaurant</option>
                  <option value="NGO">NGO</option>
                  <option value="VOLUNTEER">Volunteer</option>
                </select>
              </div>

              {/* ROLE-SPECIFIC PROFILE DETAILS */}
              {(selectedRole === "NGO" || selectedRole === "RESTAURANT") && (
                <div className="space-y-5 rounded-2xl border border-[#D4AF37]/30 bg-[#F8F6EE] p-5">
                  <h3 className="font-semibold text-[#064E3B]">
                    {selectedRole === "NGO" ? "NGO Details" : "Restaurant Details"}
                  </h3>

                  <div>
                    <label htmlFor="organizationName" className="mb-2 block text-sm font-semibold text-[#18352B]">
                      {selectedRole === "NGO" ? "NGO Name" : "Restaurant Name"}
                    </label>
                    <input
                      id="organizationName"
                      name="organizationName"
                      type="text"
                      required
                      placeholder={selectedRole === "NGO" ? "Enter NGO name" : "Enter restaurant name"}
                      className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-3.5 text-base text-[#18352B] outline-none focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                    />
                  </div>

                  <div>
                    <label htmlFor="address" className="mb-2 block text-sm font-semibold text-[#18352B]">
                      Address
                    </label>
                    <input
                      id="address"
                      name="address"
                      type="text"
                      required
                      placeholder="Enter full address"
                      className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-3.5 text-base text-[#18352B] outline-none focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                    />
                  </div>

                  <div>
                    <label htmlFor="city" className="mb-2 block text-sm font-semibold text-[#18352B]">
                      City
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      required
                      placeholder="Enter city"
                      className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-3.5 text-base text-[#18352B] outline-none focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                    />
                  </div>

                  <div className="rounded-xl border border-[#D4AF37]/30 bg-white p-4">
                    <p className="text-sm font-semibold text-[#18352B]">
                      Organization Location <span className="font-normal text-gray-500">(Optional)</span>
                    </p>
                    <button
  type="button"
  onClick={() => {
    setMapSelected(false);
    setShowMapPicker(true);
  }}
  className="ml-2 mt-3 rounded-lg bg-[#064E3B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#023C2D]"
>
  Select Location on Map
</button>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      Capture your current location to show your organization on the Food Rescue map.
                    </p>
                    <button
                      type="button"
                      onClick={captureLocation}
                      className="mt-3 rounded-lg border border-[#0B6049] px-4 py-2.5 text-sm font-semibold text-[#064E3B] transition hover:bg-[#EAF4EF]"
                    >
                      {latitude !== null && longitude !== null
                        ? "Update My Location"
                        : "Use My Current Location"}
                    </button>
                    {locationMessage && (
                      <p className="mt-2 text-xs text-[#064E3B]" role="status">
                        {locationMessage}
                      </p>
                    )}
                    {latitude !== null && longitude !== null && (
                      <p className="mt-1 break-all text-xs text-gray-500">
                        Coordinates: {latitude.toFixed(6)}, {longitude.toFixed(6)}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {selectedRole === "VOLUNTEER" && (
                <div className="rounded-xl border border-[#D4AF37]/30 bg-[#F8F6EE] p-4 text-sm text-[#18352B]">
                  Volunteer profile will be created automatically with availability set to <strong>AVAILABLE</strong>.
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#064E3B] to-[#022C22] py-4 font-bold tracking-wide text-white shadow-lg shadow-[#064E3B]/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create My Account"
                )}
              </button>

            </form>

            {showMapPicker && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
    <div className="w-full max-w-3xl rounded-2xl bg-white p-5 shadow-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-bold text-[#064E3B]">
          Select Organization Location
        </h3>

        <button
          type="button"
          onClick={() => setShowMapPicker(false)}
          className="rounded-lg px-3 py-1 text-xl text-gray-500 hover:bg-gray-100"
        >
          ✕
        </button>
      </div>

      <p className="mb-3 text-sm text-gray-600">
        Map par apni organization ki actual location par click karo.
      </p>

      <FoodMap
        latitude={latitude ?? 31.326}
        longitude={longitude ?? 75.5762}
        locationName="Organization Location"
        selectable={true}
        onLocationSelect={handleMapLocationSelect}
      />

      {mapSelected && (
        <p className="mt-3 text-sm font-medium text-green-700">
          Location selected successfully.
        </p>
      )}

      <div className="mt-5 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setShowMapPicker(false)}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={!mapSelected}
          onClick={() => {
            setShowMapPicker(false);
            setLocationMessage("Map location saved successfully.");
          }}
          className="rounded-lg bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          Confirm Location
        </button>
      </div>
    </div>
  </div>
)}

            <p className="mt-8 text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#A78328] hover:text-[#064E3B]"
              >
                Sign In
              </Link>
            </p>

            <p className="mt-7 text-center text-xs text-gray-400">
              By registering, you agree to use this platform responsibly.
            </p>

          </div>

        </section>

      </div>
    </main>
  );
}