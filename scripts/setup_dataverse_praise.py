"""Create the ``pr_praise`` table + attributes + lookups in Dataverse.

Idempotent: skips entity create if exists; adds missing attributes/lookups.

Usage:
    python scripts/setup_dataverse_praise.py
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
from setup_dataverse_rewardcatalog import (
    add_attribute,
    attribute_exists,
    entity_exists,
    label,
)

ENTITY = "pr_praise"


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
        "HasNotes": True,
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


def _load_global_optionset_options(name: str) -> list[dict]:
    """Load option values from the schema JSON for the named global option set."""
    spec = load_json("schema/optionset.pr_praisecategory.json")
    if spec.get("name") == name:
        return spec["options"]
    die(f"no schema JSON found for global option set '{name}'")
    return []


def add_picklist(env, token, entity: str, attr: dict) -> None:
    if attribute_exists(env, token, entity, attr["logicalName"]):
        log(f"  picklist {attr['logicalName']} exists, skip")
        return
    if "globalOptionSet" in attr:
        # The /Attributes endpoint does not support global option set binding.
        # Create a local option set with the same values — functionally identical
        # since the UI and seed scripts reference numeric codes directly.
        options = _load_global_optionset_options(attr["globalOptionSet"])
        body = {
            "@odata.type": "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
            "SchemaName": attr["logicalName"],
            "LogicalName": attr["logicalName"],
            "DisplayName": label(attr["displayName"]),
            "RequiredLevel": {"Value": "ApplicationRequired" if attr.get("required") else "None"},
            "OptionSet": {
                "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
                "OptionSetType": "Picklist",
                "IsGlobal": False,
                "Options": [{"Value": o["value"], "Label": label(o["label"])} for o in options],
            },
        }
    else:
        body = {
            "@odata.type": "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
            "SchemaName": attr["logicalName"],
            "LogicalName": attr["logicalName"],
            "DisplayName": label(attr["displayName"]),
            "RequiredLevel": {"Value": "ApplicationRequired" if attr.get("required") else "None"},
            "OptionSet": {
                "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
                "OptionSetType": "Picklist",
                "IsGlobal": False,
                "Options": [
                    {"Value": o["value"], "Label": label(o["label"])} for o in attr["options"]
                ],
            },
            "DefaultFormValue": attr.get("default"),
        }
    r = dv_request(
        "POST", env, token, f"EntityDefinitions(LogicalName='{entity}')/Attributes", json=body
    )
    if r.status_code not in (200, 201, 204):
        die(f"  picklist {attr['logicalName']} failed: {r.status_code} {r.text[:500]}")
    log(f"  added picklist {attr['logicalName']}")


def add_lookup(env, token, entity: str, lookup: dict) -> None:
    name = lookup["logicalName"]
    if attribute_exists(env, token, entity, name):
        log(f"  lookup {name} exists, skip")
        return
    target = lookup["targetEntity"]
    referenced_pk = "systemuserid" if target == "systemuser" else f"{target}id"
    schema_relationship = f"{PUBLISHER_PREFIX}{entity}_{name}"[:64]
    body = {
        "@odata.type": "Microsoft.Dynamics.CRM.OneToManyRelationshipMetadata",
        "SchemaName": schema_relationship,
        "ReferencedEntity": target,
        "ReferencingEntity": entity,
        "ReferencedAttribute": referenced_pk,
        "Lookup": {
            "@odata.type": "Microsoft.Dynamics.CRM.LookupAttributeMetadata",
            "SchemaName": name,
            "LogicalName": name,
            "DisplayName": label(lookup["displayName"]),
            "RequiredLevel": {
                "Value": "ApplicationRequired" if lookup.get("required") else "None"
            },
        },
        "AssociatedMenuConfiguration": {
            "Behavior": "UseCollectionName",
            "Group": "Details",
            "Order": 10000,
        },
        "CascadeConfiguration": {
            "Assign": "NoCascade",
            "Delete": "RemoveLink",
            "Merge": "NoCascade",
            "Reparent": "NoCascade",
            "Share": "NoCascade",
            "Unshare": "NoCascade",
        },
    }
    r = dv_request("POST", env, token, "RelationshipDefinitions", json=body)
    if r.status_code not in (200, 201, 204):
        die(f"  lookup {name} -> {target} failed: {r.status_code} {r.text[:500]}")
    log(f"  added lookup {name} -> {target}")


def main() -> int:
    env = load_env()
    spec = load_json("schema/table.pr_praise.json")
    token = acquire_token(env)

    if entity_exists(env, token, ENTITY):
        log(f"entity {ENTITY} exists — will ensure attributes.")
    else:
        create_entity(env, token, spec)

    for attr in spec["attributes"]:
        if attr["type"] == "Picklist":
            add_picklist(env, token, ENTITY, attr)
        else:
            add_attribute(env, token, ENTITY, attr)

    for lookup in spec["lookups"]:
        add_lookup(env, token, ENTITY, lookup)

    log(f"{ENTITY} setup complete.")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
