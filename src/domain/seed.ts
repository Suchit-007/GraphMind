import type { GraphData, GraphEdge, GraphNode } from "./types";

function n(
  id: string,
  kind: GraphNode["kind"],
  name: string,
  description: string,
  extra: Partial<GraphNode> = {},
): GraphNode {
  return { id, kind, name, description, ...extra };
}

function e(
  id: string,
  kind: GraphEdge["kind"],
  from: string,
  to: string,
): GraphEdge {
  return { id, kind, from, to };
}

/** Synthetic mainframe-style enterprise knowledge graph for demos. */
export function enterpriseSeed(): GraphData {
  const nodes: GraphNode[] = [
    n("app-core", "Application", "Core Banking", "Ledger, accounts, and posting", {
      businessLabel: "Core Banking Platform",
    }),
    n("app-payments", "Application", "Payments Hub", "Incoming and outgoing payments", {
      businessLabel: "Payments Platform",
    }),
    n("app-risk", "Application", "Risk Engine", "Exposure and compliance checks", {
      businessLabel: "Risk & Compliance",
    }),

    n("mod-account-update", "Module", "ACCOUNT-UPDATE", "COBOL module for account maintenance", {
      parentId: "app-core",
      businessLabel: "Account Maintenance Module",
      tags: ["cobol"],
    }),
    n("mod-interest", "Module", "INTEREST-CALC", "Interest accrual batch", {
      parentId: "app-core",
      businessLabel: "Interest Calculation",
      tags: ["cobol"],
    }),
    n("mod-wire", "Module", "WIRE-GATEWAY", "Wire transfer gateway", {
      parentId: "app-payments",
      businessLabel: "Wire Gateway",
    }),
    n("mod-fraud", "Module", "FRAUD-SCREEN", "Real-time fraud screen", {
      parentId: "app-risk",
      businessLabel: "Fraud Screening",
    }),

    n("prog-post-txn", "Program", "POST-TXN", "Posts customer transactions", {
      parentId: "mod-account-update",
      businessLabel: "Transaction Poster",
    }),
    n("prog-bal-inq", "Program", "BAL-INQUIRY", "Balance inquiry service", {
      parentId: "mod-account-update",
      businessLabel: "Balance Inquiry",
    }),
    n("prog-stmt", "Program", "STMT-GEN", "Monthly statement generator", {
      parentId: "mod-account-update",
      businessLabel: "Statement Generator",
    }),
    n("prog-accrue", "Program", "ACCRUE-INT", "Nightly interest accrual", {
      parentId: "mod-interest",
      businessLabel: "Interest Accrual Job",
    }),
    n("prog-wire-out", "Program", "WIRE-OUT", "Outbound wire initiator", {
      parentId: "mod-wire",
      businessLabel: "Outbound Wire",
    }),
    n("prog-fraud-score", "Program", "FRAUD-SCORE", "Scores payment risk", {
      parentId: "mod-fraud",
      businessLabel: "Fraud Scorer",
    }),

    n("fn-validate-amount", "Function", "VALIDATE-AMOUNT", "Validates debit/credit amount", {
      parentId: "prog-post-txn",
    }),
    n("fn-update-balance", "Function", "UPDATE-BALANCE", "Writes new account balance", {
      parentId: "prog-post-txn",
    }),
    n("fn-read-balance", "Function", "READ-BALANCE", "Reads current balance", {
      parentId: "prog-bal-inq",
    }),
    n("fn-compose-stmt", "Function", "COMPOSE-STMT", "Composes statement lines", {
      parentId: "prog-stmt",
    }),
    n("fn-rate-lookup", "Function", "RATE-LOOKUP", "Looks up interest rate tier", {
      parentId: "prog-accrue",
    }),
    n("fn-aml-check", "Function", "AML-CHECK", "Anti-money-laundering check", {
      parentId: "prog-wire-out",
    }),

    n("fld-acct-balance", "Field", "ACCT-BALANCE", "Current account balance field", {
      parentId: "fn-update-balance",
      businessLabel: "Account Balance",
    }),
    n("fld-acct-number", "Field", "ACCT-NUMBER", "Account identifier", {
      parentId: "fn-read-balance",
      businessLabel: "Account Number",
    }),
    n("fld-txn-amount", "Field", "TXN-AMOUNT", "Transaction amount", {
      parentId: "fn-validate-amount",
      businessLabel: "Transaction Amount",
    }),
    n("fld-int-rate", "Field", "INT-RATE", "Interest rate applied", {
      parentId: "fn-rate-lookup",
      businessLabel: "Interest Rate",
    }),
    n("fld-wire-ref", "Field", "WIRE-REF", "Wire reference id", {
      parentId: "fn-aml-check",
      businessLabel: "Wire Reference",
    }),

    n("tbl-account", "Table", "ACCOUNT", "Customer account master", {
      businessLabel: "Account Master Table",
    }),
    n("tbl-txn", "Table", "TRANSACTION", "Posted transactions", {
      businessLabel: "Transaction Ledger",
    }),
    n("tbl-rate", "Table", "RATE_TIER", "Interest rate tiers", {
      businessLabel: "Rate Tier Table",
    }),
    n("tbl-wire", "Table", "WIRE_LOG", "Wire transfer log", {
      businessLabel: "Wire Log",
    }),

    n("rule-kyc", "BusinessRule", "KYC-CHECK", "Customer identity must be verified", {
      businessLabel: "Know Your Customer",
    }),
    n("rule-overdraft", "BusinessRule", "OVERDRAFT-LIMIT", "Balance cannot go below limit", {
      businessLabel: "Overdraft Policy",
    }),
    n("rule-aml", "BusinessRule", "AML-THRESHOLD", "Wires above threshold require review", {
      businessLabel: "AML Threshold",
    }),
    n("rule-rate-cap", "BusinessRule", "RATE-CAP", "Interest rate cannot exceed cap", {
      businessLabel: "Rate Cap Policy",
    }),
  ];

  const edges: GraphEdge[] = [
    e("e-c1", "CONTAINS", "app-core", "mod-account-update"),
    e("e-c2", "CONTAINS", "app-core", "mod-interest"),
    e("e-c3", "CONTAINS", "app-payments", "mod-wire"),
    e("e-c4", "CONTAINS", "app-risk", "mod-fraud"),

    e("e-c5", "CONTAINS", "mod-account-update", "prog-post-txn"),
    e("e-c6", "CONTAINS", "mod-account-update", "prog-bal-inq"),
    e("e-c7", "CONTAINS", "mod-account-update", "prog-stmt"),
    e("e-c8", "CONTAINS", "mod-interest", "prog-accrue"),
    e("e-c9", "CONTAINS", "mod-wire", "prog-wire-out"),
    e("e-c10", "CONTAINS", "mod-fraud", "prog-fraud-score"),

    e("e-c11", "CONTAINS", "prog-post-txn", "fn-validate-amount"),
    e("e-c12", "CONTAINS", "prog-post-txn", "fn-update-balance"),
    e("e-c13", "CONTAINS", "prog-bal-inq", "fn-read-balance"),
    e("e-c14", "CONTAINS", "prog-stmt", "fn-compose-stmt"),
    e("e-c15", "CONTAINS", "prog-accrue", "fn-rate-lookup"),
    e("e-c16", "CONTAINS", "prog-wire-out", "fn-aml-check"),

    e("e-c17", "CONTAINS", "fn-update-balance", "fld-acct-balance"),
    e("e-c18", "CONTAINS", "fn-read-balance", "fld-acct-number"),
    e("e-c19", "CONTAINS", "fn-validate-amount", "fld-txn-amount"),
    e("e-c20", "CONTAINS", "fn-rate-lookup", "fld-int-rate"),
    e("e-c21", "CONTAINS", "fn-aml-check", "fld-wire-ref"),

    e("e-d1", "DEPENDS_ON", "prog-post-txn", "mod-account-update"),
    e("e-d2", "DEPENDS_ON", "prog-bal-inq", "mod-account-update"),
    e("e-d3", "DEPENDS_ON", "prog-stmt", "mod-account-update"),
    e("e-d4", "DEPENDS_ON", "prog-accrue", "mod-interest"),
    e("e-d5", "DEPENDS_ON", "prog-wire-out", "mod-wire"),
    e("e-d6", "DEPENDS_ON", "prog-fraud-score", "mod-fraud"),
    e("e-d7", "DEPENDS_ON", "prog-wire-out", "prog-fraud-score"),
    e("e-d8", "DEPENDS_ON", "prog-stmt", "prog-post-txn"),
    e("e-d9", "DEPENDS_ON", "app-payments", "app-core"),
    e("e-d10", "DEPENDS_ON", "app-risk", "app-payments"),

    e("e-call1", "CALLS", "prog-post-txn", "fn-validate-amount"),
    e("e-call2", "CALLS", "prog-post-txn", "fn-update-balance"),
    e("e-call3", "CALLS", "prog-bal-inq", "fn-read-balance"),
    e("e-call4", "CALLS", "prog-wire-out", "fn-aml-check"),
    e("e-call5", "CALLS", "prog-accrue", "fn-rate-lookup"),

    e("e-r1", "READS", "fn-read-balance", "tbl-account"),
    e("e-r2", "READS", "fn-compose-stmt", "tbl-txn"),
    e("e-r3", "READS", "fn-rate-lookup", "tbl-rate"),
    e("e-r4", "READS", "fn-aml-check", "tbl-wire"),
    e("e-r5", "READS", "prog-fraud-score", "tbl-txn"),

    e("e-w1", "WRITES", "fn-update-balance", "tbl-account"),
    e("e-w2", "WRITES", "prog-post-txn", "tbl-txn"),
    e("e-w3", "WRITES", "prog-wire-out", "tbl-wire"),
    e("e-w4", "WRITES", "fn-update-balance", "fld-acct-balance"),

    e("e-en1", "ENFORCES", "rule-overdraft", "fld-acct-balance"),
    e("e-en2", "ENFORCES", "rule-overdraft", "tbl-account"),
    e("e-en3", "ENFORCES", "rule-kyc", "tbl-account"),
    e("e-en4", "ENFORCES", "rule-aml", "prog-wire-out"),
    e("e-en5", "ENFORCES", "rule-aml", "tbl-wire"),
    e("e-en6", "ENFORCES", "rule-rate-cap", "fld-int-rate"),
    e("e-en7", "ENFORCES", "rule-rate-cap", "tbl-rate"),
    e("e-en8", "ENFORCES", "rule-kyc", "mod-account-update"),
  ];

  return { nodes, edges };
}
