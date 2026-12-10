# WMS Application Architecture & Workflow Audit

**Scope**: Read-only technical audit of the existing `wms` Frappe application (`/Users/smritisoni/Desktop/My_SIF/frappe-bench/apps/wms/`) and comparison against `dhanada` (`/Users/smritisoni/Desktop/My_SIF/frappe-bench/apps/dhanada/`, checked out on branch `feat/crm`, with target design docs on branch `docs`).

**Skill & Methodology Note**: Inspected `.agents/skills/frappe-app-dev/SKILL.md` and `.agents/skills/deep-app-audit/SKILL.md` in the bench before auditing. Every finding below is backed by direct inspection of JSON schemas, Python controllers, JavaScript files, hooks, fixtures, patches, reports, and workspaces.

---

## 1. Actual WMS Folder Structure

Top-level repository `/Users/smritisoni/Desktop/My_SIF/frappe-bench/apps/wms/`:

- `wms/` — Python package root:
  - `__init__.py` (`__version__ = "1.0.0"`, `check_app_permission()`)
  - `hooks.py` (app screen registration, migration/install hooks, daily scheduler, 11 fixtures)
  - `modules.txt` (4 modules)
  - `utils.py` (`calculate_age`, `get_title_fallback`, `get_financial_year_code`)
  - `setup/` (`install.py`, `migrate.py`)
  - `tasks/` (`daily.py`)
  - `fixtures/` (11 JSON fixture files)
  - `patches/` (13 data/schema migration patches)
  - `public/images/` (`knaps_brand.png`, `knaps_logo.png`)
  - `wms_core/` (custom `address.json`, 2 workspaces, 23 DocTypes)
  - `wms_investment/` (2 workspaces, 2 Query Reports, 13 DocTypes)
  - `wms_insurance/` (1 workspace, 3 DocTypes)
  - `wms_mutual_fund/` (0 workspaces, 4 DocTypes)
- `docker/dev/apps.json`, `docker/prod/apps.json`, `pyproject.toml`, `package.json`

---

## 2. Discovered Modules and Workspaces

### 2.1 Modules (`wms/modules.txt`)
1. `WMS Core` (`wms/wms_core/`) — Client, Family, Identity/Bank/PAN, Demat, Products/Providers, Payments, Service Requests.
2. `WMS Insurance` (`wms/wms_insurance/`) — Insurance Policies, Types, Floater Members.
3. `WMS Investment` (`wms/wms_investment/`) — Post Office Investments & Extensions, RD Accounts/Schedules/Transactions, Fixed Investments (FD/BOND/NCD), NPS (stub), Brokers, Investment Holders.
4. `WMS Mutual Fund` (`wms/wms_mutual_fund/`) — MF Folios, MF Schemes, MF Scheme Types, MF Transactions.

### 2.2 Workspaces (5 Total)
All 5 workspaces have `public: 1`, `charts: []`, `links: []`, `number_cards: []`, `roles: []`. `Home` is top-level (`parent_page: ""`), and the other 4 are nested under `parent_page: "Home"`:

| Workspace | Module | File | Shortcuts & Quick Lists | Connected DocTypes / Reports |
|---|---|---|---|---|
| **Home** | `WMS Core` | `wms_core/workspace/home/home.json` | 2 Quick Lists (`Clients`, `Families`); 5 Shortcuts (`Client Addresses`, `New Service`, `Pending Service`, `Resolved Services`, `Rejected Services`) | `WMS Client`, `WMS Family`, `Address`, `WMS Service` |
| **Investments** | `WMS Investment` | `wms_investment/workspace/investments/investments.json` | 22 Shortcuts across PO, Fixed, and MF operational queues (`Entry Done`, `Submitted`, `Active`, `Rejected`, `Dependency`, passbook/FD custody status, `folio_created = 0`) | `WMS PO Investment`, `WMS Fixed Investment`, `WMS MF Folio`, `WMS MF Transaction` |
| **Post Office RD** | `WMS Investment` | `wms_investment/workspace/post_office_rd/post_office_rd.json` | 7 Shortcuts (`RD Account List`, `Incomplete RD Accounts`, `Create/Created/Pending Schedule`, `Schedule Summary`, `Pending RD Account List`) | `WMS RD Account`, `WMS RD Schedule`, Report `Created Schedule Details`, Report `Pending RD Schedules for This Month` |
| **Renewals** | `WMS Core` | `wms_core/workspace/renewals/renewals.json` | 3 Quick Lists (`Post Office Due List`, `FD/Bonds/NCD Due List`, `Insurance Due List`, all filtered by `maturity_date` in `next 30 days`) | `WMS PO Investment`, `WMS Fixed Investment`, `WMS Insurance Policy` |
| **Insurance** | `WMS Insurance` | `wms_insurance/workspace/insurance/insurance.json` | 12 Shortcuts split by `Health`, `Vehicle`, and `General` (`Due List` next 30d, `Proposal Stage`, `New Policies` 90d, `Not Renewed` Expired 90d) | `WMS Insurance Policy` |

*Note*: `WMS Mutual Fund` has **no workspace** of its own; its DocTypes (`WMS MF Folio`, `WMS MF Transaction`) are surfaced through shortcuts in the `Investments` workspace (`WMS Investment`).

---

## 3. Complete List of Relevant DocTypes Grouped by Module

### 3.1 `WMS Core` (`wms/wms_core/doctype/` — 23 DocTypes)
- **Implemented Logic**:
  - `WMS Client` (`wms_client/`) — Primary customer master (`CLXXXX.###`), `wms_client.py`, `wms_client.js`, `wms_client_list.js`, `wms_client_dashboard.py`.
  - `WMS Bank` (`wms_bank/`) — Client bank accounts (`autoincrement`), `wms_bank.py` (IFSC/MICR/name validation & formatting).
  - `WMS PAN` (`wms_pan/`) — PAN registry (`field:pan`), `wms_pan.py` (regex `^[A-Z]{5}[0-9]{4}[A-Z]$`).
  - `WMS Family` (`wms_family/`) — Household grouping (`FAMXXX.###`), `wms_family.py`.
  - `WMS Client Group` (`wms_client_group/`) — Ad-hoc client grouping (`field:group_name`), `wms_client_group.py` (deduplication).
  - `WMS Demat Account` (`wms_demat_account/`) — Demat accounts (`dp_id + client_id`), `wms_demat_account.py`, `wms_demat_account_list.js`.
  - `WMS Product Provider` (`wms_product_provider/`) — Provider master (`field:provider_name`), `wms_product_provider_list.js`.
- **Active Schema / Child / Lookup DocTypes (Empty `.py` / Boilerplate `.js`)**:
  - Child tables (`istable: 1`): `WMS Phone Number`, `WMS UBO`, `WMS Client Codes`, `WMS Family Member`, `WMS Group Client`, `WMS Nominee`, `WMS Service Tracking`. *(Emails use Frappe core `Contact Email`.)*
  - Masters/Fixtures: `WMS Client Type` (11 fixtures), `WMS Client Classification` (18 fixtures), `WMS Relation` (18 fixtures), `WMS Holding Type` (3 fixtures), `WMS Payment Type` (8 fixtures), `WMS Product` (11 fixtures), `WMS Service Type` (27 fixtures).
  - Operational DocTypes (workflow driven by JSON fields/states, empty `.py`): `WMS Service`, `WMS Payment`.
  - **Customizations**: `wms/wms_core/custom/address.json` adds `custom_address_line_3`, `custom_po`, defaults `address_type = "Personal"`, sets `county` placeholder `"Enter District"`, hides `fax`.

### 3.2 `WMS Investment` (`wms/wms_investment/doctype/` — 13 DocTypes)
- **Implemented Logic**:
  - `WMS PO Investment` (`wms_po_investment/`) — `PO-{FY}-.####`, `wms_po_investment.py`, `wms_po_investment.js`.
  - `WMS PO Scheme Info` (`wms_po_scheme_info/`) — 11 PO scheme fixtures (`MIS`, `RD`, `TD1`–`TD5`, `KVP`, `POSB`, `NSC`, `SCSS`, `SSY`).
  - `WMS Fixed Investment` (`wms_fixed_investment/`) — `{investment_type}-{FY}-.####` (`FD`, `BOND`, `NCD`), `wms_fixed_investment.py`, `wms_fixed_investment.js`.
  - `WMS RD Account` (`wms_rd_account/`) — `field:rd_account_number`, `wms_rd_account.py`, `wms_rd_account_list.js`.
  - `WMS RD Schedule` (`wms_rd_schedule/`) — Submittable (`autoincrement`), `wms_rd_schedule.py`, `wms_rd_schedule_list.js`.
- **Child Tables / Masters (Empty `.py`)**:
  - `WMS PO Extension` (child of `WMS PO Investment.extensions`), `WMS RD Transaction` (child of `WMS RD Schedule.rd_accounts`), `WMS Investment Holder` (child of PO, Fixed, MF Folio, Demat), `WMS Broker`.
- **Stub / Legacy / Duplicate**:
  - `WMS National Pension Scheme` (`wms_national_pension_scheme/`) — Stub (empty `status` options, empty `nominee_tab`, empty `.py`).
  - `WMS PO Scheme` (`wms_po_scheme/`) — Legacy unused master superseded by `WMS PO Scheme Info`.
  - `WMS RD Config` (`wms_rd_config/`) — Single DocType (`last_counter`, `page_number`), unreferenced inside `wms` codebase.
  - `WMS Service Type` (`wms_investment/doctype/wms_service_type/`) — **Duplicate** of `wms_core/doctype/wms_service_type/`.

### 3.3 `WMS Mutual Fund` (`wms/wms_mutual_fund/doctype/` — 4 DocTypes)
- `WMS MF Folio` (`wms_mf_folio/`) — `wms_mf_folio.py`, `wms_mf_folio.js`, `wms_mf_folio_list.js`.
- `WMS MF Transaction` (`wms_mf_transaction/`) — `autoincrement`, `wms_mf_transaction.py`, `wms_mf_transaction_list.js`.
- `WMS MF Scheme` (`wms_mf_scheme/`) — `autoincrement`, empty `.py`.
- `WMS MF Scheme Type` (`wms_mf_scheme_type/`) — `{scheme_type}-{sub_type}`, empty `.py`.

### 3.4 `WMS Insurance` (`wms/wms_insurance/doctype/` — 3 DocTypes)
- `WMS Insurance Policy` (`wms_insurance_policy/`) — `INS-{FY}-.####`, `wms_insurance_policy.py`, `wms_insurance_policy_list.js`, boilerplate `.js`.
- `WMS Insurance Type` (`wms_insurance_type/`) — 8 fixtures, empty `.py`.
- `WMS Insurance Member` (`wms_insurance_member/`) — Child table (`istable: 1`) on `WMS Insurance Policy.members`, empty `.py`.

---

## 4. DocType Relationship Mapping (Verified from Link & Table Fields)

- **`WMS Client` (Hub)**
  - `classification` -> `WMS Client Classification` -> `type` -> `WMS Client Type`
  - `pan` -> `WMS PAN`
  - `proprietor` -> `WMS Client` (filtered `classification = "Resident"`)
  - `ubos` (`WMS UBO`) -> `ubo` -> `WMS Client` (Individual, non-Sole-Proprietor)
  - `phone_numbers` (`WMS Phone Number`), `email_addresses` (`Contact Email` core), `codes` (`WMS Client Codes` -> `WMS Product Provider`), `Address` (Frappe core dynamic link via `load_address_and_contact`)
- **`WMS Family`**
  - `family_head` -> `WMS Client` (unique, Individual, non-Sole-Proprietor)
  - `family_members` (`WMS Family Member`) -> `member_contact` -> `WMS Client` (`!= family_head`), `relation` -> `WMS Relation`
- **Investments & Insurance -> Client / Shared Child Tables**
  - `WMS PO Investment`, `WMS Fixed Investment`, `WMS MF Folio`, `WMS Demat Account` -> `client` (`WMS Client`), `holding_type` (`WMS Holding Type`), `holders` (`WMS Investment Holder` -> `WMS Client`), `nominees` (`WMS Nominee` -> `WMS Client` + `WMS Relation` + minor guardian `WMS Client`).
  - `WMS PO Investment` & `WMS Fixed Investment` & `WMS MF Folio` also have `guardian` -> `WMS Client` (mandatory when `client_classification == "Minor"`).
  - `WMS PO Investment` <-> `WMS RD Account` (`po_investment` link) <- `WMS RD Schedule.rd_accounts` (`WMS RD Transaction.rd_account_number`).
  - `WMS MF Folio` <- `WMS MF Transaction.folio_number` -> `scheme` / `scheme_out` (`WMS MF Scheme` -> `WMS Product Provider` & `WMS MF Scheme Type`).
  - `WMS Insurance Policy` -> `proposer` (`WMS Client`), `client` (`WMS Client` "Person Assured"), `provider` (`WMS Product Provider`), `insurance_type` (`WMS Insurance Type`), `members` (`WMS Insurance Member` -> `WMS Client`), `nominees` (`WMS Nominee`), `renewed_policy` (`WMS Insurance Policy`).
- **Cross-Module Dynamic Links**
  - `WMS Payment`: `investment_type` / `investment` -> `WMS Fixed Investment`, `WMS PO Investment`, `WMS MF Transaction`, `WMS Insurance Policy`; `bank` -> `WMS Bank`; `type` -> `WMS Payment Type`.
  - `WMS Service`: `service_entity` / `service_item` -> `WMS Client`, `WMS Fixed Investment`, `WMS PO Investment`, `WMS Insurance Policy`, `WMS Bank`, `WMS MF Folio`; `type` -> `WMS Service Type`.

---

## 5. Client Onboarding Implementation

- **Entry & Naming**: Created directly as `WMS Client` (no Lead/Prospect stage exists in WMS). `WMSClient.autoname()` (`wms_client.py`) generates `CL` + 4 random uppercase letters + `.###`.
- **Classification & Minor Auto-Classification**: `classification` defaults to `Resident`; `type` is fetched from `WMS Client Classification.type`. In `before_save()`, `update_classification_for_individuals()` automatically sets `classification = "Minor"` when `type == "Individual"`, `classification != "Sole Proprietor"`, and `calculate_age(dob) < 18` (and blocks saving `Minor` if age >= 18).
- **PAN & Entity Validation**: `WMSClient.validate()` runs `validate_pan_type_combination()`:
  - `validate_multiple_pans()` allows shared PANs across clients (shows `frappe.msgprint` listing other clients sharing the PAN rather than blocking).
  - Enforces 4th character of `pan` against `type_to_pan_code` (`Individual -> P`, `HUF -> H`, `Company -> C`, `LLP -> E`, `Partnership Firm -> F`, `Trust -> T`, `BOI -> B`, `AOP -> A`, `Government Agency -> G`, `Local Authority -> L`, `Artificial Judicial Person -> J`).
  - `validate_ubos()` requires exactly 1 UBO for `HUF` and >= 1 UBO for all other non-`Individual` types.
  - `validate_sole_proprietor()` requires `proprietor` (a `Resident` `WMS Client`) when `classification == "Sole Proprietor"`.
- **Contact & Phone/Email Sync**: `validate_primary_email()` syncs `primary_email` with `email_addresses` (`Contact Email`). `validate_phone_numbers()` normalizes numbers and bidirectionally syncs `primary_mobile`, `is_whatsapp_no`, and `whatsapp_number` with the `phone_numbers` (`WMS Phone Number`) child table. `wms_client.js` locks populated primary contact fields on existing records and renders Frappe's `Address` / `Contact` UI.
- **Related Persons**: WMS has **no** separate "Related Person" entity without a Client record; nominees, holders, guardians, and UBOs must all exist as `WMS Client` records.

---

## 6. Family Management Implementation

- **Creation & Rules**: `WMS Family` (`FAM` + 3 random uppercase letters + `.###` in `wms_family.py`) requires `family_name`, a unique `family_head` (filtered to `Individual`, non-`Sole Proprietor`), and >= 1 row in `family_members` (`WMS Family Member` linking `member_contact -> WMS Client` + `relation -> WMS Relation`).
- **Cross-Family & Duplicate Checks**: `WMSFamily.validate_members()` blocks duplicate `member_contact` within the same family (note bug in `wms_family.py:84`: references `family_member.member_name` which does not exist on `WMS Family Member` and would throw `AttributeError` if triggered) and calls `_validate_member_in_another_family()`, which warns via `frappe.msgprint` (non-blocking) if a member already belongs to another family.
- **Separation from Ownership**: `WMS Family` is purely a grouping record. It has no PAN, no holdings, and no link fields on `WMS PO Investment`, `WMS Fixed Investment`, `WMS MF Folio`, or `WMS Insurance Policy`.

---

## 7. Investment Lifecycle Implementation

- **Asset-Specific DocTypes**: Investments are split across `WMS PO Investment`, `WMS Fixed Investment`, `WMS MF Folio` + `WMS MF Transaction`, `WMS Demat Account`, and `WMS National Pension Scheme` (stub).
- **Common Ownership & Nominee Validation**: `WMSPOInvestment`, `WMSFixedInvestment`, `WMSMFFolio`, and `WMSDematAccount` each implement `validate_holders()` (forbids `holders` if `holding_type == "Single"`, max 2 holders, primary `client` cannot be a holder) and `validate_nominee()` (sum of `share_percent == 100`, primary `client`/guardian/holders excluded, minor `< 18` auto-sets `is_minor = 1` and requires adult guardian). PO, Fixed, and MF Folio also implement `validate_minor_investment()` (requires `guardian` on parent doc when `client_classification == "Minor"`).
- **PO & RD Workflow**:
  - `WMS PO Investment` (`PO-{FY}-.####`) tracks `status` (`Entry Done -> Submitted -> Active -> Renewed / Matured / Pre-Matured / Transmitted / Rejected`), `passbook_status`, and child `extensions` (`WMS PO Extension`). `on_update()` syncs `status` and `po_investment` link onto matching `WMS RD Account`.
  - `WMS RD Account` (`in_create: 1`) holds portal-synced read-only fields (`denomination`, `account_opening_date`, `next_installment_date`, `pending_installments`) and validates `account_number == rd_account_number`, `amount == denomination`, and `start_date == account_opening_date`.
  - `WMS RD Schedule` (`is_submittable: 1`) batches `WMS RD Transaction` rows, validates Cash vs Cheque rules and totals (`schedule_amount`, `total_rebate`, `total_surcharge`, `deposit_amount`), and feeds two SQL Query Reports (`Created Schedule Details` and `Pending RD Schedules for This Month`).
- **Mutual Fund Workflow**: `WMS MF Folio` tracks AMC, `holding_type`, `holders`, `nominees`, and renames itself to `folio_number` on `on_update()` (note: `auto_name` in `wms_mf_folio.py:42` is misspelled for Frappe's `autoname`). `WMS MF Transaction` tracks `New Purchase`, `Additional Purchase`, `SIP`, `Redemption`, `Switch`, `STP`, `SWP` and enforces mutual exclusivity of `all_units`, `amount`, and `units`.

---

## 8. Insurance Lifecycle Implementation

- **Policy Record**: `WMS Insurance Policy` (`INS-{FY}-.####`) tracks `proposer` (`WMS Client`), `is_for_self`, `client` ("Person Assured"), `provider` (filtered `product = "Insurance"`), `insurance_type` (`WMS Insurance Type`), `quote_number`, `policy_number`, `sum_assured`, `premium`, `period_type`/`period`, `start_date`, `maturity_date`, and `status` (`Proposal -> Active -> Cancelled / Expired / Renewed / Rejected`).
- **Type-Specific Tabs & Validation** (`wms_insurance_policy.py`):
  - **Life**: requires `life_plan_name`, `ppt`, `premium_mode` (when not existing policy).
  - **Health**: requires `health_plan_name`, `health_type`, and non-empty `members` (`WMS Insurance Member` child table) for `Floater` / `Multi-Individual`.
  - **Vehicle**: requires `vehicle_number`, `vehicle_type`, plus IDV/NCB/chassis/engine fields.
  - **Other**: requires `desciption` (note fieldname typo).
- **Nominees, Payments, Servicing**: Uses shared `WMS Nominee` child table (`validate_nominee()`), links to `WMS Payment` and `WMS Service` (e.g., `Insurance Claim`, `Insurance Endorsement` service types). No automated claim workflow or policy expiry job exists.

---

## 9. Renewal Implementation

- **No Renewal DocType and No Automated Renewal Engine**:
  - `Renewals` (`wms/wms_core/workspace/renewals/renewals.json`) is a **Workspace** with 3 Quick Lists filtering `maturity_date` in `"next 30 days"` across `WMS PO Investment`, `WMS Fixed Investment`, and `WMS Insurance Policy`.
  - `Insurance` workspace adds `Due List` (`maturity_date` next 30 days, `Active`) and `Not Renewed` (`Expired`, `maturity_date` last 90 days) shortcuts.
  - `WMS PO Investment` and `WMS Fixed Investment` have `status = "Renewed"` + Dynamic Link `renewed_investment_type` / `renewed_investment`; `WMS Insurance Policy` has `status = "Renewed"` + `renewed_policy`.
  - Setting `Renewed` and linking the replacement record is **100% manual** — no scheduled job, button, or controller method creates renewals or sends renewal reminders.

---

## 10. Frontend-to-Backend Execution Paths

- **Standard Frappe Desk Only**: WMS has no custom SPA (`crm-frontend`) and **no custom `@frappe.whitelist()` business APIs** (the only `@frappe.whitelist()` functions in `wms` are `before_migrate` and `after_migrate` in `wms/setup/migrate.py`).
- **Client-side JS (`*.js`)**: Only 3 form scripts contain active logic (`wms_client.js`, `wms_po_investment.js`, `wms_fixed_investment.js`, plus `wms_mf_folio.js` for `guardian` visibility); all other `.js` files are commented-out boilerplate. List customizations (`*_list.js`) exist for `WMS Client`, `WMS Demat Account`, `WMS Product Provider`, `WMS RD Account`, `WMS RD Schedule`, `WMS MF Folio`, `WMS MF Transaction`, and `WMS Insurance Policy`.
- **Example Traced Path (PO RD Investment -> RD Account -> RD Schedule)**:
  1. Staff opens `WMS PO Investment` form (`wms_po_investment.js` toggles `guardian` for `Minor`), saves (`WMSPOInvestment.validate()` computes `maturity_date` and validates holders/nominees/dates; `on_update()` links/updates matching `WMS RD Account`).
  2. External `WMS RD Software` (or staff via API) creates/updates `WMS RD Account` (`WMSRDAccount.before_save()` validates `account_number`, `denomination`, `start_date`; `validate()` computes `final_card_number`).
  3. Staff creates `WMS RD Schedule` with `WMS RD Transaction` rows (`WMSRDSchedule.validate()` verifies Cash/Cheque rules and computes `deposit_amount`) and submits (`docstatus = 1`).
  4. `Created Schedule Details` and `Pending RD Schedules for This Month` Query Reports query `tabWMS RD Schedule`, `tabWMS RD Transaction`, and `tabWMS RD Account` directly via SQL.

---

## 11. Scheduled Jobs and Notification Mechanisms

- **Hooks (`wms/hooks.py:160-164`)**: Only **one** scheduled job exists:
  - `daily`: `wms.tasks.daily.update_po_investment_in_rd_account`
- **Mechanism (`wms/tasks/daily.py`)**:
  - Scans `WMS RD Account` where `po_investment` is `None`, matches `WMS PO Investment` (`scheme_code = "RD"`), and calls `rd_doc.save()`.
  - On `frappe.ValidationError`, calls `notify_role("WMS RD Manager", message)` which inserts `Notification Log` (`type = "Alert"`, no email) for active System Users with role `WMS RD Manager` and emits `frappe.publish_realtime("show_alert", ..., after_commit=True)`.
- **Gaps**: No scheduled jobs for insurance/investment renewals, maturity reminders, KYC expiry, or SIP/RD installment reminders.

---

## 12. Actual Architectural Patterns

1. **Module Separation by Business Domain**: `WMS Core` (shared customer/identity/family/payment/service), `WMS Investment` (PO/RD/Fixed/NPS), `WMS Mutual Fund` (MF folios/schemes/txns), `WMS Insurance` (policies/members).
2. **Workspace-Driven Operational Queues**: Workspaces (`Home`, `Investments`, `Post Office RD`, `Renewals`, `Insurance`) use filtered shortcuts and Quick Lists (`Entry Done`, `Submitted`, `Due List`, `Passbook With Us`) as operational workbenches without custom frontend apps.
3. **Shared Child Tables Across Asset Modules**: `WMS Nominee` (`wms_core`) and `WMS Investment Holder` (`wms_investment`) are reused across PO, Fixed, MF Folio, Demat, and Insurance (Nominee), avoiding duplicated nominee/holder schemas.
4. **Dynamic Links for Cross-Cutting Concerns**: `WMS Payment` (`investment_type`/`investment`) and `WMS Service` (`service_entity`/`service_item`) attach payments and service requests to any asset DocType without altering every asset schema.
5. **Client Dashboard as 360° Aggregator**: `wms_client_dashboard.py` pulls Investments, Insurance, Family, Service Requests, and Banks onto the `WMS Client` form.
6. **Direct Client-Link Ownership (No Party Layer)**: Every role (Primary Client, Joint Holder, Guardian, Nominee, UBO, Family Member) links directly to `WMS Client`.

---

## 13. Comparison with Dhanada / KNAPS CRM

| Area | Existing WMS Implementation | Dhanada / KNAPS CRM (`feat/crm` + `docs` target) | Observation (Reuse / Adapt / Keep Different) |
|---|---|---|---|
| **Workspace structure** | 5 Desk workspaces (`Home`, `Investments`, `Post Office RD`, `Renewals`, `Insurance`) with operational status shortcuts | Desk (`KNAPS CRM`, `SIF` workspaces + sidebars) + custom Vue SPA (`/knaps-crm`) + React public site | **Adapt**: Keep Vue CRM SPA for sales/RM UX, adopt WMS's clear domain separation for Desk/back-office operations. |
| **Module separation** | 4 modules (`WMS Core`, `WMS Investment`, `WMS Mutual Fund`, `WMS Insurance`) | 3 modules (`Dhanada`, `SIF`, `Knaps CRM`); no Holding/Insurance modules yet | **Reuse pattern**: Separate Portfolio/Holdings & Insurance cleanly from CRM/Lead ops rather than stuffing everything into `Knaps CRM`. |
| **Client management** | `WMS Client` (`CLXXXX.###`), `WMS PAN`, `WMS Phone Number`, `Contact Email`, `WMS UBO`, `proprietor`, `WMS Client Codes` | `Client` (`CLXXXX.###`) already adopted WMS phone/email/UBO/proprietor/PAN-4th-char structure + added KYC, RM, risk profile | **Already adapted** in `feat/crm`; `docs` branch plans `Party` + `Client` split for PII/identity reuse. |
| **Family management** | `WMS Family` + `WMS Family Member` (`WMS Client` + `WMS Relation`); grouping only, no back-link on Client | `Family` + `Family Member` (`Client` + `Relation`); `on_update()` syncs `Client.family` & `Client.family_role` | **Adapt per `docs` plan**: Move `Family Membership` to link `Party` (not `Client`) if non-client related persons are needed. |
| **Related persons** | Not supported without creating a `WMS Client` record | Not yet in `feat/crm`; `docs` branch specifies `Party` without `Client` (`Related Person`) | **Keep different**: Dhanada's `Party`-without-`Client` design solves WMS's limitation for newborns/non-client nominees. |
| **Investments** | Separate DocTypes per asset (`PO`, `RD`, `Fixed`, `MF Folio/Txn`, `Demat`, `NPS` stub) | Only public `SIF` product catalog exists; no client holdings yet (`Client` has placeholder totals) | **Adapt**: Choose between WMS's asset-specific DocTypes vs `docs` unified `Holding` + `Valuation` spine (unified spine better fits multi-asset AUM). |
| **Insurance** | `WMS Insurance Policy` (`INS-{FY}-.####`) with Life/Health/Vehicle tabs + `WMS Insurance Member` | Public React marketing pages only; zero backend insurance DocTypes | **Reuse/Adapt**: WMS's Life/Health/Vehicle field groups and `WMS Insurance Member` are a strong reference for `Insurance Detail` / policy tracking. |
| **Investment ownership** | `WMS Investment Holder` (max 2 joint holders, `holding_type` on parent) + `guardian` Link on parent | Flat fields on `Client Onboarding Submission` only; `docs` specifies `Holding Party` (rank 1–3, `acts_for` Guardian) | **Keep different / Adapt**: `docs` `Holding Party` model is cleaner (supports per-holding minor guardian & 100% Rank-1 AUM rule). |
| **Nominees** | Shared `WMS Nominee` child table across all assets (100% share check, minor check + adult guardian) | Flat text nominee on `Client Onboarding Submission` only; `docs` specifies `Nominee` role in `Holding Party` | **Reuse validation logic**: WMS's 100% share + minor `< 18` + adult guardian rules apply directly. |
| **Renewals** | `Renewals` workspace (30-day `maturity_date` Quick Lists) + manual `Renewed` status/link; no scheduler | `Renewal` DocType (`RNW-.YYYY.-.#####`) exists in `Knaps CRM`, but no auto-creation or reminder cron yet | **Combine**: Keep Dhanada's `Renewal` / `Reminder` tracking and add automated generation from `maturity_date` / `premium_due` + daily cron. |
| **Transactions** | `WMS MF Transaction` + `WMS RD Schedule`/`Transaction` + `WMS Payment` | Out of Phase 1 in `docs` (`Valuation` rows in Phase 1; `Transaction` ledger in Phase 2) | **Keep different**: Follow `docs` phased rollout (`Valuation` first, `Transaction` ledger in Phase 2). |
| **Client-level view** | `wms_client_dashboard.py` links Investments, Insurance, Family, Services, Banks on Desk form | `ClientDetailPage.vue` (Vue CRM) + Desk `Client` form buttons (Leads, Family, Tasks, Renewals, Interactions) | **Adapt**: Extend `ClientDetailPage.vue` & Desk dashboard once Holdings/Insurance are implemented. |

---

## 14. Missing, Partial, Stub, or Unverified Functionality

- **Implemented & Verified**: `WMS Client` (PAN/UBO/Minor/Phone/Email sync + Dashboard), `WMS Bank`, `WMS PAN`, `WMS Family`, `WMS Client Group`, `WMS Demat Account`, `WMS PO Investment`, `WMS Fixed Investment`, `WMS RD Account`, `WMS RD Schedule` (validations & 2 Query Reports), `WMS MF Folio`, `WMS MF Transaction`, `WMS Insurance Policy`, and `wms.tasks.daily.update_po_investment_in_rd_account`.
- **Partial / Bugs Found in Code**:
  - **Duplicate `WMS Service Type`**: Defined in both `wms_core/doctype/wms_service_type/` and `wms_investment/doctype/wms_service_type/`.
  - **`WMS MF Folio` `auto_name` typo**: `wms_mf_folio.py:42` defines `auto_name()` instead of `autoname()`.
  - **`WMS Family` duplicate-member error**: `wms_family.py:84` references `family_member.member_name` (non-existent field).
  - **`WMS Fixed Investment`**: `validate_is_active()` sets non-existent `self.is_active`; `renewed_investment_type` filter lists non-existent `"WMS MF Investment"`; `holders` `mandatory_depends_on` inverted for Minor (same inversion in `WMS PO Investment`).
  - **`WMS Payment`**: `mandatory_depends_on` checks `doc.payment_type == "Cheque"` instead of `doc.type`.
  - **`WMS Client` JS**: `$().find(".btn-contact").hide()` uses empty jQuery selector.
  - **All `test_*.py` files** across WMS are untouched 9-line boilerplate.
- **Stub / Unused / External Dependency**:
  - `WMS National Pension Scheme`: Stub DocType (empty status options, empty nominee tab, no controller).
  - `WMS PO Scheme`: Unused legacy DocType replaced by `WMS PO Scheme Info`.
  - `WMS RD Config` & `WMS RD Schedule` PDF/number generation & post-schedule `WMS RD Account` balance updates: Rely entirely on an external `WMS RD Software` integration not present in this repo (unverified).
  - **Automated Renewals & Reminders**: Not implemented anywhere in `wms`.
  - **Lead / Sales Pipeline / WhatsApp / Email CRM**: Not present in `wms`.

---

## 15. Important Findings and Recommendations

1. **Adopt WMS's Modularity & Shared Child Pattern, Not Its Direct `WMS Client` Coupling**: Separating Core, Investments, Insurance, and Servicing keeps schemas clean, and sharing `WMS Nominee` / `WMS Investment Holder` + `Dynamic Link` (`WMS Payment`, `WMS Service`) avoids duplication. However, for KNAPS CRM, retain `docs`'s `Party` + `Client` split so Related Persons (newborns, non-client nominees/guardians) do not require full `Client` records.
2. **Use `WMS Insurance Policy` & `WMS Client` as Direct Schema References**: `WMS Client`'s phone/email/UBO/PAN-4th-char/minor logic is already largely adopted in `dhanada/knaps_crm/doctype/client/`. When building Insurance in Dhanada, `wms_insurance_policy.py` and `wms_insurance_member.json` provide a proven field/validation blueprint for Life, Health (Floater/Multi-Individual), Vehicle, and General lines.
3. **Avoid WMS's Asset-Fragmentation Pitfall for Portfolio Reporting**: Having separate unrelated tables (`PO`, `Fixed`, `MF Folio`, `Demat`, `Insurance`) makes firm-wide AUM, maturity calendars, and renewal automation harder. Dhanada's `docs` design (unified `Holding` + `Holding Party` + `Valuation`) solves this cleanly while still supporting asset-specific detail tabs/records.
4. **Close the Renewal Automation Gap**: WMS only filters `maturity_date` in workspaces (`Renewals`, `Insurance`) and requires manual status/link updates. Dhanada already has the `Renewal` DocType — pair it with a daily scheduler to auto-create/update `Renewal` and `Reminder` records from `maturity_date` / `premium_due`.
5. **Do Not Copy WMS's Duplicate/Stub Artifacts**: Exclude `WMS PO Scheme` (legacy), `WMS National Pension Scheme` (stub), `WMS RD Config` (external RD software), and the duplicate `wms_investment/doctype/wms_service_type`.
