const BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";

async function call(path, body) {
    const res = await fetch(`${BASE}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
}

export async function apiCheckEmail(email) {
    const { data } = await call("/api/auth/check-email", { email });
    return data.available !== false; // true = available
}

export async function apiCheckPhone(phone) {
    const { data } = await call("/api/auth/check-phone", { phone });
    return data.available !== false;
}

export async function apiCheckIdentity(firstName, lastName, dob) {
    const { data } = await call("/api/auth/check-identity", { firstName, lastName, dob });
    return data.available !== false;
}

export async function apiLogin(email, password) {
    const res = await call("/api/auth/login", { email, password });
    if (!res.ok) {
        const msg = res.data?.detail?.message || "Incorrect email or password.";
        return { success: false, message: msg };
    }
    return { success: true, type: res.data.type, user: res.data.user };
}

export async function apiVerifyIdentity(verifMethod, value, phone) {
    const body = { verifMethod, phone };
    if (verifMethod === "bvn") body.bvn = value;
    else body.nin = value;
    const res = await call("/api/auth/verify-identity", body);
    if (!res.ok) {
        const detail = res.data?.detail || {};
        return { ok: false, field: detail.field || verifMethod, message: detail.message || "Verification failed" };
    }
    return { ok: true, verified: res.data.verified, skipped: res.data.skipped, message: res.data.message, name: res.data.name };
}

export async function apiCheckBankAccount(bankName, accountNumber) {
    const { data } = await call("/api/auth/check-bank-account", { bankName, accountNumber });
    return data.available !== false;
}

export function getOAuthUrl(platform) {
    return `${BASE}/api/oauth/${platform}/start`;
}

export async function apiRegisterCreator(form, socialConnected) {
    const social_analytics = {};
    if (socialConnected) {
        for (const [key, data] of Object.entries(socialConnected)) {
            if (data) social_analytics[key] = data;
        }
    }
    const res = await call("/api/auth/register/creator", {
        firstName:       form.firstName,
        middleName:      form.middleName || null,
        lastName:        form.lastName,
        email:           form.email,
        phone:           form.phone,
        dob:             form.dob,
        state:           form.state,
        verifMethod:     form.verifMethod,
        bvn:             form.verifMethod === "bvn" ? form.bvn : null,
        nin:             form.verifMethod === "nin" ? form.nin : null,
        bankName:        form.bankName,
        accountNumber:   form.accountNumber,
        niche:           form.niche,
        tiktok:          form.tiktok    || null,
        instagram:       form.instagram || null,
        youtube:         form.youtube   || null,
        twitter:         form.twitter   || null,
        social_analytics: Object.keys(social_analytics).length ? social_analytics : null,
    });

    if (!res.ok) {
        const detail = res.data?.detail || {};
        return { success: false, field: detail.field || null, message: detail.message || "Registration failed. Please try again." };
    }
    return { success: true, message: res.data.message };
}

export async function apiRegisterBrand(form) {
    const res = await call("/api/auth/register/brand", {
        brandName:    form.brandName,
        industry:     form.industry,
        website:      form.website      || null,
        socialHandle: form.socialHandle || null,
        rcNumber:     form.rcNumber,
        tin:          form.tin,
        address:      form.address,
        companySize:  form.companySize,
        contactName:  form.contactName,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone,
        contactRole:  form.contactRole,
        idType:       form.idType,
    });

    if (!res.ok) {
        const detail = res.data?.detail || {};
        return { success: false, field: detail.field || null, message: detail.message || "Registration failed. Please try again." };
    }
    return { success: true, message: res.data.message };
}
