"""Seed ~50 historical praise records from ``seed/praise.json``.

Resolves placeholder user tokens (USER_n / USER_MANAGER_n) to real
``systemuser`` GUIDs by querying the top N enabled internal users
and rotating through them. Reward names are resolved by ``pr_name``.

Usage:
    python scripts/seed_praise.py
"""
from __future__ import annotations

from datetime import datetime
from typing import Iterable

from _common import acquire_token, die, dv_request, load_env, load_json, log

PRAISE_SET = "pr_praises"
REWARD_SET = "pr_rewardcatalogs"

CATEGORY_MAP = {
    "Teamwork": 100000000,
    "Store Innovation": 100000001,
    "Guest Experience": 100000002,
    "Leadership": 100000003,
    "Goes the Extra Mile": 100000004,
    "Brand Ambassador": 100000005,
}

STATUS_MAP = {
    "pending": 100000000,
    "approved": 100000001,
    "auto-approved": 100000002,
    "rejected": 100000003,
    "delivered": 100000004,
}


def fetch_users(env, token, top: int = 25) -> list[dict]:
    r = dv_request(
        "GET",
        env,
        token,
        "systemusers?$select=systemuserid,fullname,internalemailaddress,isdisabled"
        "&$filter=isdisabled eq false and accessmode eq 0"
        f"&$top={top}",
    )
    if r.status_code != 200:
        die(f"systemuser query failed: {r.status_code} {r.text[:300]}")
    return [u for u in r.json().get("value", []) if u.get("systemuserid")]


def fetch_rewards(env, token) -> dict[str, str]:
    r = dv_request(
        "GET", env, token, f"{REWARD_SET}?$select=pr_rewardcatalogid,pr_name"
    )
    if r.status_code != 200:
        die(f"reward query failed: {r.status_code} {r.text[:300]}")
    return {row["pr_name"]: row["pr_rewardcatalogid"] for row in r.json().get("value", [])}


def resolve_user(token_str: str | None, users: list[dict]) -> str | None:
    if not token_str:
        return None
    # USER_n or USER_MANAGER_n -> deterministic index into users list
    parts = token_str.replace("USER_MANAGER_", "M").replace("USER_", "U")
    digits = "".join(c for c in parts if c.isdigit())
    idx = int(digits) if digits else 0
    if "MANAGER" in token_str:
        idx = idx % max(1, len(users))
    else:
        idx = idx % max(1, len(users))
    return users[idx]["systemuserid"] if users else None


def insert_praise(env, token, rec: dict, users: list[dict], rewards: dict[str, str]) -> None:
    sender = resolve_user(rec["senderPlaceholder"], users)
    recipient = resolve_user(rec["recipientPlaceholder"], users)
    approver = resolve_user(rec.get("approverPlaceholder"), users)
    if not sender or not recipient:
        log(f"  skip rec — could not resolve users: {rec.get('senderPlaceholder')} / {rec.get('recipientPlaceholder')}")
        return
    if sender == recipient and len(users) > 1:
        # nudge to next user
        idx = next(i for i, u in enumerate(users) if u["systemuserid"] == recipient)
        recipient = users[(idx + 1) % len(users)]["systemuserid"]

    body: dict = {
        "pr_name": f"Praise {rec['createdOn'][:10]}",
        "pr_message": rec["message"],
        "pr_category": CATEGORY_MAP[rec["category"]],
        "pr_status": STATUS_MAP[rec["status"]],
        "pr_period": rec["period"],
        "pr_rewardvaluesnapshotusd": rec.get("rewardValueUSD") or 0,
        "pr_senderid@odata.bind": f"/systemusers({sender})",
        "pr_recipientid@odata.bind": f"/systemusers({recipient})",
        "overriddencreatedon": rec["createdOn"],
    }
    if approver:
        body["pr_approverid@odata.bind"] = f"/systemusers({approver})"
    if rec.get("rewardName") and rec["rewardName"] in rewards:
        body["pr_rewardid@odata.bind"] = f"/{REWARD_SET}({rewards[rec['rewardName']]})"

    r = dv_request("POST", env, token, PRAISE_SET, json=body)
    if r.status_code not in (200, 201, 204):
        die(f"insert praise failed: {r.status_code} {r.text[:400]}")


def main() -> int:
    env = load_env()
    records = load_json("seed/praise.json")
    token = acquire_token(env)
    users = fetch_users(env, token, top=25)
    if not users:
        die("no enabled systemusers found — cannot seed.")
    rewards = fetch_rewards(env, token)
    log(f"resolved {len(users)} systemusers, {len(rewards)} rewards.")
    for i, rec in enumerate(records):
        insert_praise(env, token, rec, users, rewards)
        if (i + 1) % 10 == 0:
            log(f"  inserted {i+1}/{len(records)}")
    log(f"praise seed complete ({len(records)} records).")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
