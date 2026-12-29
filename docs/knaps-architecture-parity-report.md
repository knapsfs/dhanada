# KNAPS Architecture Parity & Refactoring Report

**Branch**: `feat/crm` | **Site Verified**: `newSite.local` (`bench --site newSite.local migrate` exited `0`) | **Original `apps/wms/`**: Untouched

---

## 1. Completed Items

1. **Complete Removal of `WMS` Naming**:
   - Renamed all 34 ported DocTypes, filenames, directories, Python classes, imports, reports, workspaces, and fixtures to clean KNAPS names (no `wms_` prefix).
   - Replaced `wms_utils.py` with `dhanada/knaps_utils.py`.
2. **Module Organisation & Desk Visibility (`dhanada/modules.txt`)**:
   - `Knaps CRM`: 35 DocTypes (18 existing + 17 new: `Bank`, `PAN`, `Client Type`, `Client Classification`, `Client Code`, `Client Group`, `Group Client`, `Demat Account`, `Holding Type`, `Nominee`, `Payment`, `Payment Type`, `Product`, `Product Provider`, `Service Request`, `Service Tracking`, `Service Type`).
   - `Investment`: 10 DocTypes (`Post Office Investment`, `PO Scheme Info`, `PO Extension`, `RD Account`, `RD Config`, `RD Schedule`, `RD Transaction`, `Fixed Investment`, `Investment Holder`, `Broker`).
   - `Mutual Fund`: 4 DocTypes (`MF Folio`, `MF Scheme Type`, `MF Scheme`, `MF Transaction`).
   - `Insurance`: 3 DocTypes (`Insurance Policy`, `Insurance Type`, `Insurance Member`).
3. **Workspaces, Reports & Client Dashboard**:
   - Kept `KNAPS CRM` as the main Home workspace (`parent_page: ""`).
   - Added `Investments`, `Post Office RD`, `Insurance`, and `Renewals` workspaces nested under `KNAPS CRM`.
   - Ported `Created Schedule Details` and `Pending RD Schedules for This Month` Query Reports under `dhanada/investment/report/`.
   - Updated [client_dashboard.py](file:///Users/smritisoni/Desktop/My_SIF/frappe-bench/apps/dhanada/dhanada/knaps_crm/doctype/client/client_dashboard.py) to link `MF Folio`, `Fixed Investment`, `Post Office Investment`, `Demat Account`, `Insurance Policy`, `Family`, `Renewal`, `Task`, `CRM Interaction`, `Service Request`, `Bank`, and `PAN`.
4. **Hooks, Fixtures & Daily Task**:
   - Registered `dhanada.tasks.daily.update_po_investment_in_rd_account` and 9 clean fixtures (`Client Type`, `Client Classification`, `Holding Type`, `Service Type`, `Payment Type`, `Insurance Type`, `Product`, `Product Provider`, `PO Scheme Info`) in [hooks.py](file:///Users/smritisoni/Desktop/My_SIF/frappe-bench/apps/dhanada/dhanada/hooks.py).

---

## 2. Verification Results

- **Migration**: `bench --site newSite.local migrate` exited `0`; `tabDocType` verified (`Knaps CRM`: 35, `Investment`: 10, `Mutual Fund`: 4, `Insurance`: 3).
- **Automated Tests**: `test_client.py` passed **15/15** on `newSite.local`.
- **Remaining `wms` occurrences in `dhanada/`**: Only pre-existing `dhanada/patches/migrate_client_family_to_wms_structure.py` (pre-existing patch on `feat/crm`) and stale `__pycache__/wms_utils.cpython-314.pyc`.
- **`apps/wms/`**: Verified untouched via `git status --short`.

---

## 3. Remaining Work

- Wire `Client Onboarding Submission` (`form_workflow_api.py` / `lifecycle/api.py`) to automatically create/link `Bank` and `PAN` records on `Client` creation/update.
- Add dedicated integration tests for `Post Office Investment`, `Fixed Investment`, `MF Folio`, `Insurance Policy`, and `RD Schedule`.
