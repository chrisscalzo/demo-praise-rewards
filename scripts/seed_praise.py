"""Seed historical praise records from ``seed/praise.json``.

Resolves placeholder user tokens to real ``systemuser`` GUIDs.

Supported user tokens:
- ``USER_n``: index into enabled users.
- ``USER_MANAGER_n``: legacy alias of ``USER_n`` (preserved behavior).
- ``EMAIL:user@contoso.com``: exact user by internal email.
- ``MANAGER_OF:user@contoso.com``: manager of exact user by internal email.

Reward names are resolved by ``pr_name``.

Usage:
    python scripts/seed_praise.py
    python scripts/seed_praise.py --idempotent
"""
from __future__ import annotations

import argparse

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


def _odata_escape(value: str) -> str:
    return value.replace("'", "''")


def fetch_users(env, token, top: int = 25) -> list[dict]:
    r = dv_request(
        "GET",
        env,
        token,
        "systemusers?$select=systemuserid,fullname,internalemailaddress,isdisabled,_parentsystemuserid_value"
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


def _parse_index(token_str: str, prefix: str) -> int:
    suffix = token_str[len(prefix):]
    digits = "".join(c for c in suffix if c.isdigit())
    return int(digits) if digits else 0


def build_user_indexes(users: list[dict]) -> tuple[dict[str, dict], dict[str, dict]]:
    by_email = {
        (u.get("internalemailaddress") or "").strip().lower(): u
        for u in users
        if u.get("internalemailaddress")
    }
    by_id = {u["systemuserid"]: u for u in users if u.get("systemuserid")}
    return by_email, by_id


def resolve_user(
    token_str: str | None,
    users: list[dict],
    by_email: dict[str, dict],
    by_id: dict[str, dict],
) -> str | None:
    if not token_str:
        return None
    token = token_str.strip()
    token_upper = token.upper()

    if token_upper.startswith("EMAIL:"):
        email = token.split(":", 1)[1].strip().lower()
        return by_email.get(email, {}).get("systemuserid")

    if token_upper.startswith("MANAGER_OF:"):
        email = token.split(":", 1)[1].strip().lower()
        user = by_email.get(email)
        if not user:
            return None
        manager_id = user.get("_parentsystemuserid_value")
        if manager_id and manager_id in by_id:
            return manager_id
        return manager_id or None

    if token.startswith("USER_MANAGER_") and users:
        # Preserve legacy behavior: USER_MANAGER_n resolves exactly like USER_n.
        idx = _parse_index(token, "USER_MANAGER_") % len(users)
        return users[idx]["systemuserid"]

    if token.startswith("USER_") and users:
        idx = _parse_index(token, "USER_") % len(users)
        return users[idx]["systemuserid"]

    # Allow direct GUID binding when needed.
    if token.count("-") == 4 and len(token) == 36:
        return token

    return None


def praise_exists(
    env,
    token,
    rec: dict,
    sender: str,
    recipient: str,
) -> bool:
    message = _odata_escape(rec["message"])
    period = _odata_escape(rec["period"])
    status = STATUS_MAP[rec["status"]]
    reward_value = rec.get("rewardValueUSD") or 0
    category = CATEGORY_MAP[rec["category"]]

    query = (
        f"{PRAISE_SET}?$select=pr_praiseid&$top=1"
        f"&$filter=pr_message eq '{message}'"
        f" and pr_period eq '{period}'"
        f" and pr_status eq {status}"
        f" and pr_category eq {category}"
        f" and pr_rewardvaluesnapshotusd eq {reward_value}"
        f" and _pr_senderid_value eq {sender}"
        f" and _pr_recipientid_value eq {recipient}"
    )
    r = dv_request("GET", env, token, query)
    if r.status_code != 200:
        die(f"idempotent lookup failed: {r.status_code} {r.text[:400]}")
    return bool(r.json().get("value"))


def insert_praise(
    env,
    token,
    rec: dict,
    users: list[dict],
    rewards: dict[str, str],
    by_email: dict[str, dict],
    by_id: dict[str, dict],
    idempotent: bool,
) -> bool:
    sender = resolve_user(rec["senderPlaceholder"], users, by_email, by_id)
    recipient = resolve_user(rec["recipientPlaceholder"], users, by_email, by_id)
    approver = resolve_user(rec.get("approverPlaceholder"), users, by_email, by_id)
    if not sender or not recipient:
        log(f"  skip rec — could not resolve users: {rec.get('senderPlaceholder')} / {rec.get('recipientPlaceholder')}")
        return False
    if sender == recipient and len(users) > 1:
        # nudge to next user
        idx = next(i for i, u in enumerate(users) if u["systemuserid"] == recipient)
        recipient = users[(idx + 1) % len(users)]["systemuserid"]

    if idempotent and praise_exists(env, token, rec, sender, recipient):
        return False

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
    return True


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Seed Dataverse praise records.")
    parser.add_argument(
        "--idempotent",
        action="store_true",
        help="Skip records that already exist by deterministic match key.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    env = load_env()
    records = load_json("seed/praise.json")
    token = acquire_token(env)
    users = fetch_users(env, token, top=25)
    if not users:
        die("no enabled systemusers found — cannot seed.")
    by_email, by_id = build_user_indexes(users)
    rewards = fetch_rewards(env, token)
    log(f"resolved {len(users)} systemusers ({len(by_email)} with email), {len(rewards)} rewards.")
    inserted = 0
    skipped = 0
    for i, rec in enumerate(records):
        did_insert = insert_praise(
            env,
            token,
            rec,
            users,
            rewards,
            by_email,
            by_id,
            idempotent=args.idempotent,
        )
        if did_insert:
            inserted += 1
        else:
            skipped += 1
        if (i + 1) % 10 == 0:
            log(f"  processed {i+1}/{len(records)} (inserted={inserted}, skipped={skipped})")
    mode = "idempotent" if args.idempotent else "normal"
    log(f"praise seed complete ({mode} mode; inserted={inserted}, skipped={skipped}, total={len(records)}).")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
