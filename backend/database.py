from __future__ import annotations
import os
from typing import Optional
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "")
DB_NAME = "viewpay_africa"

_client: Optional[AsyncIOMotorClient] = None


def get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        if not MONGODB_URL:
            raise RuntimeError(
                "MONGODB_URL is not set. "
                "Add it to backend/.env — see .env.example for details."
            )
        _client = AsyncIOMotorClient(MONGODB_URL)
    return _client


def get_db():
    return get_client()[DB_NAME]


async def init_indexes() -> None:
    """Create unique indexes on first startup."""
    db = get_db()
    # Personal uniqueness
    await db.creators.create_index("email",    unique=True)
    await db.creators.create_index("phone",    unique=True)
    # Government ID uniqueness (stored as HMAC hash, never raw)
    await db.creators.create_index("bvn_hash", unique=True, sparse=True)
    await db.creators.create_index("nin_hash", unique=True, sparse=True)
    # Bank account uniqueness per account
    await db.creators.create_index(
        [("bankName", 1), ("accountNumber", 1)],
        unique=True,
        name="bank_account_unique",
    )
    await db.brands.create_index("contactEmail", unique=True)
    print("[DB] Indexes ensured.")
