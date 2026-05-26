import { createContext, useContext, useState } from "react";

// ── Granular permission strings ──────────────────────────────────────────────
export const ALL_PERMISSIONS = [
    "overview",
    "creators",         "creators.approve", "creators.suspend", "creators.export",
    "brands",           "brands.approve",   "brands.suspend",
    "campaigns",        "campaigns.approve","campaigns.pause",
    "fraud",            "fraud.confirm",
    "payouts",          "payouts.process",
    "billing",          "billing.refund",   "billing.credit",
    "disputes",         "disputes.resolve",
    "compliance",       "compliance.ndpa",
    "settings",         "settings.config",  "settings.admins",
    "notifications",
];

// ── Role templates ───────────────────────────────────────────────────────────
export const ROLE_TEMPLATES = {
    "Super Admin": ALL_PERMISSIONS,
    "Operations": [
        "overview",
        "creators","creators.approve","creators.suspend","creators.export",
        "brands","brands.approve","brands.suspend",
        "campaigns","campaigns.approve","campaigns.pause",
        "fraud",
        "payouts",
        "notifications",
    ],
    "Finance": [
        "overview",
        "billing","billing.refund","billing.credit",
        "payouts","payouts.process",
        "disputes","disputes.resolve",
        "notifications",
    ],
    "Compliance Officer": [
        "overview",
        "compliance","compliance.ndpa",
        "creators",
        "notifications",
    ],
    "Fraud Analyst": [
        "overview",
        "fraud","fraud.confirm",
        "creators","creators.suspend",
        "campaigns",
    ],
    "Campaign Manager": [
        "overview",
        "campaigns","campaigns.approve","campaigns.pause",
        "creators",
        "brands",
    ],
    "Custom": [],
};

export const PERMISSION_GROUPS = [
    { label: "Overview",             perms: ["overview"] },
    { label: "Creators",             perms: ["creators","creators.approve","creators.suspend","creators.export"] },
    { label: "Brands",               perms: ["brands","brands.approve","brands.suspend"] },
    { label: "Campaigns",            perms: ["campaigns","campaigns.approve","campaigns.pause"] },
    { label: "Verification & Fraud", perms: ["fraud","fraud.confirm"] },
    { label: "Payouts",              perms: ["payouts","payouts.process"] },
    { label: "Billing & Finance",    perms: ["billing","billing.refund","billing.credit"] },
    { label: "Disputes",             perms: ["disputes","disputes.resolve"] },
    { label: "Compliance / NDPA",    perms: ["compliance","compliance.ndpa"] },
    { label: "Settings",             perms: ["settings","settings.config","settings.admins"] },
    { label: "Notifications",        perms: ["notifications"] },
];

// ── Seed accounts ────────────────────────────────────────────────────────────
const SEED_ADMINS = [
    { id: "adm1", name: "Super Admin",       email: "admin@viewpayafrica.com",   password: "admin123",   role: "Super Admin",       permissions: ALL_PERMISSIONS,                  createdAt: "2026-01-01", lastLogin: "2026-05-26 14:32", status: "active", createdBy: null },
    { id: "adm2", name: "Operations Manager",email: "ops@viewpayafrica.com",     password: "ops123",     role: "Operations",        permissions: ROLE_TEMPLATES["Operations"],      createdAt: "2026-03-10", lastLogin: "2026-05-25 10:15", status: "active", createdBy: "admin@viewpayafrica.com" },
    { id: "adm3", name: "Finance Officer",   email: "finance@viewpayafrica.com", password: "finance123", role: "Finance",            permissions: ROLE_TEMPLATES["Finance"],         createdAt: "2026-03-10", lastLogin: "2026-05-24 16:00", status: "active", createdBy: "admin@viewpayafrica.com" },
    { id: "adm4", name: "Fraud Analyst",     email: "fraud@viewpayafrica.com",   password: "fraud123",   role: "Fraud Analyst",     permissions: ROLE_TEMPLATES["Fraud Analyst"],   createdAt: "2026-04-01", lastLogin: "Never",            status: "active", createdBy: "admin@viewpayafrica.com" },
    { id: "adm5", name: "Compliance Lead",   email: "legal@viewpayafrica.com",   password: "legal123",   role: "Compliance Officer",permissions: ROLE_TEMPLATES["Compliance Officer"],createdAt: "2026-04-01", lastLogin: "Never",            status: "active", createdBy: "admin@viewpayafrica.com" },
];

// ── Context ──────────────────────────────────────────────────────────────────
const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
    const [admins, setAdmins]           = useState(SEED_ADMINS);
    const [currentAdmin, setCurrentAdmin] = useState(null);

    const login = (email, password) => {
        const found = admins.find(
            a => a.email.toLowerCase() === email.toLowerCase() &&
                 a.password === password &&
                 a.status   === "active"
        );
        if (!found) return { success: false, error: "Invalid credentials or account inactive." };
        const updated = { ...found, lastLogin: new Date().toLocaleString("en-NG") };
        setCurrentAdmin(updated);
        setAdmins(prev => prev.map(a => a.id === found.id ? updated : a));
        return { success: true };
    };

    const logout = () => setCurrentAdmin(null);

    const can = permission => currentAdmin?.permissions?.includes(permission) ?? false;

    const createAdmin = ({ name, email, password, role, customPermissions }) => {
        const permissions = role === "Custom"
            ? (customPermissions || [])
            : (ROLE_TEMPLATES[role] || []);
        setAdmins(prev => [...prev, {
            id:         `adm${Date.now()}`,
            name, email, password, role, permissions,
            createdAt:  new Date().toISOString().slice(0, 10),
            lastLogin:  "Never",
            status:     "active",
            createdBy:  currentAdmin?.email,
        }]);
    };

    const updateAdmin = (id, { name, role, customPermissions }) => {
        const permissions = role === "Custom"
            ? (customPermissions || [])
            : (ROLE_TEMPLATES[role] || []);
        setAdmins(prev => prev.map(a => a.id === id ? { ...a, name, role, permissions } : a));
    };

    const setAdminStatus = (id, status) =>
        setAdmins(prev => prev.map(a => a.id === id ? { ...a, status } : a));

    const resetAdminPassword = (id, newPassword) =>
        setAdmins(prev => prev.map(a => a.id === id ? { ...a, password: newPassword } : a));

    return (
        <AdminAuthContext.Provider value={{
            currentAdmin, admins, login, logout, can,
            createAdmin, updateAdmin, setAdminStatus, resetAdminPassword,
        }}>
            {children}
        </AdminAuthContext.Provider>
    );
}

export function useAdminAuth() {
    const ctx = useContext(AdminAuthContext);
    if (!ctx) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
    return ctx;
}
