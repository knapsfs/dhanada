```mermaid
flowchart TD
    subgraph P1_Entry["Phase 1: Entry Points"]
        E_WEB["Website Lead (Form / Risk Profiler / Appointment)"]
        E_MAN["Manual Lead (Phone / Walk-in / Referral / Campaign)"]
        E_XSELL["Existing Client Cross-Sell (New Lead Linked to Existing Client)"]
        E_REF_LEAD["Referral Lead (Demat / CASA / Loan)"]
        E_MAN_CL["Manual Client Creation (No Lead Required)"]
        E_REL_PROMO["Related Person Promotion (Existing Party Without Client)"]
        E_DIR_HLD["Direct Holding / Migration Entry (Entry Reason Required)"]
    end

    subgraph P1_Lead["Phase 1: Lead Lifecycle and Unresolved Won Timing"]
        L_NEW["Lead: New"]
        L_CONT["Lead: Contacted"]
        L_NURT["Lead: Nurturing"]
        L_QUAL["Lead: Qualified"]
        L_PROP["Lead: Proposal"]
        L_OUT{"Lead Outcome?"}
        L_LOST["Lead: Lost (Terminal)"]
        L_JUNK["Lead: Junk (Terminal)"]
        L_WON_TIME{"Unresolved Doc Rule: When Does Lead Become Won?"}
        L_WON_EARLY["Lead: Won at Onboarding Agreement (New Client Scenario)"]
        L_WON_LATE["Lead: Won After Application Issued (Cross-Sell Scenario)"]
    end

    subgraph P1_Identity["Phase 1: Party, Client, and Family (Grouping Only)"]
        DUP{"Party Duplicate Check (Strong / Medium / Weak / Minor)"}
        P_NEW["Create New Party (UUID) + Identity Document (No Aadhaar in P1)"]
        P_EXIST["Reuse Existing Party (or Review Queue if Duplicate Match)"]
        C_EXIST_REUSE["Reuse Existing Client (Cross-Sell)"]
        C_NEW["Create Client on Party (CL-000001: Onboarding -> Active <-> Dormant -> Closed)"]
        C_TYPE{"Client Type?"}
        C_IND["Individual / Minor Client"]
        C_ORG["Organization Client (Company / HUF / Partnership / LLP / Trust / Society)"]
        FAM["Optional Family & Family Membership (Grouping Only, Never Legal Owner)"]
    end

    subgraph P1_Catalog["Phase 1: Product Catalog (Regular Plans Only)"]
        CAT_PRV["Provider (AMC / Insurer / Bank / NBFC / DP)"]
        CAT_PRD["Product (15 Lines in 3 Commercial Shapes)"]
        CAT_PLN["Plan (Unit of Sale + Category Detail + Transaction Rules + Rate Card / NAV History)"]
        CAT_PRV --> CAT_PRD --> CAT_PLN
    end

    subgraph P1_Fulfill["Phase 1: Commercial Shape and Application Lifecycle"]
        SHAPE{"Commercial Shape?"}
        REF_CASE["Referral Case (REF-2026-00001: Referred -> In Process -> Underwriting/Sanctioned/Disbursed or Opened -> Closed/Rejected)"]
        REF_NO_HLD["No Holding and No AUM Created"]
        APP_DRAFT["Application: Draft"]
        APP_SUB["Application: Submitted"]
        APP_PROC["Application: In Process"]
        APP_DEC{"Application Decision?"}
        APP_REJ["Application: Rejected (Terminal)"]
        APP_APP["Application: Approved"]
        APP_CAN["Application: Cancelled (Terminal)"]
        APP_ISS["Application: Issued (Terminal) + Application Party Snapshot"]
    end

    subgraph P1_Holding["Phase 1: Holding, Valuation, Servicing, and AUM"]
        DIR_ID["Identify Existing Party / Client (or Create Party / Client) & Assign Ownership"]
        HLD["Holding / Investment (HLD-2026-00001: Active -> Matured / Lapsed / Surrendered / Claimed / Closed)"]
        HP["Holding Party (Owners Rank 1-3, Nominees 100%, Minor Guardian acts_for)"]
        VAL["Valuation (Dated Rows, Reason Required if Below Invested Amount)"]
        AUM_SPLIT{"AUM Attribution (Rank 1 Owner Only; Protection & Referrals Excluded)"}
        AUM_PERS["Personal AUM"]
        AUM_ENT["Entity AUM (Reported Separately)"]
        SRV["Servicing (Service Request / Review / Reminder / Consent / Ownership Event)"]
    end

    subgraph P2_Future["Phase 2: Transactions, Commission, and Portal"]
        P2_TXN["Transactions (SIP / STP / SWP / Redemption / Switch / Premium / Maturity)"]
        P2_COMM["Commission Rules, Earnings, Statements, and Reconciliation"]
        P2_PORTAL["Client Portal & Visibility Grant (Explicit Consent for Family Sharing)"]
        P2_FEEDS["External Feeds (RTA / AMFI / BSE Star / Insurer / NBFC)"]
    end

    E_WEB --> L_NEW
    E_MAN --> L_NEW
    E_XSELL --> L_NEW
    E_REF_LEAD --> L_NEW

    L_NEW --> L_CONT
    L_CONT <--> L_NURT
    L_CONT --> L_QUAL
    L_QUAL --> L_PROP
    L_CONT --> L_OUT
    L_QUAL --> L_OUT
    L_PROP --> L_OUT
    L_OUT -->|Lost| L_LOST
    L_OUT -->|Junk| L_JUNK
    L_OUT -->|Proceed| L_WON_TIME
    L_WON_TIME -->|Path A| L_WON_EARLY --> DUP
    L_WON_TIME -->|Path B| DUP

    E_MAN_CL --> DUP
    E_REL_PROMO --> P_EXIST
    E_DIR_HLD --> DIR_ID --> HLD

    DUP -->|New Person or Entity| P_NEW --> C_NEW
    DUP -->|Existing Party, No Client| P_EXIST --> C_NEW
    DUP -->|Existing Client| C_EXIST_REUSE --> C_TYPE
    P_EXIST --> C_NEW
    C_NEW --> C_TYPE

    C_TYPE -->|Individual or Minor| C_IND --> FAM
    C_TYPE -->|Organization| C_ORG --> FAM
    C_IND --> SHAPE
    C_ORG --> SHAPE
    CAT_PLN --> SHAPE

    SHAPE -->|"Referral (Demat / CASA / Loan)"| REF_CASE --> REF_NO_HLD
    SHAPE -->|"Investment / Deposit / Protection"| APP_DRAFT
    APP_DRAFT --> APP_SUB --> APP_PROC --> APP_DEC
    APP_DEC -->|Rejected| APP_REJ
    APP_DEC -->|Approved| APP_APP
    APP_APP -->|Cancelled| APP_CAN
    APP_APP -->|Issued| APP_ISS
    APP_ISS --> L_WON_LATE
    APP_ISS --> HLD

    HLD --> HP --> VAL --> AUM_SPLIT
    AUM_SPLIT -->|Individual / Minor Rank 1| AUM_PERS
    AUM_SPLIT -->|Organization Rank 1| AUM_ENT
    HLD --> SRV

    HLD -.-> P2_TXN
    P2_TXN -.-> P2_COMM
    REF_CASE -.-> P2_COMM
    FAM -.-> P2_PORTAL
    P2_FEEDS -.-> P2_TXN
```

```mermaid
flowchart TD
    subgraph Identity["Party Layer and Promotion"]
        P_IND["Party (Individual: Legal Name, DOB, Mobile, Email, Address)"]
        P_MIN["Party (Minor: DOB, Birth Certificate, No PAN Required)"]
        P_REL["Related Person (Existing Party Without Client, e.g. Newborn)"]
        PROMO["Related Person Promotion (Create Client on Same Party; No Data Copy)"]
        P_REL -->|"Becomes Client Later"| PROMO
    end

    subgraph Clients["Individual and Minor Clients"]
        C_IND["Individual Client (CL-000001: Onboarding -> Active <-> Dormant -> Closed)"]
        C_MIN["Minor Client (CL-000001: Type Minor, majority_date Required)"]
        MAJ["Minor Reaches majority_date: Guardian Roles Expire, Type -> Individual, Review Task for PAN/KYC/Bank"]
        P_IND -->|"1:1"| C_IND
        P_MIN -->|"1:1"| C_MIN
        PROMO -->|"1:1 Same Party"| C_MIN
        PROMO -->|"1:1 Same Party"| C_IND
        C_MIN -->|"On majority_date"| MAJ --> C_IND
    end

    subgraph FamilyModel["Family Grouping and Multi-Family Lineage"]
        FAM_A["Family A (Draft -> Active; Grouping Only, Never Legal Owner)"]
        FAM_B["Family B (Draft -> Active; Derived Lineage via Shared Parties)"]
        FM_HEAD["Family Membership: Head (Individual Client, Primary Family Only, Max 1 Active Headed)"]
        FM_MEM["Family Membership: Spouse / Child / Parent (Supports Clients & Related Persons)"]
        PR_FAM["Party Relationship: Spouse / Parent / Child"]
        C_IND -->|"Heads Primary Family"| FM_HEAD --> FAM_A
        P_IND -->|"Multi-Family Membership Allowed"| FM_MEM --> FAM_A
        P_IND -->|"Primary or Secondary Family"| FM_MEM --> FAM_B
        P_REL -->|"Member Without Client or AUM"| FM_MEM
        P_IND <-->|"Global Family Links"| PR_FAM
    end

    subgraph Ownership["Holding, Guardians, Joint Holders, and Nominees"]
        H_IND["Holding (Investment / Policy)"]
        HP_OWN1["Holding Party: Owner Rank 1 (Primary Holder, 100% Personal AUM)"]
        HP_OWN2["Holding Party: Owner Rank 2-3 (Joint Holder, Mode of Holding, Joint Badge, 0 AUM)"]
        HP_MIN_OWN["Holding Party: Minor as Sole Owner (Rank 1 Only, Joint Holders Forbidden)"]
        HP_GRD["Holding Party: Guardian (acts_for Minor Party, Effective Until majority_date)"]
        HP_NOM["Holding Party: Nominee (Shares Total 100% if >1; Minor Nominee Requires Guardian)"]
        H_IND --> HP_OWN1
        H_IND --> HP_OWN2
        H_IND --> HP_MIN_OWN
        H_IND --> HP_GRD
        H_IND --> HP_NOM
        P_IND --> HP_OWN1
        P_IND --> HP_OWN2
        P_MIN --> HP_MIN_OWN
        P_IND -->|"Acts For Minor Owner or Nominee"| HP_GRD
        P_REL -->|"Can Be Guardian or Nominee"| HP_NOM
    end

    subgraph LifeEvents["Death, Survivor Transfer, and Claim Flow"]
        DEATH["Death of Primary Holder (Client -> Closed Deceased)"]
        JOINT_CHK{"Holding Type / Mode?"}
        SURV["Joint Holding: Rank 2 -> Rank 1, Nominee/Guardian Inactive, Ownership Event (Survivor Transfer)"]
        CLAIM["Insurance / Claim: Service Request (Claim) -> Old Holding Closed -> New Holding for Nominee"]
        HEAD_CHK{"Was Deceased the Family Head?"}
        NEW_HEAD["Employee Assigns New Active Individual Client as Family Head"]
        DEATH --> JOINT_CHK
        JOINT_CHK -->|Joint Holding| SURV
        JOINT_CHK -->|Policy / Single| CLAIM
        DEATH --> HEAD_CHK
        HEAD_CHK -->|Yes| NEW_HEAD --> FAM_A
    end
```

```mermaid
flowchart LR
    subgraph OrgIdentity["Organization Party, Identity Documents, and Client"]
        P_CO["Party (Organization: Company, Date of Incorporation)"]
        ID_CO["Identity Document (PAN + CIN)"]
        C_CO["Client (CL-000001, Type: Company)"]

        P_HUF["Party (Organization: HUF)"]
        ID_HUF["Identity Document (PAN)"]
        C_HUF["Client (CL-000001, Type: HUF)"]

        P_OTH["Party (Organization: Partnership / LLP / Trust / Society / Other)"]
        ID_OTH["Identity Document (PAN + LLPIN / Registration Number)"]
        C_OTH["Client (CL-000001, Type: Partnership / LLP / Trust / Society / Other)"]

        P_CO --> ID_CO
        P_CO -->|"1:1"| C_CO
        P_HUF --> ID_HUF
        P_HUF -->|"1:1"| C_HUF
        P_OTH --> ID_OTH
        P_OTH -->|"1:1"| C_OTH
    end

    subgraph Governance["Individual Parties and Organization Governance Roles"]
        P_PEOPLE["Individual Parties (Directors / Partners / Trustees / Members)"]
        PR_UBO["Party Relationship: Beneficial Owner (share_percentage; Does Not Own Entity Holdings)"]
        PR_SIG["Party Relationship: Authorized Signatory (scope & Optional end_date)"]
        PR_KAR["Party Relationship: Karta (Dated History Preserved on HUF)"]

        P_PEOPLE --> PR_UBO --> P_CO
        P_PEOPLE --> PR_SIG --> P_CO
        P_PEOPLE --> PR_UBO --> P_OTH
        P_PEOPLE --> PR_SIG --> P_OTH
        P_PEOPLE --> PR_KAR --> P_HUF
    end

    subgraph FamilyLink["Optional Family Membership"]
        FAM["Family (Grouping Only)"]
        P_CO -.->|"Family Membership: Family Business"| FAM
        P_HUF -.->|"Family Membership: HUF"| FAM
        P_OTH -.->|"Family Membership: Family Trust (If Applicable)"| FAM
    end

    subgraph OrgHoldings["Organization-Owned Holdings and AUM Separation"]
        H_CO["Holding: Company Investment (e.g. Corporate FD)"]
        H_HUF["Holding: HUF Investment (e.g. HUF FD)"]
        H_OTH["Holding: Trust / LLP / Partnership Investment"]
        HP_ORG["Holding Party: Entity Party as Owner Rank 1"]
        AUM_ENT["Entity AUM (Aggregated per Organization / Family Entity Line)"]
        AUM_PERS["Personal AUM (Strictly Separate; Never Combined with Entity AUM)"]

        P_CO --> HP_ORG --> H_CO --> AUM_ENT
        P_HUF --> HP_ORG --> H_HUF --> AUM_ENT
        P_OTH --> HP_ORG --> H_OTH --> AUM_ENT
        P_PEOPLE -.->|"Personal Holdings Only"| AUM_PERS
    end
```
