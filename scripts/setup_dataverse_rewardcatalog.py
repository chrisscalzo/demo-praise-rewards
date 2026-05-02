"""Create the ``pr_rewardcatalog`` table in Dataverse.

Idempotent: skips create if entity already exists; adds missing columns.

Usage:
    python scripts/setup_dataverse_rewardcatalog.py
"""
from __future__ import annotations

from _common import acquire_token, die, dv_request, load_env, load_json, log

ENTITY = "pr_rewardcatalog"


def label(text: str) -> dict:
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


def entity_exists(env, token, logical_name: str) -> bool:
    r = dv_request(
        "GET",
        env,
        token,
        f"EntityDefinitions(LogicalName='{logical_name}')?$select=LogicalName",
    )
    return r.status_code == 200


def attribute_exists(env, token, entity: str, attr: str) -> bool:
    r = dv_request(
        "GET",
        env,
        token,
        f"EntityDefinitions(LogicalName='{entity}')/Attributes(LogicalName='{attr}')?$select=LogicalName",
    )
    return r.status_code == 200


def create_entity(env, token, spec) -> None:
    primary = spec["primaryNameAttribute"]
    body = {
        "@odata.type": "Microsoft.Dynamics.CRM.EntityMetadata",
        "SchemaName": spec["logicalName"],
        "DisplayName": label(spec["displayName"]),
        "DisplayCollectionName": label(spec["displayCollectionName"]),
        "Description": label(spec["description"]),
        "EntitySetName": f"{spec['logicalName']}s",
        "OwnershipType": "UserOwned",
        "HasActivities": False,
        "HasNotes": False,
        "IsActivity": False,
        "Attributes": [
            {
                "@odata.type": "Microsoft.Dynamics.CRM.StringAttributeMetadata",
                "SchemaName": primary["logicalName"],
                "DisplayName": label(primary["displayName"]),
                "MaxLength": primary["maxLength"],
                "RequiredLevel": {"Value": "ApplicationRequired"},
                "FormatName": {"Value": "Text"},
                "IsPrimaryName": True,
            }
        ],
    }
    r = dv_request("POST", env, token, "EntityDefinitions", json=body)
    if r.status_code not in (200, 201, 204):
        die(f"create entity failed: {r.status_code} {r.text[:800]}")
    log(f"created entity {spec['logicalName']}")


def add_attribute(env, token, entity: str, attr: dict) -> None:
    if attribute_exists(env, token, entity, attr["logicalName"]):
        log(f"  attr {attr['logicalName']} exists, skip")
        return
    common = {
        "SchemaName": attr["logicalName"],
        "LogicalName": attr["logicalName"],
        "DisplayName": label(attr["displayName"]),
        "RequiredLevel": {"Value": "ApplicationRequired" if attr.get("required") else "None"},
    }
    t = attr["type"]
    if t == "Money":
        body = {
            "@odata.type": "Microsoft.Dynamics.CRM.MoneyAttributeMetadata",
            **common,
            "MinValue": attr.get("min", 0),
            "MaxValue": attr.get("max", 1000000000),
            "Precision": attr.get("precision", 2),
            "PrecisionSource": 0,
        }
    elif t == "Memo":
        body = {
            "@odata.type": "Microsoft.Dynamics.CRM.MemoAttributeMetadata",
            **common,
            "MaxLength": attr.get("maxLength", 2000),
            "Format": "TextArea",
        }
    elif t == "String":
        body = {
            "@odata.type": "Microsoft.Dynamics.CRM.StringAttributeMetadata",
            **common,
            "MaxLength": attr.get("maxLength", 200),
            "FormatName": {"Value": attr.get("format", "Text")},
        }
    elif t == "Boolean":
        body = {
            "@odata.type": "Microsoft.Dynamics.CRM.BooleanAttributeMetadata",
            **common,
            "DefaultValue": bool(attr.get("default", False)),
            "OptionSet": {
                "@odata.type": "Microsoft.Dynamics.CRM.BooleanOptionSetMetadata",
                "TrueOption": {"Value": 1, "Label": label("Yes")},
                "FalseOption": {"Value": 0, "Label": label("No")},
            },
        }
    else:
        die(f"unsupported attr type: {t}")
    r = dv_request(
        "POST", env, token, f"EntityDefinitions(LogicalName='{entity}')/Attributes", json=body
    )
    if r.status_code not in (200, 201, 204):
        die(f"  add attr {attr['logicalName']} failed: {r.status_code} {r.text[:500]}")
    log(f"  added attr {attr['logicalName']}")


def main() -> int:
    env = load_env()
    spec = load_json("schema/table.pr_rewardcatalog.json")
    token = acquire_token(env)

    if entity_exists(env, token, ENTITY):
        log(f"entity {ENTITY} exists — will ensure attributes.")
    else:
        create_entity(env, token, spec)

    for attr in spec["attributes"]:
        add_attribute(env, token, ENTITY, attr)

    log(f"{ENTITY} setup complete.")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
