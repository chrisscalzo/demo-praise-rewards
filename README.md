# 🏆 Praise & Rewards

**Peer recognition and rewards for frontline retail teams — built as a Power Apps Code App.**

> _"Recognize great work. Reward what matters."_

A full-featured demo app that lets managers and teammates send praise, attach optional monetary rewards, track approvals, and view team insights — all inside Microsoft Teams.

![Power Apps](https://img.shields.io/badge/Power%20Apps-Code%20App-742774?logo=powerapps)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)
![Fluent UI](https://img.shields.io/badge/Fluent%20UI-v9-0078D4?logo=microsoft)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)

---

## ✨ Features

| Screen | Description |
|--------|-------------|
| **For You** | Live feed of praise across the team with category badges and reward indicators |
| **Give Praise** | Send recognition to a colleague with a message, category, and optional reward |
| **My Praise** | View praise you've sent and received with tabbed navigation |
| **Insights** | Dashboard with KPIs, category distribution charts, and top-recognized leaderboard |
| **Approvals** | Manager view to approve/deny reward requests against a monthly budget |

### Highlights

- 🎯 **Real Dataverse backend** — reads/writes to `pr_praise` and `pr_rewardcatalog` tables
- 👤 **Automatic user identity** — uses `EqualUserId` filter (no WhoAmI or AAD lookup needed)
- 🏷️ **User name resolution** — caches display names from OData annotations + batch Dataverse lookups
- 💰 **Budget-aware rewards** — configurable monthly budget with auto-approve threshold
- 📊 **Team insights** — category breakdown, recognition trends, top contributors
- 🎨 **Fluent UI v9** — native Microsoft design language, dark/light theme support
- 🔄 **Demo fallback** — works offline with synthetic data for local development
- 📱 **Teams-ready** — includes a Teams app manifest for sidebar deployment

---

## 🏗️ Architecture

```
demo-praise-rewards/
├── src/
│   ├── dataverse.ts          # Dataverse SDK layer (generic CRUD + domain ops)
│   ├── dataClient.ts         # Facade: live Dataverse ↔ demo data fallback
│   ├── demoData.ts           # Synthetic data for local dev
│   ├── branding.ts           # App config (budget, thresholds, colors)
│   ├── App.tsx               # Root layout with tab navigation
│   ├── screens/
│   │   ├── Feed.tsx          # "For You" recognition feed
│   │   ├── GivePraise.tsx    # Praise composition form
│   │   ├── MyPraise.tsx      # Sent/received praise tabs
│   │   ├── Insights.tsx      # Analytics dashboard
│   │   └── Approvals.tsx     # Manager reward approvals
│   └── components/
│       └── PraiseCard.tsx    # Shared praise display card
├── schema/                   # Dataverse table & option set definitions
├── scripts/                  # Python: Dataverse table creation & data seeding
│   ├── _common.py            # Shared auth (MSAL device-code) & HTTP helpers
│   ├── requirements.txt      # msal, requests, python-dotenv
│   ├── setup_dataverse_optionset.py
│   ├── setup_dataverse_rewardcatalog.py
│   ├── setup_dataverse_praise.py
│   ├── seed_rewardcatalog.py # Upsert reward catalog SKUs
│   └── seed_praise.py        # Seed ~50 historical praise records
├── seed/                     # JSON data files for seeding
│   ├── rewardcatalog.json    # 8 reward SKUs ($10–$100)
│   └── praise.json           # ~50 praise records with user placeholders
├── infra/
│   └── provision.ps1         # Azure resource provisioning (idempotent)
├── config/
│   └── branding.json         # App name, budget, colors, thresholds
├── teams-app/                # Teams deployment package
│   ├── manifest.json
│   ├── color.png             # 192×192 app icon
│   ├── outline.png           # 32×32 outline icon
│   └── PraiseAndRewards.zip  # Ready-to-upload bundle
└── power.config.json         # Power Apps environment config
```

### Data Flow

```
React UI  →  dataClient.ts  →  dataverse.ts  →  Power Apps SDK (*WithOrganization)
                ↕                                       ↕
          demoData.ts                            Dataverse tables
         (fallback)                         (pr_praise, pr_rewardcatalog)
```

The `dataClient` layer tries live Dataverse first. If the SDK call fails (e.g., running locally without auth), it falls back to demo data seamlessly.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20+
- [Power Platform CLI (`pac`)](https://learn.microsoft.com/en-us/power-platform/developer/cli/introduction)
- A Power Platform environment with Dataverse enabled

### Install & Run

```bash
# Clone this repo
git clone https://github.com/<your-org>/demo-praise-rewards.git
cd demo-praise-rewards

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The Vite dev server starts at `http://localhost:3000`. In local mode, the app uses demo data automatically.

### Connect to Power Apps

To run against a real Power Apps environment:

1. Authenticate with the Power Platform CLI:
   ```bash
   pac auth create --environment <environment-url>
   ```

2. Open the **Play URL** printed in the terminal — this loads your local code inside the Power Apps runtime with live Dataverse access.

### Deploy

```bash
# Build and push to Power Apps
npm run build && pac code push
```

---

## 🗃️ Dataverse Schema

### `pr_praise` (Praise Records)

| Column | Type | Description |
|--------|------|-------------|
| `pr_praiseid` | GUID | Primary key |
| `pr_message` | String | Praise message text |
| `pr_senderid` | Lookup → systemuser | Who sent the praise |
| `pr_recipientid` | Lookup → systemuser | Who received it |
| `pr_category` | OptionSet | Category (Guest Experience, Teamwork, etc.) |
| `pr_rewardpoints` | Integer | Reward points attached (0 = no reward) |
| `pr_rewardname` | String | Name of the reward item |
| `pr_status` | OptionSet | pending / approved / denied |
| `createdon` | DateTime | When the praise was created |

### `pr_rewardcatalog` (Reward Items)

| Column | Type | Description |
|--------|------|-------------|
| `pr_rewardcatalogid` | GUID | Primary key |
| `pr_name` | String | Reward name |
| `pr_pointscost` | Integer | Cost in points |
| `pr_description` | String | Reward description |
| `pr_isactive` | Boolean | Whether this reward is available |

### Praise Categories (Option Set)

| Value | Label |
|-------|-------|
| 1 | Guest Experience |
| 2 | Teamwork |
| 3 | Problem Solving |
| 4 | Leadership |
| 5 | Safety |
| 6 | Going Above & Beyond |

---

## 🗄️ Dataverse Setup & Seeding

Python scripts in `scripts/` create tables, option sets, and seed data using the Dataverse Web API with MSAL device-code auth.

### Prerequisites

```bash
# Create a virtual environment (one time)
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux

pip install -r scripts/requirements.txt
```

### Create Tables (idempotent — safe to re-run)

Run in order:

```bash
python scripts/setup_dataverse_optionset.py       # Global option set: pr_praisecategory
python scripts/setup_dataverse_rewardcatalog.py    # Table: pr_rewardcatalog
python scripts/setup_dataverse_praise.py           # Table: pr_praise (with lookups)
```

Each script uses MSAL device-code flow — it will print a URL and code to authenticate in your browser.

### Seed Data

```bash
python scripts/seed_rewardcatalog.py   # Upsert 8 reward SKUs ($10–$100)
python scripts/seed_praise.py          # Insert ~50 praise records
python scripts/seed_praise.py --idempotent  # Safe re-run: skips already-seeded praise records
```

The praise seeder resolves `USER_n` placeholders to real `systemuser` GUIDs by querying enabled users in the environment.

Supported placeholder formats in `seed/praise.json`:

- `USER_n` → nth enabled user
- `USER_MANAGER_n` → legacy alias of `USER_n` (preserved for existing data)
- `EMAIL:user@contoso.com` → exact user by internal email
- `MANAGER_OF:user@contoso.com` → manager of that exact user

Example for persona-specific data:

- `"senderPlaceholder": "EMAIL:AllanD@M365x17959284.OnMicrosoft.com"`
- `"approverPlaceholder": "MANAGER_OF:AllanD@M365x17959284.OnMicrosoft.com"`

### Environment Variables (optional)

Scripts default to the demo environment. Override with a `.env.local` file or environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `DATAVERSE_URL` | `https://orga8554bcf.crm.dynamics.com/` | Dataverse instance URL |
| `TENANT_ID` | `2540c676-79f2-...` | Azure AD tenant ID |
| `CLIENT_ID` | `57c585fe-a4cf-...` | App registration client ID |
| `DV_ACCESS_TOKEN` | — | Pre-acquired token (skips device-code flow) |

---

## 🏢 Azure Infrastructure

`infra/provision.ps1` creates Azure resources (resource group, Static Web App, App Insights, app registration) idempotently:

```powershell
.\infra\provision.ps1           # Create resources
.\infra\provision.ps1 -DryRun   # Preview commands without executing
```

---

## 📦 Teams Deployment

A ready-to-upload Teams app package is included in `teams-app/`.

1. Upload `teams-app/PraiseAndRewards.zip` in the [Teams Admin Center](https://admin.teams.microsoft.com) → **Teams apps** → **Manage apps** → **Upload new app**
2. To pin it to users' sidebars: **Teams apps** → **Setup policies** → edit **Global** policy → add under **Pinned apps**

> **Note:** In the Teams _web_ client, a "This app may have issues" interstitial may appear for custom Power Apps tabs. The desktop and mobile clients load without this prompt.

---

## ⚙️ Configuration

Edit `config/branding.json` to customize:

```json
{
  "appName": "Praise & Rewards",
  "tagline": "Recognize great work. Reward what matters.",
  "primaryColor": "#00126b",
  "perManagerMonthlyBudgetUSD": 500,
  "autoApproveThresholdUSD": 20,
  "currency": "USD"
}
```

---

## 🧪 Development

```bash
npm run dev          # Start Vite dev server (port 3000)
npm run build        # TypeScript check + production build
npm run lint         # Type-check only (tsc --noEmit)
npm run test         # Run Vitest test suite
npm run test:watch   # Vitest in watch mode
```

### Key Patterns

- **SDK usage**: Always use `*WithOrganization` methods from `@microsoft/power-apps` — never raw `fetch` against Dataverse
- **User identity**: Use `Microsoft.Dynamics.CRM.EqualUserId(PropertyName='systemuserid')` filter — Dataverse resolves the current user server-side
- **OData annotations**: Include `odata.include-annotations="*"` in the Prefer header to get formatted lookup values
- **Error handling**: `ensureSuccess()` validates SDK responses; failures trigger demo-data fallback

---

## 📄 License

This project is a demo/sample for Microsoft Power Apps Code Apps. Not intended for production use.
  