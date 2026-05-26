import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
    X, ArrowLeft, Eye, EyeOff, ArrowRight, Check, AlertCircle,
    User, Mail, Phone, Calendar, MapPin, Building2, ShieldCheck,
    CreditCard, Hash, Globe, Instagram, Youtube, Twitter,
    Briefcase, FileText, ChevronDown, Sparkles, Loader2, Wifi, WifiOff,
    Music, AlertTriangle,
} from "lucide-react";
import { useAuthModal } from "@/contexts/AuthContext";
import {
    apiLogin,
    apiCheckEmail, apiCheckPhone, apiCheckIdentity,
    apiVerifyIdentity, apiCheckBankAccount,
    apiRegisterCreator, apiRegisterBrand,
    getOAuthUrl,
} from "@/lib/api";

// ─── Duplicate check (hits real API) ──────────────────────────────────────────

async function checkCreatorDuplicates({ email, phone, firstName, lastName, dob }) {
    const [emailOk, phoneOk, identityOk] = await Promise.all([
        apiCheckEmail(email),
        apiCheckPhone(phone),
        apiCheckIdentity(firstName, lastName, dob),
    ]);
    if (!emailOk)    return { field: "email",    message: "An account with this email already exists. Please log in." };
    if (!phoneOk)    return { field: "phone",    message: "An account with this phone number already exists." };
    if (!identityOk) return { field: "identity", message: "Previous account detected — a ViewPay account matching your name and date of birth already exists. Please log in instead." };
    return null;
}

// ─── IP geolocation ───────────────────────────────────────────────────────────

async function fetchIPState() {
    try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch("https://ipwho.is/", { signal: ctrl.signal });
        clearTimeout(tid);
        if (!res.ok) return null;
        const d = await res.json();
        return d.success ? { region: d.region || "", countryCode: d.country_code || "" } : null;
    } catch { return null; }
}

function stateMatchesIP(selected, detected) {
    if (!selected || !detected) return null;
    const s = selected.toLowerCase().replace("fct – abuja", "abuja").replace("fct", "abuja");
    const d = detected.toLowerCase().replace("federal capital territory", "abuja");
    const sWords = s.split(/[\s,–\-]+/).filter(w => w.length > 2);
    const dWords = d.split(/[\s,–\-]+/).filter(w => w.length > 2);
    return sWords.some(w => d.includes(w)) || dWords.some(w => s.includes(w));
}

// ─── Validation ───────────────────────────────────────────────────────────────

function getAge(dob) {
    if (!dob) return 0;
    const today = new Date(), birth = new Date(dob);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
}

function maxDobDate() {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 15);
    return d.toISOString().split("T")[0];
}

function hasSocial(socialConnected) {
    return Object.values(socialConnected).some(Boolean);
}

function validateCreatorStep(step, form) {
    const e = {};
    if (step === 0) {
        if (!form.firstName.trim()) e.firstName = "First name is required";
        if (!form.lastName.trim())  e.lastName  = "Last name / surname is required";
        if (!form.email.trim())     e.email     = "Email is required";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email address";
        if (!form.phone.trim())      e.phone = "Phone number is required";
        else if (form.phone.length < 11) e.phone = "Phone number must be exactly 11 digits";
        if (!form.dob) e.dob = "Date of birth is required";
        else if (getAge(form.dob) < 15) e.dob = "You must be at least 15 years old to join ViewPay";
    }
    if (step === 1) {
        if (!form.state) e.state = "State of residence is required";
        if (form.verifMethod === "bvn") {
            if (!form.bvn)            e.bvn = "BVN is required";
            else if (form.bvn.length < 11) e.bvn = "BVN must be at least 11 digits";
        } else {
            if (!form.nin)             e.nin = "NIN is required";
            else if (form.nin.length !== 11) e.nin = "NIN must be exactly 11 digits";
        }
    }
    if (step === 2) {
        if (!form.bankName)      e.bankName      = "Bank name is required";
        if (!form.accountNumber) e.accountNumber = "Account number is required";
        else if (form.accountNumber.length !== 10) e.accountNumber = "Account number must be exactly 10 digits";
    }
    if (step === 3) {
        if (!form.niche) e.niche = "Please select your primary creator niche";
    }
    return e;
}

// ─── Email template ───────────────────────────────────────────────────────────


// ─── Data ─────────────────────────────────────────────────────────────────────

const NIGERIAN_STATES = [
    "Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue",
    "Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu",
    "FCT – Abuja","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina",
    "Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo",
    "Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara",
];

const NIGERIAN_BANKS = [
    "Access Bank","First Bank of Nigeria","Guaranty Trust Bank (GTBank)",
    "Zenith Bank","United Bank for Africa (UBA)","Fidelity Bank",
    "Union Bank","Sterling Bank","Wema Bank / ALAT","Polaris Bank",
    "FCMB","Stanbic IBTC Bank","Standard Chartered","Keystone Bank",
    "Heritage Bank","Ecobank","ProvidusBank","Kuda Microfinance Bank",
    "OPay","PalmPay","Moniepoint MFB","VFD Microfinance Bank",
];

const CREATOR_NICHES = [
    "Comedy & Skits","Lifestyle & Vlogging","Food & Cooking",
    "Fashion & Beauty","Music & Dance","Tech & Gadgets",
    "Health & Fitness","Business & Finance","Travel & Tourism",
    "Sports & Football","News & Current Affairs","Education & Tutorials",
    "Gaming & Esports","Parenting & Family","Agriculture & Farming",
    "Religion & Faith","Real Estate","Nollywood & Film Reviews",
    "Relationship & Dating","Motivational & Mindset","Cars & Automotive",
    "DIY & Crafts","Beauty & Skincare","Mental Health & Wellness",
];

const BRAND_INDUSTRIES = [
    "FMCG / Consumer Goods","Fintech & Banking","Telecommunications",
    "Fashion & Apparel","Food & Beverage","Healthcare & Pharma",
    "Technology & Startups","Media & Entertainment","Real Estate & Property",
    "E-commerce & Retail","Oil & Gas / Energy","Education & EdTech",
    "Logistics & Transport","Insurance","Hospitality & Tourism",
    "Agriculture & Agritech","Automotive","Beauty & Personal Care",
    "Sports & Recreation","Manufacturing",
];

const COMPANY_SIZES = [
    "1–10 employees","11–50 employees","51–200 employees",
    "201–500 employees","500+ employees",
];

const ID_TYPES = [
    "National Identity Number (NIN)","Bank Verification Number (BVN)",
    "International Passport","Driver's Licence","Voter's Card",
];

const SOCIAL_PLATFORMS = [
    { key: "tiktok",    label: "TikTok",     Icon: Music,     placeholder: "@yourhandle" },
    { key: "instagram", label: "Instagram",  Icon: Instagram, placeholder: "@yourhandle" },
    { key: "youtube",   label: "YouTube",    Icon: Youtube,   placeholder: "@yourchannel" },
    { key: "twitter",   label: "X / Twitter",Icon: Twitter,   placeholder: "@yourhandle" },
];

// ─── Animation variants ───────────────────────────────────────────────────────

const OVERLAY_VARIANTS = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

const CARD_VARIANTS = {
    hidden:  { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1,    y: 0,  transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
    exit:    { opacity: 0, scale: 0.96, y: 10, transition: { duration: 0.2 } },
};

const SLIDE = {
    hidden:  { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0,  transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
    exit:    { opacity: 0, x: -30, transition: { duration: 0.2 } },
};

// ─── Shared UI ────────────────────────────────────────────────────────────────

function FieldWrap({ label, icon: Icon, children, error, optional }) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-[0.18em] font-bold text-app-3 flex items-center gap-1.5">
                {Icon && <Icon className="h-3 w-3" />}
                {label}
                {optional && <span className="normal-case tracking-normal font-normal text-app-3/50 ml-1">(optional)</span>}
            </label>
            {children}
            <AnimatePresence>
                {error && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="text-red-400 text-xs flex items-start gap-1 leading-snug">
                        <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />{error}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    );
}

const INPUT_BASE = "w-full h-11 rounded-xl bg-ui-input border text-app placeholder-app-3 text-sm transition-all outline-none focus:bg-ui-input focus:border-accent focus:ring-accent";
const INPUT_NORMAL = "border-ui";
const INPUT_ERROR  = "border-red-500/60 focus:border-red-400/70";
const INPUT_LOCKED = "border-ui opacity-60 cursor-not-allowed";

function TextInput({ icon: Icon, type = "text", placeholder, value, onChange, error, suffix, locked, inputMode, ...props }) {
    return (
        <div className="relative">
            {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-app-3 pointer-events-none" />}
            <input
                type={type} inputMode={inputMode} placeholder={placeholder}
                value={value} onChange={onChange} readOnly={locked} disabled={locked}
                className={`${INPUT_BASE} ${error ? INPUT_ERROR : locked ? INPUT_LOCKED : INPUT_NORMAL} ${Icon ? "pl-10" : "pl-3.5"} ${suffix ? "pr-14" : "pr-3.5"}`}
                {...props}
            />
            {suffix && <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-app-3 text-xs">{suffix}</span>}
        </div>
    );
}

function NativeSelect({ icon: Icon, value, onChange, children, placeholder, error }) {
    return (
        <div className="relative">
            {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-app-3 pointer-events-none z-10" />}
            <select value={value} onChange={onChange} style={{ backgroundImage: "none" }}
                className={`${INPUT_BASE} ${error ? INPUT_ERROR : INPUT_NORMAL} ${Icon ? "pl-10" : "pl-3.5"} pr-9 appearance-none ${value ? "text-app" : "text-app-3"}`}>
                <option value="" disabled>{placeholder}</option>
                {children}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-app-3 pointer-events-none" />
        </div>
    );
}

function StepDots({ total, current }) {
    return (
        <div className="flex items-center gap-1.5 ml-auto">
            {Array.from({ length: total }).map((_, i) => (
                <div key={i} className={`rounded-full transition-all duration-300 ${
                    i === current ? "w-6 h-1.5 bg-accent-app" :
                    i < current  ? "w-1.5 h-1.5 bg-accent-app/40" :
                                   "w-1.5 h-1.5 bg-app-2/30"}`} />
            ))}
        </div>
    );
}

function PrimaryBtn({ children, onClick, type = "button", disabled, loading }) {
    return (
        <button type={type} onClick={onClick} disabled={disabled || loading}
            className="w-full h-12 rounded-xl bg-accent-app text-on-accent font-bold text-sm flex items-center justify-center gap-2 hover:bg-accent-app-hover transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="auth-primary-btn">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : children}
        </button>
    );
}

function GhostBtn({ children, onClick }) {
    return (
        <button type="button" onClick={onClick}
            className="w-full h-12 rounded-xl border border-app text-app font-semibold text-sm flex items-center justify-center gap-2 hover:bg-app-2/30 transition-all">
            {children}
        </button>
    );
}

// ─── Social OAuth card ────────────────────────────────────────────────────────

function SocialConnectCard({ platform, platformKey, Icon, connectedData, onConnected, onDisconnected }) {
    const [connecting, setConnecting] = useState(false);
    const [oauthError, setOauthError] = useState("");
    const [showManual, setShowManual] = useState(false);
    const [manualHandle, setManualHandle] = useState("");
    const connected = !!connectedData;

    const handleConnect = () => {
        setConnecting(true);
        setOauthError("");
        const popup = window.open(
            getOAuthUrl(platformKey),
            `oauth_${platformKey}`,
            "width=600,height=700,scrollbars=yes,resizable=yes",
        );
        if (!popup) {
            setConnecting(false);
            setOauthError("Popup blocked — please allow popups and try again.");
            return;
        }
        const listener = (evt) => {
            if (evt.data?.platform !== platformKey) return;
            window.removeEventListener("message", listener);
            clearInterval(checkClosed);
            setConnecting(false);
            if (evt.data.connected) {
                onConnected(evt.data);
            } else {
                const err = evt.data.error || "";
                if (err.toLowerCase().includes("not configured")) {
                    setShowManual(true);
                } else {
                    setOauthError(err || "Connection failed — please try again.");
                }
            }
        };
        window.addEventListener("message", listener);
        const checkClosed = setInterval(() => {
            if (popup?.closed) { clearInterval(checkClosed); window.removeEventListener("message", listener); setConnecting(false); }
        }, 800);
    };

    const handleManualAdd = () => {
        const handle = manualHandle.trim();
        if (!handle) return;
        onConnected({
            platform:    platformKey,
            connected:   true,
            username:    handle.startsWith("@") ? handle : `@${handle}`,
            manual:      true,
        });
    };

    if (connected) {
        return (
            <motion.div className="rounded-xl border border-accent-app/30 bg-accent-app/5 p-3.5">
                <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-accent-app/15 flex items-center justify-center flex-shrink-0">
                        <Icon className="h-4 w-4 text-accent-app" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.15em] font-bold mb-0.5 text-accent-app">
                            {platform} · {connectedData.manual ? "Linked" : "Verified"}
                        </p>
                        <p className="text-app text-sm truncate font-medium">{connectedData.username || connectedData.displayName}</p>
                        {connectedData.followers != null && (
                            <p className="text-app-3 text-[10px]">{Number(connectedData.followers).toLocaleString()} followers</p>
                        )}
                        {connectedData.subscribers != null && (
                            <p className="text-app-3 text-[10px]">{Number(connectedData.subscribers).toLocaleString()} subscribers</p>
                        )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="h-5 w-5 rounded-full bg-accent-app/20 flex items-center justify-center">
                            <Check className="h-3 w-3 text-accent-app" strokeWidth={2.5} />
                        </div>
                        <button onClick={onDisconnected}
                            className="h-7 px-2 rounded-lg border border-red-500/30 text-red-400 text-[10px] font-semibold hover:bg-red-500/10 transition-all">
                            Remove
                        </button>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <div className="rounded-xl border border-app bg-app-2/30 p-3.5">
            <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-app-2/40 flex items-center justify-center flex-shrink-0">
                    <Icon className="h-4 w-4 text-app-3" />
                </div>
                {showManual ? (
                    <div className="flex-1 flex items-center gap-2">
                        <input type="text" placeholder="@yourhandle" value={manualHandle}
                            onChange={e => setManualHandle(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && handleManualAdd()}
                            className="flex-1 bg-transparent text-app text-sm outline-none placeholder-app-3" />
                        <button onClick={handleManualAdd}
                            className="h-7 px-3 rounded-lg bg-accent-app/10 border border-accent-app/20 text-accent-app text-xs font-semibold hover:bg-accent-app/20 transition-all flex-shrink-0">
                            Add
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.15em] font-bold mb-0.5 text-app-3">{platform}</p>
                            {oauthError ? (
                                <p className="text-red-400 text-[10px] leading-snug">{oauthError}</p>
                            ) : (
                                <p className="text-app-3 text-xs">Connect to verify & fetch stats</p>
                            )}
                        </div>
                        <button onClick={handleConnect} disabled={connecting}
                            className="h-7 px-3 rounded-lg bg-accent-app/10 border border-accent-app/20 text-accent-app text-xs font-semibold hover:bg-accent-app/20 transition-all flex items-center gap-1.5 flex-shrink-0 disabled:opacity-50">
                            {connecting && <Loader2 className="h-3 w-3 animate-spin" />}
                            {connecting ? "Connecting…" : "Connect"}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

// ─── Close Confirm Overlay ────────────────────────────────────────────────────

function CloseConfirmOverlay({ onContinue, onCancel }) {
    return (
        <motion.div
            key="close-confirm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl px-8 text-center"
            style={{ background: "var(--ui-close-confirm-bg)", backdropFilter: "blur(4px)" }}
        >
            <motion.div
                initial={{ scale: 0.8, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
                <div className="h-16 w-16 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mx-auto mb-5">
                    <AlertTriangle className="h-7 w-7 text-amber-400" />
                </div>
                <h3 className="font-heading text-xl font-bold tracking-tight text-app mb-2">
                    Leave your application?
                </h3>
                <p className="text-app-2 text-sm leading-relaxed mb-7 max-w-xs">
                    Your progress will not be saved. Are you sure you want to cancel your application?
                </p>
                <div className="flex flex-col gap-3 w-full max-w-xs mx-auto">
                    <PrimaryBtn onClick={onContinue}>
                        Continue Application
                    </PrimaryBtn>
                    <button
                        onClick={onCancel}
                        className="h-12 rounded-xl border border-red-500/30 text-red-400 font-semibold text-sm hover:bg-red-500/10 transition-all"
                        data-testid="confirm-cancel-application"
                    >
                        Cancel Application
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ─── Welcome ──────────────────────────────────────────────────────────────────

function WelcomeView({ onLogin, onSignup }) {
    return (
        <motion.div key="welcome" variants={SLIDE} initial="hidden" animate="visible" exit="exit"
            className="flex flex-col items-center text-center gap-8 py-2">
            <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ui-input border border-app mb-5">
                    <Sparkles className="h-3.5 w-3.5 text-accent-app" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent-app">Join ViewPay Africa</span>
                </div>
                <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tighter text-app leading-[1.05]">
                    Let's build the{" "}
                    <em className="not-italic font-display text-accent-app text-glow-accent">
                        African creator stack.
                    </em>
                </h2>
                <p className="mt-3 text-app-2 text-sm leading-relaxed max-w-sm mx-auto">
                    Nigeria's first pay-per-view creator economy platform. Sign up in minutes, get paid in Naira.
                </p>
            </div>
            <div className="w-full flex flex-col gap-3 max-w-xs">
                <PrimaryBtn onClick={onSignup}>Create an Account <ArrowRight className="h-4 w-4" /></PrimaryBtn>
                <GhostBtn onClick={onLogin}>Log In</GhostBtn>
            </div>
            <p className="text-app-3 text-xs leading-relaxed max-w-xs">
                By continuing you agree to our{" "}
                <button className="text-accent-app/80 hover:text-accent-app underline-offset-2 hover:underline transition-colors">Terms of Service</button>
                {" & "}
                <button className="text-accent-app/80 hover:text-accent-app underline-offset-2 hover:underline transition-colors">Privacy Policy</button>.
            </p>
        </motion.div>
    );
}

// ─── Login ────────────────────────────────────────────────────────────────────

function LoginView({ onBack, onSignup, onSuccess }) {
    const [email, setEmail]   = useState("");
    const [password, setPass] = useState("");
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoad]  = useState(false);
    const [error, setError]   = useState("");

    const submit = async (e) => {
        e.preventDefault();
        if (!email.trim() || !password) { setError("Please enter your email and password."); return; }
        setError("");
        setLoad(true);
        const res = await apiLogin(email.trim(), password);
        setLoad(false);
        if (!res.success) { setError(res.message); return; }
        onSuccess(res.type, res.type === "brand" ? res.user.email : res.user.email, res.user);
    };

    return (
        <motion.div key="login" variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            <button onClick={onBack} className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm mb-6" data-testid="auth-back-btn">
                <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <h3 className="font-heading text-2xl font-bold tracking-tight text-app mb-1">Welcome back</h3>
            <p className="text-app-2 text-sm mb-7">Log in to your ViewPay account.</p>

            <AnimatePresence>
                {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                        className="mb-4 overflow-hidden">
                        <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 flex gap-2.5">
                            <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-red-300 text-sm">{error}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={submit} className="flex flex-col gap-4">
                <FieldWrap label="Email" icon={Mail}>
                    <TextInput icon={Mail} type="email" placeholder="you@example.com" value={email}
                        onChange={e => { setEmail(e.target.value); setError(""); }} data-testid="login-email" />
                </FieldWrap>
                <FieldWrap label="Password">
                    <div className="relative">
                        <input type={showPw ? "text" : "password"} placeholder="••••••••" value={password}
                            onChange={e => { setPass(e.target.value); setError(""); }} data-testid="login-password"
                            className={`${INPUT_BASE} ${INPUT_NORMAL} pl-3.5 pr-11`} />
                        <button type="button" onClick={() => setShowPw(v => !v)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-app-3 hover:text-app transition-colors" data-testid="toggle-password">
                            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </FieldWrap>
                <div className="flex justify-end">
                    <button type="button" className="text-accent-app/80 hover:text-accent-app text-xs underline-offset-2 hover:underline transition-colors">
                        Forgot password?
                    </button>
                </div>
                <PrimaryBtn type="submit" loading={loading}>Log In <ArrowRight className="h-4 w-4" /></PrimaryBtn>
            </form>
            <p className="mt-5 text-center text-app-3 text-sm">
                Don't have an account?{" "}
                <button onClick={onSignup} className="text-accent-app hover:text-accent-app font-semibold transition-colors" data-testid="go-to-signup">Sign up</button>
            </p>
        </motion.div>
    );
}

// ─── Signup type ──────────────────────────────────────────────────────────────

function SignupTypeView({ onBack, onCreator, onBrand }) {
    return (
        <motion.div key="signup-type" variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            <button onClick={onBack} className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm mb-6" data-testid="auth-back-btn">
                <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <h3 className="font-heading text-2xl font-bold tracking-tight text-app mb-1">Create your account</h3>
            <p className="text-app-2 text-sm mb-8">Who are you joining as?</p>
            <div className="grid gap-4">
                {[
                    { label: "Content Creator", desc: "Post content, earn ₦ per verified view. No follower minimum required.", Icon: User, colorVar: "--brand-accent", onClick: onCreator, testId: "signup-as-creator" },
                    { label: "Brand / Business", desc: "Launch performance campaigns. Pay only for verified views across Nigeria.", Icon: Building2, colorVar: "--brand-primary", onClick: onBrand, testId: "signup-as-brand" },
                ].map(({ label, desc, Icon, colorVar, onClick, testId }) => (
                    <button key={label} onClick={onClick} data-testid={testId}
                        className="group relative rounded-2xl border border-app bg-app-2/30 p-5 text-left hover:border-accent-app/30 hover:bg-app-2/40 transition-all">
                        <div className="flex items-start gap-4">
                            <div className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ background: `color-mix(in srgb, var(${colorVar}) 10%, transparent)`, border: `1px solid color-mix(in srgb, var(${colorVar}) 20%, transparent)` }}>
                                <Icon className="h-5 w-5" style={{ color: `var(${colorVar})` }} />
                            </div>
                            <div>
                                <p className="font-bold text-app text-sm mb-1">{label}</p>
                                <p className="text-app-3 text-xs leading-relaxed">{desc}</p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-app-3 group-hover:text-accent-app transition-colors ml-auto mt-1 flex-shrink-0" />
                        </div>
                    </button>
                ))}
            </div>
            <p className="mt-6 text-center text-app-3 text-sm">
                Already have an account?{" "}
                <button onClick={onBack} className="text-accent-app hover:text-accent-app font-semibold transition-colors">Log in</button>
            </p>
        </motion.div>
    );
}

// ─── Creator signup ───────────────────────────────────────────────────────────

const CREATOR_STEPS = ["Personal", "Identity", "Banking", "Content"];

function CreatorSignupView({ onBack, onSuccess }) {
    const [step, setStep]         = useState(0);
    const [loading, setLoading]   = useState(false);
    const [errors, setErrors]     = useState({});
    const [bannerError, setBanner]= useState("");
    const ipFetchedRef            = useRef(false);
    const [ipStatus, setIpStatus] = useState(null);

    // BVN/NIN government verification status
    const [idVerified, setIdVerified] = useState({ status: null, message: "", name: "" });
    const [verifying, setVerifying]   = useState(false);

    // Social OAuth connection data keyed by platform
    const [socialConnected, setSocialConnected] = useState({
        tiktok: null, instagram: null, youtube: null, twitter: null,
    });

    const [form, setForm] = useState({
        firstName: "", middleName: "", lastName: "",
        email: "", phone: "", dob: "",
        state: "", verifMethod: "nin", bvn: "", nin: "",
        bankName: "", accountNumber: "",
        niche: "",
    });

    // Derived read-only account name
    const accountName = [form.firstName, form.lastName].filter(Boolean).join(" ");

    const set = useCallback((key) => (e) => {
        setForm(f => ({ ...f, [key]: e.target.value }));
        setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
        setBanner("");
    }, []);

    const setNum = useCallback((key, max) => (e) => {
        const val = e.target.value.replace(/\D/g, "").slice(0, max);
        setForm(f => ({ ...f, [key]: val }));
        setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
        if (key === "bvn" || key === "nin") setIdVerified({ status: null, message: "", name: "" });
    }, []);

    const handleVerifyId = async () => {
        const method = form.verifMethod;
        const value  = method === "bvn" ? form.bvn : form.nin;
        if (!value || value.length < 11) {
            setErrors(e => ({ ...e, [method]: `Enter your full ${method.toUpperCase()} before verifying` }));
            return;
        }
        setVerifying(true);
        setIdVerified({ status: null, message: "", name: "" });
        const res = await apiVerifyIdentity(method, value, form.phone);
        setVerifying(false);
        if (!res.ok) {
            setIdVerified({ status: "fail", message: res.message, name: "" });
            setErrors(e => ({ ...e, [method]: res.message }));
        } else if (res.skipped) {
            setIdVerified({ status: "skipped", message: res.message || "Verification service unavailable — proceeding.", name: "" });
        } else {
            setIdVerified({ status: "ok", message: "Identity verified successfully.", name: res.name || "" });
        }
    };

    const handleBankBlur = async () => {
        if (!form.bankName || form.accountNumber.length !== 10) return;
        const available = await apiCheckBankAccount(form.bankName, form.accountNumber);
        if (!available) {
            setErrors(e => ({ ...e, accountNumber: "This bank account is already registered with another creator." }));
        }
    };

    // IP geo fetch on step 1
    useEffect(() => {
        if (step !== 1) return;
        if (!ipFetchedRef.current) {
            ipFetchedRef.current = true;
            setIpStatus("loading");
            fetchIPState().then(result => {
                if (!result) { setIpStatus({ matches: null, detected: "" }); return; }
                setIpStatus({ matches: stateMatchesIP(form.state, result.region), detected: result.region });
            });
        } else if (ipStatus && ipStatus !== "loading") {
            setIpStatus(prev => ({ ...prev, matches: stateMatchesIP(form.state, prev.detected) }));
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step, form.state]);

    const handleNext = async () => {
        setBanner("");
        const errs = validateCreatorStep(step, form);
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }

        if (step === 0) {
            setLoading(true);
            const dup = await checkCreatorDuplicates({
                email: form.email, phone: form.phone,
                firstName: form.firstName, lastName: form.lastName, dob: form.dob,
            });
            setLoading(false);
            if (dup) {
                if (dup.field === "identity") setBanner(dup.message);
                else setErrors({ [dup.field]: dup.message });
                return;
            }
        }

        if (step === 1) {
            if (!idVerified.status) {
                setBanner("Please verify your identity using the Verify button before continuing.");
                return;
            }
            if (idVerified.status === "fail") return;
        }

        if (step === 2) {
            // Final bank uniqueness check before advancing
            if (form.bankName && form.accountNumber.length === 10) {
                setLoading(true);
                const available = await apiCheckBankAccount(form.bankName, form.accountNumber);
                setLoading(false);
                if (!available) {
                    setErrors({ accountNumber: "This bank account is already registered with another creator." });
                    return;
                }
            }
        }

        if (step === 3) {
            if (!hasSocial(socialConnected)) {
                setErrors(e => ({ ...e, social: "Please link at least one social media account to continue." }));
                return;
            }
        }

        if (step < CREATOR_STEPS.length - 1) {
            setStep(s => s + 1);
            setErrors({});
        } else {
            setLoading(true);
            // Populate form social handles from connected data
            const socials = {};
            for (const [key, data] of Object.entries(socialConnected)) {
                if (data) socials[key] = data.username || data.displayName || "";
            }
            const result = await apiRegisterCreator({ ...form, ...socials }, socialConnected);
            setLoading(false);
            if (!result.success) {
                if (result.field === "identity") setBanner(result.message);
                else setErrors({ [result.field || "email"]: result.message });
                return;
            }
            onSuccess("creator", form.email, {
                email: form.email, firstName: form.firstName, lastName: form.lastName,
                niche: form.niche, state: form.state, phone: form.phone,
            });
        }
    };

    const prev = () => {
        setBanner(""); setErrors({});
        if (step > 0) setStep(s => s - 1); else onBack();
    };

    return (
        <motion.div key="creator-signup" variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            {/* Step header */}
            <div className="flex items-center gap-3 mb-5">
                <button onClick={prev} className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm flex-shrink-0" data-testid="auth-back-btn">
                    <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="flex-1 min-w-0">
                    <p className="text-app-3 text-xs uppercase tracking-[0.18em] font-bold">Creator Sign Up</p>
                    <h3 className="font-heading text-xl font-bold tracking-tight text-app">{CREATOR_STEPS[step]}</h3>
                </div>
                <StepDots total={CREATOR_STEPS.length} current={step} />
            </div>

            {/* Duplicate / identity banner */}
            <AnimatePresence>
                {bannerError && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-4 overflow-hidden">
                        <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 flex gap-3">
                            <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-red-300 text-xs leading-relaxed">{bannerError}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">

                {/* ── Step 0: Personal ── */}
                {step === 0 && (
                    <motion.div key="c0" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <div className="grid grid-cols-2 gap-3">
                            <FieldWrap label="First Name" icon={User} error={errors.firstName}>
                                <TextInput icon={User} placeholder="Adaeze" value={form.firstName} onChange={set("firstName")} error={errors.firstName} data-testid="creator-first-name" />
                            </FieldWrap>
                            <FieldWrap label="Middle Name" optional>
                                <TextInput placeholder="Chisom" value={form.middleName} onChange={set("middleName")} />
                            </FieldWrap>
                        </div>
                        <FieldWrap label="Last Name / Surname" icon={User} error={errors.lastName}>
                            <TextInput icon={User} placeholder="Okafor" value={form.lastName} onChange={set("lastName")} error={errors.lastName} data-testid="creator-last-name" />
                        </FieldWrap>
                        <FieldWrap label="Email Address" icon={Mail} error={errors.email}>
                            <TextInput icon={Mail} type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} error={errors.email} data-testid="creator-email" />
                        </FieldWrap>
                        <FieldWrap label="Phone Number" icon={Phone} error={errors.phone}>
                            <TextInput icon={Phone} inputMode="numeric" placeholder="08012345678"
                                value={form.phone} onChange={setNum("phone", 11)} error={errors.phone}
                                data-testid="creator-phone" suffix={form.phone ? `${form.phone.length}/11` : undefined} />
                        </FieldWrap>
                        <FieldWrap label="Date of Birth" icon={Calendar} error={errors.dob}>
                            <TextInput icon={Calendar} type="date" value={form.dob} onChange={set("dob")} error={errors.dob} max={maxDobDate()} data-testid="creator-dob" />
                            {!errors.dob && <p className="text-app-3/60 text-[10px]">Minimum age: 15 years</p>}
                        </FieldWrap>
                    </motion.div>
                )}

                {/* ── Step 1: Identity ── */}
                {step === 1 && (
                    <motion.div key="c1" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <FieldWrap label="State of Residence" icon={MapPin} error={errors.state}>
                            <NativeSelect icon={MapPin} value={form.state} onChange={set("state")} placeholder="Select your state" error={errors.state}>
                                {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                            </NativeSelect>
                        </FieldWrap>

                        {/* IP badge */}
                        {form.state && (
                            <div className={`rounded-xl border p-3 flex items-start gap-2.5 -mt-1 ${
                                ipStatus === "loading"       ? "bg-app-2/30 border-app" :
                                ipStatus?.matches === true   ? "bg-accent-app/5 border-accent-app/20" :
                                ipStatus?.matches === false  ? "bg-amber-500/5 border-amber-500/20" :
                                                               "bg-app-2/30 border-app"}`}>
                                {ipStatus === "loading"      ? <Loader2 className="h-3.5 w-3.5 text-app-3 animate-spin flex-shrink-0 mt-0.5" /> :
                                 ipStatus?.matches === true  ? <Wifi className="h-3.5 w-3.5 text-accent-app flex-shrink-0 mt-0.5" /> :
                                                               <WifiOff className="h-3.5 w-3.5 text-amber-400 flex-shrink-0 mt-0.5" />}
                                <p className={`text-xs leading-relaxed ${
                                    ipStatus?.matches === true  ? "text-accent-app/80" :
                                    ipStatus?.matches === false ? "text-amber-300"    : "text-app-3"}`}>
                                    {ipStatus === "loading"
                                        ? "Verifying your location via IP address…"
                                        : ipStatus?.matches === true
                                            ? `IP location confirmed — your connection appears to be from ${ipStatus.detected}.`
                                            : ipStatus?.matches === false
                                                ? `Our records suggest your connection is from ${ipStatus.detected || "a different state"}. Please confirm your selection is correct.`
                                                : "Location could not be verified. Please ensure your selected state is accurate."}
                                </p>
                            </div>
                        )}

                        {/* BVN / NIN toggle */}
                        <div>
                            <p className="text-app-3 text-[11px] uppercase tracking-[0.18em] font-bold mb-2 flex items-center gap-1.5">
                                <ShieldCheck className="h-3 w-3" /> Identity Verification
                            </p>
                            <div className="flex rounded-xl overflow-hidden border border-app mb-4">
                                {["nin", "bvn"].map(m => (
                                    <button key={m} type="button"
                                        onClick={() => { setForm(f => ({ ...f, verifMethod: m, bvn: "", nin: "" })); setErrors(e => { const n={...e}; delete n.bvn; delete n.nin; return n; }); setIdVerified({ status: null, message: "", name: "" }); }}
                                        className={`flex-1 h-10 text-sm font-semibold transition-all ${form.verifMethod === m ? "bg-accent-app text-on-accent" : "text-app-3 hover:text-app hover:bg-app-2/30"}`}
                                        data-testid={`verif-method-${m}`}>
                                        {m.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                            {form.verifMethod === "nin" ? (
                                <FieldWrap label="National Identification Number (NIN)" icon={CreditCard} error={errors.nin}>
                                    <TextInput icon={CreditCard} inputMode="numeric" placeholder="11-digit NIN"
                                        value={form.nin} onChange={setNum("nin", 11)} error={errors.nin}
                                        data-testid="creator-nin" suffix={form.nin ? `${form.nin.length}/11` : undefined} />
                                    {!errors.nin && <p className="text-app-3/60 text-[10px]">Must be exactly 11 digits</p>}
                                </FieldWrap>
                            ) : (
                                <FieldWrap label="Bank Verification Number (BVN)" icon={Hash} error={errors.bvn}>
                                    <TextInput icon={Hash} inputMode="numeric" placeholder="Up to 12-digit BVN"
                                        value={form.bvn} onChange={setNum("bvn", 12)} error={errors.bvn}
                                        data-testid="creator-bvn" suffix={form.bvn ? `${form.bvn.length}/12` : undefined} />
                                    {!errors.bvn && <p className="text-app-3/60 text-[10px]">Numbers only — max 12 digits</p>}
                                </FieldWrap>
                            )}

                            {/* Verify button + status */}
                            {idVerified.status === "ok" ? (
                                <div className="rounded-xl bg-accent-app/8 border border-accent-app/25 p-3 flex items-center gap-2.5">
                                    <div className="h-5 w-5 rounded-full bg-accent-app/20 flex items-center justify-center flex-shrink-0">
                                        <Check className="h-3 w-3 text-accent-app" strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <p className="text-accent-app text-xs font-semibold">Identity Verified</p>
                                        {idVerified.name && <p className="text-app-3 text-[10px]">{idVerified.name}</p>}
                                    </div>
                                </div>
                            ) : idVerified.status === "skipped" ? (
                                <div className="rounded-xl bg-amber-500/8 border border-amber-500/25 p-3 flex items-center gap-2.5">
                                    <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0" />
                                    <p className="text-amber-300 text-xs leading-relaxed">{idVerified.message}</p>
                                </div>
                            ) : idVerified.status === "fail" ? (
                                <div className="rounded-xl bg-red-500/8 border border-red-500/25 p-3 flex items-center gap-2.5">
                                    <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                                    <p className="text-red-300 text-xs leading-relaxed">{idVerified.message}</p>
                                </div>
                            ) : (
                                <button type="button" onClick={handleVerifyId} disabled={verifying}
                                    className="w-full h-10 rounded-xl border border-accent-app/30 text-accent-app text-sm font-semibold hover:bg-accent-app/8 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                                    {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                                    {verifying ? `Verifying ${form.verifMethod.toUpperCase()}…` : `Verify ${form.verifMethod.toUpperCase()} with Phone Number`}
                                </button>
                            )}
                        </div>

                        <div className="rounded-xl bg-accent-app/5 border border-accent-app/15 p-3.5 flex gap-2.5">
                            <div className="h-4 w-4 rounded-full bg-accent-app/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Check className="h-2.5 w-2.5 text-accent-app" />
                            </div>
                            <p className="text-app-3 text-xs leading-relaxed">
                                Your identity data is encrypted end-to-end and used only for payout verification. We never share it with third parties.
                            </p>
                        </div>
                    </motion.div>
                )}

                {/* ── Step 2: Banking ── */}
                {step === 2 && (
                    <motion.div key="c2" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <FieldWrap label="Bank Name" icon={Building2} error={errors.bankName}>
                            <NativeSelect icon={Building2} value={form.bankName} onChange={set("bankName")} placeholder="Select your bank" error={errors.bankName}>
                                {NIGERIAN_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                            </NativeSelect>
                        </FieldWrap>
                        <FieldWrap label="Account Number (NUBAN)" icon={Hash} error={errors.accountNumber}>
                            <TextInput icon={Hash} inputMode="numeric" placeholder="10-digit account number"
                                value={form.accountNumber} onChange={setNum("accountNumber", 10)} error={errors.accountNumber}
                                onBlur={handleBankBlur}
                                data-testid="creator-account-number" suffix={form.accountNumber ? `${form.accountNumber.length}/10` : undefined} />
                            {!errors.accountNumber && <p className="text-app-3/60 text-[10px]">Numbers only — must be exactly 10 digits</p>}
                        </FieldWrap>
                        <FieldWrap label="Account Name" icon={User}>
                            <div className="relative">
                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-app-3 pointer-events-none" />
                                <input
                                    value={accountName || "Enter your first & last name above"}
                                    readOnly
                                    data-testid="creator-account-name"
                                    className={`${INPUT_BASE} ${INPUT_LOCKED} pl-10 pr-3.5`}
                                />
                            </div>
                            <p className="text-app-3/60 text-[10px]">Auto-filled from your name — cannot be edited</p>
                        </FieldWrap>
                        <div className="rounded-xl bg-app-2/30 border border-app p-3.5">
                            <p className="text-app-3 text-xs leading-relaxed">
                                Payouts are sent to this account within <span className="text-accent-app font-semibold">48 hours</span> of each campaign cycle completing.
                            </p>
                        </div>
                    </motion.div>
                )}

                {/* ── Step 3: Content ── */}
                {step === 3 && (
                    <motion.div key="c3" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <FieldWrap label="Primary Creator Niche" icon={Briefcase} error={errors.niche}>
                            <NativeSelect icon={Briefcase} value={form.niche} onChange={set("niche")} placeholder="Select your niche" error={errors.niche}>
                                {CREATOR_NICHES.map(n => <option key={n} value={n}>{n}</option>)}
                            </NativeSelect>
                            {!errors.niche && <p className="text-app-3/60 text-[10px]">Required — determines which campaigns you match with</p>}
                        </FieldWrap>

                        {/* Social linking via OAuth */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-app-3 text-[11px] uppercase tracking-[0.18em] font-bold">
                                    Connect Social Accounts
                                </p>
                                <span className="text-[10px] text-app-3/70">
                                    {Object.values(socialConnected).filter(Boolean).length} / 4 connected
                                </span>
                            </div>
                            <AnimatePresence>
                                {errors.social && (
                                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                        className="text-red-400 text-xs flex items-center gap-1 mb-2">
                                        <AlertCircle className="h-3 w-3 flex-shrink-0" />
                                        {errors.social}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                            <div className="grid gap-2">
                                {SOCIAL_PLATFORMS.map(({ key, label, Icon }) => (
                                    <SocialConnectCard
                                        key={key}
                                        platform={label}
                                        platformKey={key}
                                        Icon={Icon}
                                        connectedData={socialConnected[key]}
                                        onConnected={(data) => {
                                            setSocialConnected(s => ({ ...s, [key]: data }));
                                            setErrors(prev => { const n = { ...prev }; delete n.social; return n; });
                                        }}
                                        onDisconnected={() => setSocialConnected(s => ({ ...s, [key]: null }))}
                                    />
                                ))}
                            </div>
                            <p className="text-app-3/60 text-[10px] mt-2">
                                Connect via the platform app to verify your account and gather follower stats. At least 1 required.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="mt-6">
                <PrimaryBtn onClick={handleNext} loading={loading}>
                    {step < CREATOR_STEPS.length - 1
                        ? <><span>Continue</span><ArrowRight className="h-4 w-4" /></>
                        : <><span>Create My Account</span><Check className="h-4 w-4" /></>}
                </PrimaryBtn>
            </div>
        </motion.div>
    );
}

// ─── Brand signup ─────────────────────────────────────────────────────────────

const BRAND_STEPS = ["Company", "Business", "Contact"];

function BrandSignupView({ onBack, onSuccess }) {
    const [step, setStep]       = useState(0);
    const [loading, setLoading] = useState(false);
    const [form, setForm]       = useState({
        brandName: "", industry: "", website: "", socialHandle: "",
        rcNumber: "", tin: "", address: "", companySize: "",
        contactName: "", contactEmail: "", contactPhone: "", contactRole: "", idType: "",
    });

    const set = useCallback((key) => (e) => setForm(f => ({ ...f, [key]: e.target.value })), []);

    const next = async () => {
        if (step < BRAND_STEPS.length - 1) { setStep(s => s + 1); return; }
        setLoading(true);
        const result = await apiRegisterBrand(form);
        setLoading(false);
        if (!result.success) {
            // surface error on the last step's contact email field
            return;
        }
        onSuccess("brand", form.contactEmail, {
            email: form.contactEmail, brandName: form.brandName,
            industry: form.industry, contactName: form.contactName,
        });
    };
    const prev = () => step > 0 ? setStep(s => s - 1) : onBack();

    return (
        <motion.div key="brand-signup" variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            <div className="flex items-center gap-3 mb-6">
                <button onClick={prev} className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm" data-testid="auth-back-btn">
                    <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="flex-1">
                    <p className="text-app-3 text-xs uppercase tracking-[0.18em] font-bold">Brand Sign Up</p>
                    <h3 className="font-heading text-xl font-bold tracking-tight text-app">{BRAND_STEPS[step]}</h3>
                </div>
                <StepDots total={BRAND_STEPS.length} current={step} />
            </div>
            <AnimatePresence mode="wait">
                {step === 0 && (
                    <motion.div key="b0" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <FieldWrap label="Brand / Company Name" icon={Building2}>
                            <TextInput icon={Building2} placeholder="Dangote Industries Ltd." value={form.brandName} onChange={set("brandName")} data-testid="brand-name" />
                        </FieldWrap>
                        <FieldWrap label="Industry" icon={Briefcase}>
                            <NativeSelect icon={Briefcase} value={form.industry} onChange={set("industry")} placeholder="Select industry">
                                {BRAND_INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                            </NativeSelect>
                        </FieldWrap>
                        <FieldWrap label="Company Website" icon={Globe}>
                            <TextInput icon={Globe} type="url" placeholder="https://yourcompany.com" value={form.website} onChange={set("website")} data-testid="brand-website" />
                        </FieldWrap>
                        <FieldWrap label="Instagram / Twitter Handle" icon={Instagram}>
                            <TextInput icon={Instagram} placeholder="@yourBrand" value={form.socialHandle} onChange={set("socialHandle")} data-testid="brand-social" />
                        </FieldWrap>
                    </motion.div>
                )}
                {step === 1 && (
                    <motion.div key="b1" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <FieldWrap label="RC Number (CAC Registration)" icon={FileText}>
                            <TextInput icon={FileText} placeholder="RC 1234567" value={form.rcNumber} onChange={set("rcNumber")} data-testid="brand-rc-number" />
                        </FieldWrap>
                        <FieldWrap label="Tax Identification Number (TIN)" icon={Hash}>
                            <TextInput icon={Hash} placeholder="12 digits" value={form.tin} onChange={set("tin")} data-testid="brand-tin" />
                        </FieldWrap>
                        <FieldWrap label="Company Address" icon={MapPin}>
                            <TextInput icon={MapPin} placeholder="123 Victoria Island, Lagos" value={form.address} onChange={set("address")} data-testid="brand-address" />
                        </FieldWrap>
                        <FieldWrap label="Company Size" icon={User}>
                            <NativeSelect icon={User} value={form.companySize} onChange={set("companySize")} placeholder="Select company size">
                                {COMPANY_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                            </NativeSelect>
                        </FieldWrap>
                    </motion.div>
                )}
                {step === 2 && (
                    <motion.div key="b2" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <div className="rounded-xl bg-primary-app/10 border border-primary-app/25 p-3.5 mb-1">
                            <p className="text-app-2 text-xs leading-relaxed">
                                Please provide details of the <span className="text-app font-semibold">authorised representative</span> registering on behalf of this company.
                            </p>
                        </div>
                        <FieldWrap label="Full Name" icon={User}>
                            <TextInput icon={User} placeholder="John Adeyemi" value={form.contactName} onChange={set("contactName")} data-testid="brand-contact-name" />
                        </FieldWrap>
                        <div className="grid grid-cols-2 gap-3">
                            <FieldWrap label="Email" icon={Mail}>
                                <TextInput icon={Mail} type="email" placeholder="john@co.com" value={form.contactEmail} onChange={set("contactEmail")} />
                            </FieldWrap>
                            <FieldWrap label="Phone" icon={Phone}>
                                <TextInput icon={Phone} type="tel" placeholder="0801 234 5678" value={form.contactPhone} onChange={set("contactPhone")} />
                            </FieldWrap>
                        </div>
                        <FieldWrap label="Role / Designation" icon={Briefcase}>
                            <TextInput icon={Briefcase} placeholder="Marketing Director" value={form.contactRole} onChange={set("contactRole")} data-testid="brand-contact-role" />
                        </FieldWrap>
                        <FieldWrap label="Government-Issued ID Type" icon={CreditCard}>
                            <NativeSelect icon={CreditCard} value={form.idType} onChange={set("idType")} placeholder="Select ID type">
                                {ID_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </NativeSelect>
                        </FieldWrap>
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="mt-6">
                <PrimaryBtn onClick={next} loading={loading}>
                    {step < BRAND_STEPS.length - 1
                        ? <><span>Continue</span><ArrowRight className="h-4 w-4" /></>
                        : <><span>Submit Application</span><Check className="h-4 w-4" /></>}
                </PrimaryBtn>
            </div>
        </motion.div>
    );
}

// ─── Success ──────────────────────────────────────────────────────────────────

function SuccessView({ type, email, onDone }) {
    return (
        <motion.div key="success" variants={SLIDE} initial="hidden" animate="visible" exit="exit"
            className="flex flex-col items-center text-center gap-6 py-6">
            <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.1 }}
                className="h-20 w-20 rounded-full bg-accent-app/10 border-2 border-accent-app/30 flex items-center justify-center">
                <Check className="h-9 w-9 text-accent-app" strokeWidth={2.5} />
            </motion.div>
            <div>
                <h3 className="font-heading text-2xl font-bold tracking-tight text-app mb-2">
                    {type === "creator" ? "Application submitted!" : "Application submitted!"}
                </h3>
                <p className="text-app-2 text-sm leading-relaxed max-w-xs mx-auto mb-3">
                    {type === "creator"
                        ? "Your creator account is being reviewed. We'll be in touch within 24 hours."
                        : "Your brand application is under review. Our team will reach out within 24 hours."}
                </p>
                {email && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-app/10 border border-accent-app/20">
                        <Mail className="h-3 w-3 text-accent-app" />
                        <span className="text-accent-app text-xs font-medium">Confirmation email sent to {email}</span>
                    </div>
                )}
            </div>
            <div className="w-full max-w-xs">
                <PrimaryBtn onClick={onDone}>Go to Dashboard <ArrowRight className="h-4 w-4" /></PrimaryBtn>
            </div>
        </motion.div>
    );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

const ACTIVE_FORM_VIEWS = new Set(["creator", "brand"]);

export default function AuthModal() {
    const { isOpen, initialView, closeAuth, loginCreator, loginBrand } = useAuthModal();
    const navigate = useNavigate();
    const [view, setView]               = useState("welcome");
    const [successType, setSuccessType] = useState(null);
    const [successEmail, setSuccessEmail]= useState("");
    const [showConfirm, setShowConfirm] = useState(false);

    useEffect(() => {
        if (isOpen) { setView(initialView); setSuccessType(null); setShowConfirm(false); }
    }, [isOpen, initialView]);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [isOpen]);

    const isActiveForm = ACTIVE_FORM_VIEWS.has(view);

    const handleRequestClose = () => {
        if (isActiveForm) { setShowConfirm(true); return; }
        closeAuth();
    };

    const handleCancelAndGoHome = () => {
        setShowConfirm(false);
        closeAuth();
        navigate("/");
    };

    const handleLoginSuccess = (type, email, userData) => {
        if (type === "creator") loginCreator(userData || { email });
        else loginBrand(userData || { email });
        closeAuth();
        navigate(type === "brand" ? "/dashboard/brand" : "/dashboard/creator");
    };

    const handleSuccess = (type, email, userData) => {
        setSuccessType(type);
        setSuccessEmail(email || "");
        setView("success");
        if (type === "creator") loginCreator(userData || { email });
        else loginBrand(userData || { email });
    };

    const handleDone = () => {
        closeAuth();
        navigate(successType === "brand" ? "/dashboard/brand" : "/dashboard/creator");
    };

    if (!isOpen) return null;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="auth-overlay"
                    variants={OVERLAY_VARIANTS}
                    initial="hidden" animate="visible" exit="exit"
                    transition={{ duration: 0.25 }}
                    className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
                    style={{ backgroundColor: "var(--ui-overlay-bg)", backdropFilter: "blur(12px)" }}
                    onClick={(e) => { if (e.target === e.currentTarget) handleRequestClose(); }}
                    data-testid="auth-modal-overlay"
                >
                    <motion.div
                        key="auth-card"
                        variants={CARD_VARIANTS}
                        initial="hidden" animate="visible" exit="exit"
                        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-app shadow-[0_32px_80px_-16px_rgba(0,0,0,0.7)]"
                        style={{ background: "var(--ui-card-bg)" }}
                        data-testid="auth-modal"
                    >
                        {/* Ambient glows */}
                        <div className="absolute top-0 right-0 w-56 h-56 rounded-full blur-[80px] opacity-20 pointer-events-none" style={{ background: "var(--brand-accent)" }} />
                        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full blur-[80px] opacity-15 pointer-events-none" style={{ background: "var(--brand-primary)" }} />

                        {/* Header */}
                        <div className="relative flex items-center justify-between px-6 pt-5 pb-0">
                            <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-lg bg-accent-app flex items-center justify-center">
                                    <span className="text-on-accent font-black text-[10px]">VP</span>
                                </div>
                                <span className="font-heading font-bold text-app text-sm tracking-tight">ViewPay Africa</span>
                            </div>
                            <button onClick={handleRequestClose}
                                className="h-8 w-8 rounded-full bg-app-2/40 hover:bg-app-2/40 flex items-center justify-center text-app-3 hover:text-app transition-all"
                                data-testid="auth-close-btn">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="relative px-6 py-6">
                            <AnimatePresence mode="wait">
                                {view === "welcome"     && <WelcomeView onLogin={() => setView("login")} onSignup={() => setView("signup-type")} />}
                                {view === "login"       && <LoginView onBack={() => setView("welcome")} onSignup={() => setView("signup-type")} onSuccess={handleLoginSuccess} />}
                                {view === "signup-type" && <SignupTypeView onBack={() => setView("welcome")} onCreator={() => setView("creator")} onBrand={() => setView("brand")} />}
                                {view === "creator"     && <CreatorSignupView onBack={() => setView("signup-type")} onSuccess={handleSuccess} />}
                                {view === "brand"       && <BrandSignupView onBack={() => setView("signup-type")} onSuccess={handleSuccess} />}
                                {view === "success"     && <SuccessView type={successType} email={successEmail} onDone={handleDone} />}
                            </AnimatePresence>
                        </div>

                        {/* Close confirmation overlay */}
                        <AnimatePresence>
                            {showConfirm && (
                                <CloseConfirmOverlay
                                    onContinue={() => setShowConfirm(false)}
                                    onCancel={handleCancelAndGoHome}
                                />
                            )}
                        </AnimatePresence>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
}
