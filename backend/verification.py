"""Government identity verification via Dojah (dojah.io)."""
from __future__ import annotations
import os
import hmac
import hashlib
import requests
from dotenv import load_dotenv

load_dotenv()

DOJAH_API_KEY = os.getenv("DOJAH_API_KEY", "")
DOJAH_APP_ID  = os.getenv("DOJAH_APP_ID", "")
DOJAH_ENV     = os.getenv("DOJAH_ENV", "sandbox")   # "sandbox" | "production"
HASH_PEPPER   = os.getenv("HASH_PEPPER", "viewpay-id-v1")

BASE = "https://sandbox.dojah.io" if DOJAH_ENV == "sandbox" else "https://api.dojah.io"

_CONFIGURED = bool(DOJAH_API_KEY and DOJAH_APP_ID)


def _headers() -> dict:
    return {
        "Authorization": DOJAH_API_KEY,
        "AppId":         DOJAH_APP_ID,
        "Content-Type":  "application/json",
    }


def hash_id(value: str) -> str:
    """One-way hash for BVN/NIN — stored instead of raw value."""
    return hmac.new(HASH_PEPPER.encode(), value.strip().encode(), hashlib.sha256).hexdigest()


def _normalize_phone(phone: str) -> str:
    """Reduce any Nigerian phone format to 10 digits (without leading 0)."""
    p = phone.strip().replace(" ", "").replace("-", "")
    if p.startswith("+234"):  p = p[4:]
    elif p.startswith("234") and len(p) >= 13: p = p[3:]
    elif p.startswith("0"):   p = p[1:]
    return p


def _phones_match(a: str, b: str) -> bool:
    return bool(a and b and _normalize_phone(a) == _normalize_phone(b))


# ── BVN ───────────────────────────────────────────────────────────────────────

def verify_bvn(bvn: str, phone: str) -> dict:
    """Return verified=True|False|None (None = service unavailable)."""
    if not _CONFIGURED:
        return {
            "verified": None,
            "skipped":  True,
            "message":  "Government verification not configured — proceeding without BVN check.",
        }
    try:
        r = requests.get(
            f"{BASE}/api/v1/kyc/bvn/advance",
            params={"bvn": bvn},
            headers=_headers(),
            timeout=12,
        )
        data = r.json()
        if not r.ok:
            err = data.get("error") or data.get("message") or "BVN lookup failed"
            return {"verified": False, "message": err}

        entity = data.get("entity", {})
        bvn_phone1 = entity.get("phoneNumber1", "")
        bvn_phone2 = entity.get("phoneNumber2", "")

        if not _phones_match(phone, bvn_phone1) and not _phones_match(phone, bvn_phone2):
            return {
                "verified": False,
                "message":  "Phone number does not match BVN records. "
                            "Please use the phone number registered with your BVN.",
            }

        name = f"{entity.get('firstName','')} {entity.get('lastName','')}".strip()
        return {"verified": True, "name": name}
    except requests.Timeout:
        return {"verified": None, "skipped": True, "message": "BVN verification timed out — proceeding."}
    except Exception as exc:
        return {"verified": None, "skipped": True, "message": f"BVN service error: {exc}"}


# ── NIN ───────────────────────────────────────────────────────────────────────

def verify_nin(nin: str, phone: str) -> dict:
    if not _CONFIGURED:
        return {
            "verified": None,
            "skipped":  True,
            "message":  "Government verification not configured — proceeding without NIN check.",
        }
    try:
        r = requests.get(
            f"{BASE}/api/v1/kyc/nin",
            params={"nin": nin},
            headers=_headers(),
            timeout=12,
        )
        data = r.json()
        if not r.ok:
            err = data.get("error") or data.get("message") or "NIN lookup failed"
            return {"verified": False, "message": err}

        entity = data.get("entity", {})
        nin_phone = entity.get("telephoneNo", "")

        if not _phones_match(phone, nin_phone):
            return {
                "verified": False,
                "message":  "Phone number does not match NIN records. "
                            "Please use the phone number registered with your NIN.",
            }

        name = f"{entity.get('firstName','')} {entity.get('surname','')}".strip()
        return {"verified": True, "name": name}
    except requests.Timeout:
        return {"verified": None, "skipped": True, "message": "NIN verification timed out — proceeding."}
    except Exception as exc:
        return {"verified": None, "skipped": True, "message": f"NIN service error: {exc}"}
