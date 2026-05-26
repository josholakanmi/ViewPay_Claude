"""
Seed two test accounts (creator + brand) directly into MongoDB.
Run from the backend/ directory:  python3 seed_test_accounts.py
"""
import os, sys
from datetime import datetime, timezone

import bcrypt
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "")
if not MONGODB_URL:
    sys.exit("❌  MONGODB_URL not set in .env")

DB_NAME = "viewpay_africa"

def _hash(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

client = MongoClient(MONGODB_URL, serverSelectionTimeoutMS=8000)
db = client[DB_NAME]

# ── Verify connection ──────────────────────────────────────────────────────────
try:
    client.admin.command("ping")
    print("✅  Connected to MongoDB Atlas")
except Exception as e:
    sys.exit(f"❌  Cannot reach MongoDB: {e}")

# ── Creator ────────────────────────────────────────────────────────────────────
CREATOR_EMAIL = "adaeze@viewpayafrica.com"
CREATOR_PW    = "Creator123!"

# Remove any stale copies (email, old test domains, phone)
db.creators.delete_many({"$or": [
    {"email": CREATOR_EMAIL},
    {"email": "creator@viewpay.test"},
    {"phone": "08012345678"},
]})

db.creators.insert_one({
    "firstName":       "Adaeze",
    "middleName":      "Chisom",
    "lastName":        "Okafor",
    "firstName_lower": "adaeze",
    "lastName_lower":  "okafor",
    "email":           CREATOR_EMAIL,
    "phone":           "08012345678",
    "dob":             "1998-05-15",
    "state":           "Lagos",
    "verifMethod":     "nin",
    "nin":             "•••••••1234",
    "bankName":        "Guaranty Trust Bank (GTBank)",
    "accountNumber":   "0123456789",
    "niche":           "Comedy & Skits",
    "tiktok":          "@adaeze_comedy",
    "instagram":       "@adaeze_official",
    "youtube":         None,
    "twitter":         "@adaeze_ng",
    "social_analytics": {
        "tiktok":    {"username": "@adaeze_comedy",   "followers": 24500, "videos": 87,   "manual": False},
        "instagram": {"username": "@adaeze_official", "followers": 12300, "manual": False},
        "twitter":   {"username": "@adaeze_ng",       "followers": 5200,  "tweets": 1430, "manual": False},
    },
    "status":          "approved",
    "password_hash":   _hash(CREATOR_PW),
    "createdAt":       datetime.now(timezone.utc),
})
print(f"✅  Creator  →  {CREATOR_EMAIL}  /  {CREATOR_PW}")

# Clean up any old .test emails too
db.creators.delete_one({"email": "creator@viewpay.test"})
db.brands.delete_one({"contactEmail": "brand@viewpay.test"})

# ── Brand ──────────────────────────────────────────────────────────────────────
BRAND_EMAIL = "testbrand@viewpayafrica.com"
BRAND_PW    = "Brand123!"

db.brands.delete_one({"contactEmail": BRAND_EMAIL})

db.brands.insert_one({
    "brandName":    "TestBrand Lagos",
    "industry":     "FMCG / Consumer Goods",
    "website":      "https://testbrand.ng",
    "socialHandle": "@testbrand_ng",
    "rcNumber":     "RC 1234567",
    "tin":          "12345678901",
    "address":      "15 Admiralty Way, Lekki Phase 1, Lagos",
    "companySize":  "51–200 employees",
    "contactName":  "Chidi Okeke",
    "contactEmail": BRAND_EMAIL,
    "contactPhone": "08098765432",
    "contactRole":  "Marketing Director",
    "idType":       "National Identity Number (NIN)",
    "status":       "approved",
    "password_hash": _hash(BRAND_PW),
    "createdAt":    datetime.now(timezone.utc),
})
print(f"✅  Brand    →  {BRAND_EMAIL}  /  {BRAND_PW}")

client.close()
print("\nDone. You can now log in at http://localhost:3000")
