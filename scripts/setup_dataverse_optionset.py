"""Create the global option set ``pr_praisecategory`` in Dataverse.

Idempotent: if it already exists, no-op.

Usage:
    python scripts/setup_dataverse_optionset.py
"""
from __future__ import annotations

from _common import (
    PUBLISHER_PREFIX,
    acquire_token,
    die,
    dv_request,
    load_env,
    load_json,
    log,
)

OPTIONSET_NAME = f"{PUBLISHER_PREFIX}praisecategory"


def main() -> int:
    env = load_env()
    spec = load_json("schema/optionset.pr_praisecategory.json")
    token = acquire_token(env)

    # Check if exists
    r = dv_request(
        "GET",
        env,
        token,
        f"GlobalOptionSetDefinitions(Name='{OPTIONSET_NAME}')",
    )
    if r.status_code == 200:
        log(f"global option set '{OPTIONSET_NAME}' already exists — skipping create.")
        return 0
    if r.status_code != 404:
        die(f"unexpected status {r.status_code}: {r.text[:500]}")

    body = {
        "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
        "Name": OPTIONSET_NAME,
        "DisplayName": _label(spec["displayName"]),
        "Description": _label(spec["description"]),
        "OptionSetType": "Picklist",
        "IsGlobal": True,
        "Options": [
            {
                "Value": opt["value"],
                "Label": _label(opt["label"]),
            }
            for opt in spec["options"]
        ],
    }
    r = dv_request("POST", env, token, "GlobalOptionSetDefinitions", json=body)
    if r.status_code not in (200, 201, 204):
        die(f"create failed: {r.status_code} {r.text[:500]}")
    log(f"created global option set '{OPTIONSET_NAME}' with {len(spec['options'])} options.")
    return 0


def _label(text: str) -> dict:
    return {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        "LocalizedLabels": [
            {
                "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
                "Label": text,
                "LanguageCode": 1033,
            }
        ],
    }


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
