"""Seed ``pr_rewardcatalog`` with SKUs from ``seed/rewardcatalog.json``.

Idempotent: matches by ``pr_name``; updates if exists.

Usage:
    python scripts/seed_rewardcatalog.py
"""
from __future__ import annotations

from _common import acquire_token, die, dv_request, load_env, load_json, log

ENTITY_SET = "pr_rewardcatalogs"


def find_by_name(env, token, name: str):
    safe = name.replace("'", "''")
    r = dv_request(
        "GET",
        env,
        token,
        f"{ENTITY_SET}?$select=pr_rewardcatalogid,pr_name&$filter=pr_name eq '{safe}'",
    )
    if r.status_code != 200:
        die(f"query failed: {r.status_code} {r.text[:300]}")
    return (r.json().get("value") or [None])[0]


def upsert(env, token, sku: dict) -> None:
    body = {
        "pr_name": sku["name"],
        "pr_valueusd": sku["valueUSD"],
        "pr_description": sku.get("description"),
        "pr_imageurl": sku.get("imageUrl"),
        "pr_active": bool(sku.get("active", True)),
    }
    existing = find_by_name(env, token, sku["name"])
    if existing:
        rid = existing["pr_rewardcatalogid"]
        r = dv_request("PATCH", env, token, f"{ENTITY_SET}({rid})", json=body)
        if r.status_code not in (200, 204):
            die(f"update {sku['name']} failed: {r.status_code} {r.text[:300]}")
        log(f"updated {sku['name']}")
    else:
        r = dv_request("POST", env, token, ENTITY_SET, json=body)
        if r.status_code not in (200, 201, 204):
            die(f"insert {sku['name']} failed: {r.status_code} {r.text[:300]}")
        log(f"inserted {sku['name']}")


def main() -> int:
    env = load_env()
    skus = load_json("seed/rewardcatalog.json")
    token = acquire_token(env)
    for sku in skus:
        upsert(env, token, sku)
    log(f"reward catalog seeded ({len(skus)} SKUs).")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
