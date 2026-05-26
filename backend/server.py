"""ViewPay Africa — FastAPI backend with MongoDB + email."""
from __future__ import annotations

import os
from datetime import datetime, timezone
from typing import Any, Dict

import bcrypt

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pymongo.errors import DuplicateKeyError, ConfigurationError, ServerSelectionTimeoutError

from database import get_db, init_indexes
from models import (
    CreatorRegistration, BrandRegistration,
    CheckEmailRequest, CheckPhoneRequest, CheckIdentityRequest,
    VerifyIdentityRequest, CheckBankRequest,
    LoginRequest,
)
from email_service import send_creator_welcome, send_brand_welcome
from verification import verify_bvn, verify_nin, hash_id
from oauth_routes import router as oauth_router

load_dotenv()

app = FastAPI(title="ViewPay Africa API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(oauth_router)


@app.on_event("startup")
async def startup() -> None:
    try:
        await init_indexes()
    except Exception as exc:
        print(f"[WARN] Could not reach MongoDB on startup: {exc}")


# ── Health ─────────────────────────────────────────────────────────────────────

@app.get("/api/")
async def root() -> dict[str, str]:
    return {"message": "ViewPay Africa API is running", "version": "1.0.0"}


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "viewpay-api"}


# ── Duplicate checks ───────────────────────────────────────────────────────────

def _db_error(exc: Exception) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail={"message": f"Database not reachable — please configure MONGODB_URL in backend/.env ({exc.__class__.__name__})"},
    )


@app.post("/api/auth/check-email")
async def check_email(body: CheckEmailRequest) -> dict[str, Any]:
    try:
        db = get_db()
        existing = await db.creators.find_one({"email": body.email.lower()}, {"_id": 1})
        return {"available": existing is None}
    except (ConfigurationError, ServerSelectionTimeoutError, RuntimeError) as exc:
        raise _db_error(exc)


@app.post("/api/auth/check-phone")
async def check_phone(body: CheckPhoneRequest) -> dict[str, Any]:
    try:
        db = get_db()
        existing = await db.creators.find_one({"phone": body.phone}, {"_id": 1})
        return {"available": existing is None}
    except (ConfigurationError, ServerSelectionTimeoutError, RuntimeError) as exc:
        raise _db_error(exc)


@app.post("/api/auth/check-identity")
async def check_identity(body: CheckIdentityRequest) -> dict[str, Any]:
    try:
        db = get_db()
        existing = await db.creators.find_one({
            "firstName_lower": body.firstName.strip().lower(),
            "lastName_lower":  body.lastName.strip().lower(),
            "dob":             body.dob,
        }, {"_id": 1})
        return {"available": existing is None}
    except (ConfigurationError, ServerSelectionTimeoutError, RuntimeError) as exc:
        raise _db_error(exc)


# ── Creator registration ───────────────────────────────────────────────────────

@app.post("/api/auth/register/creator", status_code=status.HTTP_201_CREATED)
async def register_creator(body: CreatorRegistration) -> dict[str, Any]:
    db = get_db()

    doc: dict[str, Any] = body.model_dump()
    doc["email"]          = doc["email"].lower()
    doc["firstName_lower"]= doc["firstName"].strip().lower()
    doc["lastName_lower"] = doc["lastName"].strip().lower()
    doc["status"]         = "pending"          # pending → approved → rejected
    doc["createdAt"]      = datetime.now(timezone.utc)

    # Hash BVN/NIN for uniqueness checks, then mask the display value
    if doc.get("bvn"):
        doc["bvn_hash"] = hash_id(doc["bvn"])
        doc["bvn"]      = "••••••••" + doc["bvn"][-3:]
    if doc.get("nin"):
        doc["nin_hash"] = hash_id(doc["nin"])
        doc["nin"]      = "•••••••" + doc["nin"][-4:]

    try:
        result = await db.creators.insert_one(doc)
    except (ConfigurationError, ServerSelectionTimeoutError, RuntimeError) as exc:
        raise _db_error(exc)
    except DuplicateKeyError as exc:
        detail = str(exc)
        if "email" in detail:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={"field": "email", "message": "An account with this email already exists. Please log in."},
            )
        if "phone" in detail:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={"field": "phone", "message": "An account with this phone number already exists."},
            )
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail={"message": str(exc)})

    # Fire welcome email (non-blocking best-effort)
    try:
        send_creator_welcome(body.model_dump())
    except Exception as exc:
        print(f"[EMAIL WARN] {exc}")

    return {
        "success": True,
        "id":      str(result.inserted_id),
        "message": "Application received. Check your email for confirmation.",
    }


# ── Brand registration ─────────────────────────────────────────────────────────

@app.post("/api/auth/register/brand", status_code=status.HTTP_201_CREATED)
async def register_brand(body: BrandRegistration) -> dict[str, Any]:
    db = get_db()

    doc: dict[str, Any] = body.model_dump()
    doc["contactEmail"] = doc["contactEmail"].lower()
    doc["status"]       = "pending"
    doc["createdAt"]    = datetime.now(timezone.utc)

    try:
        result = await db.brands.insert_one(doc)
    except (ConfigurationError, ServerSelectionTimeoutError, RuntimeError) as exc:
        raise _db_error(exc)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={"field": "contactEmail", "message": "An account with this email already exists."},
        )

    try:
        send_brand_welcome(body.model_dump())
    except Exception as exc:
        print(f"[EMAIL WARN] {exc}")

    return {
        "success": True,
        "id":      str(result.inserted_id),
        "message": "Brand application received. Our team will reach out within 24 hours.",
    }


# ── Identity verification (government API + uniqueness) ────────────────────────

@app.post("/api/auth/verify-identity")
async def verify_identity_endpoint(body: VerifyIdentityRequest) -> dict[str, Any]:
    try:
        db = get_db()
        if body.verifMethod == "bvn":
            if not body.bvn:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                    detail={"field": "bvn", "message": "BVN is required"})
            id_hash = hash_id(body.bvn)
            existing = await db.creators.find_one({"bvn_hash": id_hash}, {"_id": 1})
            if existing:
                raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                    detail={"field": "bvn", "message": "This BVN is already linked to an existing ViewPay account."})
            result = verify_bvn(body.bvn, body.phone)
        else:
            if not body.nin:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                    detail={"field": "nin", "message": "NIN is required"})
            id_hash = hash_id(body.nin)
            existing = await db.creators.find_one({"nin_hash": id_hash}, {"_id": 1})
            if existing:
                raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                    detail={"field": "nin", "message": "This NIN is already linked to an existing ViewPay account."})
            result = verify_nin(body.nin, body.phone)
    except (ConfigurationError, ServerSelectionTimeoutError, RuntimeError) as exc:
        raise _db_error(exc)

    if result.get("verified") is False:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
            detail={"field": body.verifMethod, "message": result.get("message", "Verification failed")})

    return {
        "verified": result.get("verified"),
        "skipped":  result.get("skipped", False),
        "message":  result.get("message", ""),
        "name":     result.get("name", ""),
    }


# ── Login ──────────────────────────────────────────────────────────────────────

_INVALID_CREDS = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail={"message": "Incorrect email or password."},
)

@app.post("/api/auth/login")
async def login(body: LoginRequest) -> dict[str, Any]:
    email = body.email.lower()
    pw    = body.password

    try:
        db = get_db()

        # Check creators first
        creator = await db.creators.find_one({"email": email})
        if creator:
            pw_hash = creator.get("password_hash", "")
            if not pw_hash or not bcrypt.checkpw(pw.encode(), pw_hash.encode()):
                raise _INVALID_CREDS
            analytics = creator.get("social_analytics") or {}
            return {
                "success": True,
                "type":    "creator",
                "user": {
                    "firstName":       creator.get("firstName", ""),
                    "lastName":        creator.get("lastName", ""),
                    "email":           creator.get("email", ""),
                    "phone":           creator.get("phone", ""),
                    "niche":           creator.get("niche", ""),
                    "state":           creator.get("state", ""),
                    "bankName":        creator.get("bankName", ""),
                    "status":          creator.get("status", "pending"),
                    "tiktok":          creator.get("tiktok"),
                    "instagram":       creator.get("instagram"),
                    "youtube":         creator.get("youtube"),
                    "twitter":         creator.get("twitter"),
                    "social_analytics": analytics,
                },
            }

        # Check brands
        brand = await db.brands.find_one({"contactEmail": email})
        if brand:
            pw_hash = brand.get("password_hash", "")
            if not pw_hash or not bcrypt.checkpw(pw.encode(), pw_hash.encode()):
                raise _INVALID_CREDS
            return {
                "success": True,
                "type":    "brand",
                "user": {
                    "brandName":   brand.get("brandName", ""),
                    "industry":    brand.get("industry", ""),
                    "email":       brand.get("contactEmail", ""),
                    "contactName": brand.get("contactName", ""),
                    "contactRole": brand.get("contactRole", ""),
                    "companySize": brand.get("companySize", ""),
                    "website":     brand.get("website", ""),
                    "status":      brand.get("status", "pending"),
                },
            }

        raise _INVALID_CREDS

    except HTTPException:
        raise
    except (ConfigurationError, ServerSelectionTimeoutError, RuntimeError) as exc:
        raise _db_error(exc)


# ── Bank account uniqueness check ──────────────────────────────────────────────

@app.post("/api/auth/check-bank-account")
async def check_bank_account(body: CheckBankRequest) -> dict[str, Any]:
    try:
        db = get_db()
        existing = await db.creators.find_one(
            {"bankName": body.bankName, "accountNumber": body.accountNumber},
            {"_id": 1},
        )
        return {"available": existing is None}
    except (ConfigurationError, ServerSelectionTimeoutError, RuntimeError) as exc:
        raise _db_error(exc)
