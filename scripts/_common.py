"""Shared helpers for Dataverse setup/seed scripts.

Auth: MSAL device-code flow against the Dataverse instance, per Chris's standard.
No secrets stored — interactive each run.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Any

import requests
from dotenv import load_dotenv

try:
    import msal  # type: ignore
except ImportError:  # pragma: no cover
    msal = None  # type: ignore


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DATAVERSE_URL = "https://orga8554bcf.crm.dynamics.com/"
DEFAULT_TENANT = "2540c676-79f2-4c66-894b-0a60644507f0"
# App registration created for Demo-PP-D365CE tenant.
PUBLIC_CLIENT_ID = "57c585fe-a4cf-4c42-afdf-a3578628d6ac"
PUBLISHER_PREFIX = "pr_"


def _getenv(key: str, default: str) -> str:
    """Check both bare and VITE_-prefixed env vars; bare wins if both set."""
    return os.getenv(key) or os.getenv(f"VITE_{key}") or default


def load_env() -> dict[str, str]:
    load_dotenv(REPO_ROOT / ".env.local", override=False)
    load_dotenv(REPO_ROOT / ".env", override=False)
    return {
        "dataverse_url": _getenv("DATAVERSE_URL", DEFAULT_DATAVERSE_URL).rstrip("/") + "/",
        "tenant_id": _getenv("TENANT_ID", DEFAULT_TENANT),
        "client_id": _getenv("CLIENT_ID", PUBLIC_CLIENT_ID),
    }


def acquire_token(env: dict[str, str]) -> str:
    """Return a Dataverse access token.

    Priority:
    1. DV_ACCESS_TOKEN env var (pre-acquired, e.g. via ``az account get-access-token``).
    2. MSAL device-code flow (interactive, requires a browser).
    """
    pre = os.getenv("DV_ACCESS_TOKEN")
    if pre:
        log("using pre-acquired token from DV_ACCESS_TOKEN")
        return pre

    if msal is None:
        raise RuntimeError("msal not installed. pip install -r scripts/requirements.txt")
    authority = f"https://login.microsoftonline.com/{env['tenant_id']}"
    scope = [f"{env['dataverse_url']}.default"]
    app = msal.PublicClientApplication(env["client_id"], authority=authority)
    flow = app.initiate_device_flow(scopes=scope)
    if "user_code" not in flow:
        raise RuntimeError(f"Device flow failed: {flow}")
    print(flow["message"], flush=True)
    result = app.acquire_token_by_device_flow(flow)
    if "access_token" not in result:
        raise RuntimeError(f"Auth failed: {result.get('error_description', result)}")
    return result["access_token"]


def dv_headers(token: str) -> dict[str, str]:
    return {
        "Authorization": f"Bearer {token}",
        "Accept": "application/json",
        "OData-MaxVersion": "4.0",
        "OData-Version": "4.0",
        "Content-Type": "application/json; charset=utf-8",
        "Prefer": "return=representation",
    }


def dv_request(method: str, env: dict[str, str], token: str, path: str, **kwargs: Any) -> requests.Response:
    url = f"{env['dataverse_url']}api/data/v9.2/{path.lstrip('/')}"
    headers = dv_headers(token)
    headers.update(kwargs.pop("headers", {}))
    return requests.request(method, url, headers=headers, timeout=120, **kwargs)


def load_json(relative_path: str) -> Any:
    return json.loads((REPO_ROOT / relative_path).read_text(encoding="utf-8"))


def log(msg: str) -> None:
    print(f"[pr] {msg}", flush=True)


def die(msg: str, code: int = 1) -> None:
    print(f"[pr][error] {msg}", file=sys.stderr, flush=True)
    sys.exit(code)
