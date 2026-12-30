type Exhibit = {
  name: string;
  time: string;
  heading: string;
  rows: [string, string][];
  note: string;
};

type Decision = {
  skill: string;
  prompt: string;
  options: [string, string, string];
  correct: number;
  reason: string;
};

export type CaseFile = {
  title: string;
  brief: string;
  reference: string;
  trail: [string, string, string];
  exhibits: Exhibit[];
  decisions: Decision[];
  takeaway: string;
};

export const cases: CaseFile[] = [
  {
    reference: "01",
    title: "The missing $48,000",
    brief: "A supplier says it never received a payment. Finance has a confirmed transfer. Where did the money go?",
    trail: ["Treasury", "Wallet B", "Exchange"],
    exhibits: [
      {
        name: "Invoice", time: "09:10", heading: "Approved payment",
        rows: [["Reference", "INV-204"], ["Supplier", "North Pier"], ["Amount", "48,000 USDC"], ["Destination", "Wallet A"]],
        note: "The supplier’s signed invoice matches the address in the vendor register.",
      },
      {
        name: "Email", time: "09:42", heading: "Change of address",
        rows: [["From", "North Pier Accounts"], ["Sender domain", "northp1er.example"], ["Registered domain", "northpier.example"], ["New destination", "Wallet B"]],
        note: "“Please use our new wallet for this invoice. The amount stays the same.” No callback was recorded.",
      },
      {
        name: "Ledger", time: "10:27", heading: "Transfer record",
        rows: [["10:03 · Treasury → B", "48,000 USDC"], ["10:24 · B → Exchange", "47,900 USDC"], ["Status", "Confirmed"], ["Account holder", "Unknown"]],
        note: "The exchange label comes from a public service directory. No customer record is available.",
      },
    ],
    decisions: [
      {
        skill: "Reconciliation", prompt: "Which detail explains the missing payment?",
        options: ["The treasury sent too little.", "The transfer went to a different wallet.", "The transfer was never confirmed."],
        correct: 1, reason: "The invoice specifies Wallet A. The ledger confirms the full 48,000 USDC went to Wallet B.",
      },
      {
        skill: "Verification", prompt: "How would you check the new payment instructions?",
        options: ["Reply to the change request.", "Trust the sender’s display name.", "Call the supplier using the vendor register."],
        correct: 2, reason: "The sender used a 1 in place of the i in northpier. An existing contact gives you a channel independent of that message.",
      },
      {
        skill: "Attribution", prompt: "What can your report establish?",
        options: ["Funds reached a labelled exchange address.", "The supplier controls the exchange account.", "The person who sent the email owns Wallet B."],
        correct: 0, reason: "The ledger shows a transfer of 47,900 USDC to a labelled address. It does not identify the exchange customer or the email sender.",
      },
    ],
    takeaway: "Separate the route of the funds from the identity of the person controlling them.",
  },
  {
    reference: "02",
    title: "The second refund",
    brief: "A customer says a cancelled order was never refunded. Two receipts appear in the support inbox. Should finance pay again?",
    trail: ["Merchant", "Wallet R", "Wallet S"],
    exhibits: [
      {
        name: "Order", time: "11:05", heading: "Refund approval",
        rows: [["Reference", "Order 608"], ["Amount", "1,200 USDC"], ["Verified return", "Wallet R"], ["Approved refunds", "One"]],
        note: "The customer confirmed Wallet R through the original account before the refund was approved.",
      },
      {
        name: "Receipts", time: "12:20", heading: "Support inbox",
        rows: [["Receipt A", "TX-82 · 1,200 USDC"], ["Receipt B", "TX-82 · 1,200 USDC"], ["New request", "Send to Wallet S"], ["Sender", "New email address"]],
        note: "The requester says Wallet R is inaccessible and asks for an immediate replacement payment.",
      },
      {
        name: "Ledger", time: "12:38", heading: "Transaction history",
        rows: [["TX-82 · Merchant → R", "1,200 USDC"], ["TX-93 · R → S", "1,195 USDC"], ["Both transfers", "Confirmed"], ["Wallet S owner", "Unknown"]],
        note: "The ledger covers the full order period on one network. Only TX-82 originated from the merchant.",
      },
    ],
    decisions: [
      {
        skill: "Reconciliation", prompt: "How many refunds did the merchant send?",
        options: ["One. Both receipts show TX-82.", "Two. There are two receipts.", "None. Wallet S received a different amount."],
        correct: 0, reason: "The receipts refer to the same confirmed payment. The second transfer originated from Wallet R, not the merchant.",
      },
      {
        skill: "Attribution", prompt: "What does the transfer to Wallet S prove?",
        options: ["The customer owns both wallets.", "The requester stole the refund.", "Funds moved from R to S. Ownership is unknown."],
        correct: 2, reason: "A transfer connects two addresses. It does not establish common ownership, intent or the identity of the requester.",
      },
      {
        skill: "Verification", prompt: "What would you recommend to finance?",
        options: ["Send the replacement to Wallet S.", "Pause and verify through the original account.", "Close the case as proven fraud."],
        correct: 1, reason: "The approved refund settled. A new email address and destination require an independent check before deciding what to do next.",
      },
    ],
    takeaway: "Count distinct transfers, not screenshots. Verify a changed request before authorising a second payment.",
  },
];

export function assess(file: CaseFile, answers: number[]) {
  return file.decisions.map((decision, index) => ({
    ...decision, choice: decision.options[answers[index]], passed: answers[index] === decision.correct,
  }));
}
