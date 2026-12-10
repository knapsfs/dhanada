```mermaid
flowchart TD
    subgraph WS["Workspaces (Navigation)"]
        W_HOME["Home"]
        W_INV["Investments"]
        W_RD["Post Office RD"]
        W_INS["Insurance"]
        W_REN["Renewals"]
        W_HOME --> W_INV
        W_HOME --> W_RD
        W_HOME --> W_INS
        W_HOME --> W_REN
    end

    subgraph M_CORE["Module: WMS Core"]
        D_CL["Client & Profile (PAN, Bank, Phone, Email, Address, UBO)"]
        D_FAM["Family & Family Members (Relations)"]
        D_NOM["Shared Nominee"]
        D_PAY["Payment"]
        D_SRV["Service Request & Tracking"]
        D_DEMAT["Demat Account"]
    end

    subgraph M_INV["Module: WMS Investment"]
        D_PO["Post Office Investment & Extensions"]
        D_RD["RD Account, Schedule & Transactions"]
        D_FIX["Fixed Investment (FD / Bond / NCD)"]
        D_HOLD["Shared Investment Holder"]
        D_NPS["National Pension Scheme (Stub)"]
    end

    subgraph M_MF["Module: WMS Mutual Fund (No Workspace)"]
        D_FOLIO["MF Folio"]
        D_MFTXN["MF Transaction & Scheme"]
    end

    subgraph M_INS["Module: WMS Insurance"]
        D_POL["Insurance Policy (Life / Health / Vehicle / General)"]
        D_MEM["Insured Members (Health Floater)"]
    end

    W_HOME --> D_CL
    W_HOME --> D_FAM
    W_HOME --> D_SRV

    W_INV --> D_PO
    W_INV --> D_FIX
    W_INV --> D_FOLIO
    W_INV --> D_MFTXN

    W_RD --> D_RD
    W_INS --> D_POL

    W_REN -.->|"Next 30 Days Maturity Filter"| D_PO
    W_REN -.->|"Next 30 Days Maturity Filter"| D_FIX
    W_REN -.->|"Next 30 Days Maturity Filter"| D_POL

    D_PO --> D_RD
    D_POL --> D_MEM
    D_FOLIO --> D_MFTXN
    D_CL --> D_PO
    D_CL --> D_FIX
    D_CL --> D_FOLIO
    D_CL --> D_POL
    D_CL --> D_DEMAT
    D_CL --> D_FAM
    D_CL --> D_NPS
```

```mermaid
flowchart TD
    subgraph Create["1. Client Creation & Classification"]
        C_NEW["New Client (Auto Client ID)"]
        C_TYPE{"Client Classification & Type?"}
        C_IND["Individual (Resident / NRI / Minor)"]
        C_PROP["Sole Proprietor (Links Resident Proprietor)"]
        C_ORG["Organization (HUF / Company / LLP / Partnership / Trust / etc.)"]

        C_NEW --> C_TYPE
        C_TYPE -->|"Individual / Age < 18 Auto-Minor"| C_IND
        C_TYPE -->|"Sole Proprietor"| C_PROP
        C_TYPE -->|"Non-Individual"| C_ORG
    end

    subgraph Details["2. Client Details & Related Records"]
        D_PAN["PAN (Format & 4th-Character Type Check; Shared PAN Allowed with Warning)"]
        D_COMM["Phones, WhatsApp, Primary Email & Addresses"]
        D_BANK["Client Bank Accounts"]
        D_CODE["External Platform Client Codes"]
        D_UBO["Beneficial Owners / UBOs (Mandatory for HUF & Organizations)"]

        C_IND --> D_PAN
        C_PROP --> D_PAN
        C_ORG --> D_PAN
        C_ORG --> D_UBO
        C_NEW --> D_COMM
        C_NEW --> D_BANK
        C_NEW --> D_CODE
    end

    subgraph Family["3. Family Grouping"]
        F_NEW["Create Family (Auto Family ID)"]
        F_HEAD["Family Head (Individual, Non-Sole-Proprietor)"]
        F_MEM["Family Members (Individual Clients + Relation; Warns if in Another Family)"]

        C_IND -->|"Heads Family"| F_HEAD --> F_NEW
        C_IND -->|"Added as Member"| F_MEM --> F_NEW
    end

    subgraph Profile["4. Client Complete Profile (Dashboard)"]
        P_VIEW["Client Dashboard View"]
        P_INV["Investments (PO, Fixed, MF Folio, Demat, NPS)"]
        P_INS["Insurance Policies"]
        P_FAM["Linked Family"]
        P_SRV["Service Requests & Banks"]

        C_NEW --> P_VIEW
        P_VIEW --> P_INV
        P_VIEW --> P_INS
        P_VIEW --> P_FAM
        P_VIEW --> P_SRV
        F_NEW --> P_FAM
    end
```

```mermaid
flowchart TD
    CL["Client"]

    subgraph InvPath["Investments Module Path (Separate Asset Records)"]
        I_PO["Post Office Investment (MIS / RD / TD / KVP / NSC / SCSS / SSY / POSB)"]
        I_RD["RD Account & Monthly RD Schedule"]
        I_FIX["Fixed Investment (FD / Bond / NCD)"]
        I_MF["MF Folio -> MF Transaction (Purchase / SIP / Switch / Redemption)"]
        I_DEMAT["Demat Account (CDSL / NSDL)"]

        I_PO -->|"RD Scheme Sync"| I_RD
        I_MF -->|"Folio Linked"| I_MF
    end

    subgraph InsPath["Insurance Module Path (Separate Policy Records)"]
        P_POL["Insurance Policy (Life / Health / Vehicle / General)"]
        P_MEM["Insured Members (Health Floater / Multi-Individual)"]
        P_POL --> P_MEM
    end

    subgraph Shared["Shared Ownership, Nominees, Payments & Servicing"]
        S_HOLD["Joint Investment Holders (Max 2; Forbidden for Single or Minor)"]
        S_GRD["Minor Guardian (Required on Minor Investment)"]
        S_NOM["Nominees (Shares Total 100%; Minor Nominee Needs Adult Guardian)"]
        S_PAY["Payment Record (Cheque / UPI / NEFT / OTM / etc.)"]
        S_SRV["Service Request & Tracking (Claims, Nominee / Bank / KYC Updates, etc.)"]
    end

    CL -->|"Primary Client"| I_PO
    CL -->|"Primary Client"| I_FIX
    CL -->|"Primary Client"| I_MF
    CL -->|"Primary Client"| I_DEMAT
    CL -->|"Proposer / Person Assured"| P_POL

    I_PO --> S_HOLD
    I_FIX --> S_HOLD
    I_MF --> S_HOLD
    I_DEMAT --> S_HOLD

    I_PO --> S_GRD
    I_FIX --> S_GRD
    I_MF --> S_GRD

    I_PO --> S_NOM
    I_FIX --> S_NOM
    I_MF --> S_NOM
    I_DEMAT --> S_NOM
    P_POL --> S_NOM

    I_PO --> S_PAY
    I_FIX --> S_PAY
    I_MF --> S_PAY
    P_POL --> S_PAY

    CL --> S_SRV
    I_PO --> S_SRV
    I_FIX --> S_SRV
    I_MF --> S_SRV
    P_POL --> S_SRV
```

```mermaid
flowchart TD
    CL["1. Client Onboarded (Individual / Minor / Organization)"]
    FAM["2. Family Created (Head + Members with Relations)"]

    subgraph Assets["3. Separate Product Modules"]
        INV["Investments (PO / RD / Fixed / MF / Demat)"]
        INS["Insurance Policies (Life / Health / Vehicle / General)"]
    end

    subgraph Renewals["4. Renewals & Maturity Tracking"]
        REN_WS["Renewals & Insurance Workspaces (Next 30 Days Maturity Filter)"]
        REN_MAN["Manual Renewal Update (Mark Renewed & Link New Investment / Policy)"]
    end

    subgraph Alerts["5. Daily Sync & Alerts"]
        RD_JOB["Daily Scheduler: Link RD Accounts to PO RD Investments"]
        RD_ALERT["Mismatch Alert to RD Manager (Notification Log & Realtime Alert)"]
        RD_RPT["Monthly Pending RD Schedule Report"]
    end

    subgraph Servicing["6. Post-Sale Servicing & Payments"]
        PAY["Payment Tracking"]
        SRV["Service Request (Entry Done -> Submitted -> Client / Internal Pending -> Resolved / Rejected)"]
    end

    CL --> FAM
    CL --> INV
    CL --> INS

    INV -->|"Maturity Date"| REN_WS
    INS -->|"Maturity Date"| REN_WS
    REN_WS --> REN_MAN
    REN_MAN -.->|"New Record Linked Manually"| INV
    REN_MAN -.->|"New Policy Linked Manually"| INS

    INV -->|"PO RD Accounts"| RD_JOB
    RD_JOB -->|"Validation Mismatch"| RD_ALERT
    INV -->|"RD Schedules"| RD_RPT

    INV --> PAY
    INS --> PAY
    CL --> SRV
    INV --> SRV
    INS --> SRV
```
