import type { ScamCase } from "./scamCases";

// Each exercise uses two independent inputs (1,000 choices each). Keep both in
// the question so a different pair always yields a different worked example.
export const combinations = 1_000_000;
const count = (n: number) => n.toLocaleString("en-US");
type Example = (a: number, b: number) => string;

export const examples: Record<string, Example> = {
  pipeline: (a, b) => `Closing one in five of ${a * 5} proposals at $${b} each means $${count(a * b)} in sales.`,
  breakEven: (a, b) => `With $${count(a * b)} in fixed costs and $${a} left per sale after variable costs, you break even at ${b} sales.`,
  retention: (a, b) => `Keeping ${a} subscribers at $${b} a year preserves $${count(a * b)} in annual revenue.`,
  fraudLoss: (a, b) => `At $${a} profit per sale, replacing a $${count(a * b)} fraud loss takes ${b} extra sales.`,
  review: (a, b) => `Saving ${a} seconds on each of ${b} checks frees about ${(a * b / 3600).toFixed(1)} staff hours.`,
  invoices: (a, b) => `A duplicate $${b} invoice paid by ${a} branches would cost $${count((a - 1) * b)} more than paying it once.`,
  leads: (a, b) => `If ${a} out of ${b} enquiries convert, that’s a ${(100 * a / b).toFixed(1)}% conversion rate.`,
  fees: (a, b) => `Across ${b} transfers, a $${(a / 100).toFixed(2)} fee per transfer adds up to $${(a * b / 100).toFixed(2)}.`,
  evidence: (a, b) => `If ${a} of ${b} reports are duplicates, only ${b - a} distinct reports remain.`,
  inventory: (a, b) => `At $${a} per unit, ${b} unsold units tie up $${count(a * b)} in inventory.`,
  audit: (a, b) => `Checking every ${a}th payment in a batch of ${count(a * b)} means reviewing ${b} payments.`,
  partners: (a, b) => `If ${a} partners share ${b} referrals, that’s an average of ${(b / a).toFixed(1)} referrals per partner.`,
  margin: (a, b) => `An item bought for $${b} and sold for $${a + b} earns $${a} in gross profit before overheads.`,
  workload: (a, b) => `Sharing ${b} cases evenly among ${a} analysts gives each about ${(b / a).toFixed(1)} cases on average.`,
  recovery: (a, b) => `Recovering $${a} from a $${b} loss leaves $${b - a} outstanding.`,
  refunds: (a, b) => `Refunding ${a} of ${b} orders means a ${(a * 100 / b).toFixed(1)}% refund rate by order count, not necessarily by value.`,
  delay: (a, b) => `For ${a} invoices of $${b} each, a payment delay pushes back $${count(a * b)} in cash receipts.`,
  growth: (a, b) => `Growing from ${a} customers to ${b} means adding ${b - a} customers, a ${((b - a) * 100 / a).toFixed(1)}% increase.`,
  alerts: (a, b) => `An alert system that flags ${a} of ${b} transfers leaves ${b - a} unflagged, not necessarily risk-free.`,
  budget: (a, b) => `A $${count(a * b)} campaign that wins ${b} new customers costs $${a} per customer.`,
};

type Check = {
  topic: ScamCase["topic"];
  prompt: (a: number, b: number, flag: boolean) => string;
  ok: string;
  flag: string;
};

function time(minutes: number) {
  return [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2, "0")).join(":");
}

// Keys are saved in existing browsers. Keep them stable as the pool grows.
export const checks: Record<string, Check> = {
  loginContext: {
    topic: "Banking",
    prompt: (a,b,f) => `A login alert for account ${b} shows ${time(a)}. You ${f ? "were asleep then" : "signed in then on that device"}.`,
    flag: "The sign-in time doesn’t match your activity. Check the account through the bank app.",
    ok: "The time and device match a sign-in you started.",
  },
  cardHold: {
    topic: "Banking",
    prompt: (a,b,f) => `A hotel bills $${a} to card ${b}. A second $${a} entry is ${f ? "also settled for that stay" : "a hold marked released"}.`,
    flag: "Two settled charges for one bill deserve a check with the hotel and bank.",
    ok: "A released hold is not another settled charge.",
  },
  deviceApproval: {
    topic: "Banking",
    prompt: (a,b,f) => `You open case ${b} about a $${a} charge. The app asks you to confirm ${f ? "a new payee" : "which charge you dispute"}.`,
    flag: "Adding a payee is a different action from reporting a charge.",
    ok: "The app is identifying the specific transaction under review.",
  },
  recurringDebit: {
    topic: "Banking",
    prompt: (a,b,f) => `Mandate ${b} allows $${a} per quarter. The next debit is set for ${f ? "one month" : "three months"} after the first.`,
    flag: "The amount is right but the next debit is two months early.",
    ok: "The scheduled payments are one quarter apart.",
  },
  alertScope: {
    topic: "Banking",
    prompt: (a,b,f) => `You set alerts above $${a} on card ${b}. A purchase of $${a + 5} ${f ? "leaves alerts switched off" : "triggers one notification"}.`,
    flag: "Your alerts are off despite the rule. Check the account.",
    ok: "The purchase crossed your threshold and the alert behaved as expected.",
  },
  cashBack: {
    topic: "Banking",
    prompt: (a,b,f) => `Receipt ${b}: $${a} in goods plus $20 cash back. You got the cash. The debit is $${a + (f ? 40 : 20)}.`,
    flag: "The debit includes $20 more than the purchase and cash combined.",
    ok: "Your debit covers the purchase and the cash you received.",
  },
  accessScope: {
    topic: "Work",
    prompt: (a,b,f) => `For project ${b}, a reviewer needs to read ${a} reports. The invite grants ${f ? "workspace admin access" : "view access to those reports"}.`,
    flag: "An admin can do much more than read reports. Check the role before inviting.",
    ok: "Read access to the requested reports fits the assignment.",
  },
  expenseEdit: {
    topic: "Work",
    prompt: (a,b,f) => `Claim ${b} was edited at ${time(a)}. Your policy requires approval after edits. The sign-off was ${f ? "earlier" : "later"}.`,
    flag: "The approval covers an older version of the claim.",
    ok: "The reviewer signed off after the final change.",
  },
  tender: {
    topic: "Work",
    prompt: (a,b,f) => `Bid ${b} has a $${a} filing fee. It’s listed ${f ? "only in a judge’s private note" : "in the published tender terms"}.`,
    flag: "Check the fee with the office independently before paying an individual.",
    ok: "The amount is part of the published tender. Still check the payment destination.",
  },
  equipment: {
    topic: "Work",
    prompt: (a,b,f) => `Your team budgets $${b} for a laptop. A $${a} deposit goes ${f ? "from you to the recruiter" : "from the company to its supplier"}.`,
    flag: "The recruiter is collecting your money for a company purchase.",
    ok: "The employer handles its purchase without asking you for funds.",
  },
  mileage: {
    topic: "Work",
    prompt: (a,b,f) => `Trip ${b} is ${a} miles each way. The round-trip claim lists ${a * (f ? 3 : 2)} miles, with no other stops.`,
    flag: "The claim includes a third leg that isn’t in the trip record.",
    ok: "The distance accounts for both the outward and return journeys.",
  },
  voucher: {
    topic: "Work",
    prompt: (a,b,f) => `Your boss approves $${a} for gift cards at event ${b}. They ask for ${f ? "the codes in a personal chat" : "the shop receipt for finance"}.`,
    flag: "Codes let someone spend the balance. Verify the request outside the chat.",
    ok: "Finance needs the purchase record, not the codes.",
  },
  cryptoProof: {
    topic: "Crypto",
    prompt: (a,b,f) => `Sale ${b} was agreed today. The receipt shows ${a} USDC sent to you ${f ? "last year" : "today with the agreed reference"}.`,
    flag: "The transfer predates the sale. An earlier payment can be presented twice.",
    ok: "The timing and reference fit. Check the actual credit in your own wallet.",
  },
  confirmationCount: {
    topic: "Crypto",
    prompt: (a,b,f) => `Deposit ${b}: ${a} USDC, 4 of 6 confirmations. The exchange ${f ? "asks for a second deposit to count the rest" : "keeps the first deposit pending"}.`,
    flag: "Sending more funds won’t add confirmations to an earlier transaction.",
    ok: "The deposit hasn’t reached the required count yet.",
  },
  contractId: {
    topic: "Crypto",
    prompt: (a,b,f) => `You expect ${a} tokens from contract ending ${b}. Same symbol. The contract ${f ? "ends in " + (b + 10) : "matches in full"}.`,
    flag: "The same token symbol can appear on different contracts. Verify the full address.",
    ok: "You matched the contract itself rather than relying on a symbol.",
  },
  walletAction: {
    topic: "Crypto",
    prompt: (a,b,f) => `You open wallet report ${b} for ${a} transfers. The export asks for ${f ? "permission to move funds" : "a date range and file type"}.`,
    flag: "A transaction report doesn’t require control of funds.",
    ok: "These options specify what to include in the export.",
  },
  bridgeQuote: {
    topic: "Crypto",
    prompt: (a,b,f) => `Transfer ${b}: you send ${a} tokens with a disclosed fee of 2. The recipient gets ${a - (f ? 4 : 2)} tokens.`,
    flag: "The preview deducts twice the listed fee. Check the breakdown.",
    ok: "The difference is exactly the disclosed fee.",
  },
  transactionStatus: {
    topic: "Crypto",
    prompt: (a,b,f) => `Buyer says order ${b} is paid. Your wallet shows ${a} USDC ${f ? "failed to arrive" : "confirmed at your verified address"}.`,
    flag: "A failed attempt isn’t a completed payment. Check for a separate credit.",
    ok: "Your own record shows the expected amount at the intended destination.",
  },
  invoiceCallback: {
    topic: "Payments",
    prompt: (a,b,f) => `A $${a} invoice changes the payee. You call ${f ? "the number on that invoice" : "your usual supplier contact"} ending ${b}.`,
    flag: "The request and the callback number came from the same source.",
    ok: "You checked the change with a contact you knew before the request.",
  },
  paymentTerms: {
    topic: "Payments",
    prompt: (a,b,f) => `Invoice ${b} lists $${a} for each of two milestones. The first payout alone is $${f ? 2 * a : a}.`,
    flag: "The first payment covers both milestones. Check the release terms.",
    ok: "The first payout covers just one milestone.",
  },
  beneficiary: {
    topic: "Payments",
    prompt: (a,b,f) => `You’re about to send $${a} to account ${b}. The bank’s name check says ${f ? "no match" : "exact match with the agreed payee"}.`,
    flag: "Don’t override a name mismatch without confirming the account independently.",
    ok: "The bank’s check supports the named payee. It doesn’t establish the merits of the deal.",
  },
  cancelledPayment: {
    topic: "Payments",
    prompt: (a,b,f) => `A customer wants a $${a} refund retried on sale ${b}. The first attempt shows ${f ? "completed" : "failed and reversed"}.`,
    flag: "The first refund went through. Check for a duplicate before paying again.",
    ok: "The first attempt was reversed. Retry only through the original payment method.",
  },
  receipts: {
    topic: "Payments",
    prompt: (a,b,f) => `Two bills, $${a} each. The client says transfer ${b} covers ${f ? "both in full" : "one bill"}. They sent $${a}.`,
    flag: "One bill’s worth of money can’t settle two equal bills.",
    ok: "The transfer covers one bill. The other remains outstanding.",
  },
  payoutRoute: {
    topic: "Payments",
    prompt: (a,b,f) => `Policy ${b} pays out $${a}. The insurer ${f ? "requests an activation fee by gift card" : "asks you to check your claim in its app"}.`,
    flag: "A gift card fee to release a payment is a warning sign.",
    ok: "You can check the claim independently in the app you already use.",
  },
  collectionCode: {
    topic: "Shopping",
    prompt: (a,b,f) => `Order ${b} costs $${a}. The courier asks for a handover code ${f ? "before leaving the depot" : "as you receive the parcel"}.`,
    flag: "A handover code could mark the order delivered before you see it.",
    ok: "The handover code is used at delivery. Never share a login code.",
  },
  buyerProtection: {
    topic: "Shopping",
    prompt: (a,b,f) => `A $${a} item arrives broken. The seller requests photos ${f ? "only after you close" : "inside"} marketplace dispute ${b}.`,
    flag: "Keep the case open until the platform confirms the resolution.",
    ok: "Photos of the damage support the existing case.",
  },
  trial: {
    topic: "Shopping",
    prompt: (a,b,f) => `You chose one $${a} box. Order ${b} says the next delivery is ${f ? "automatic next month" : "only on request"}.`,
    flag: "The seller has turned a single purchase into a subscription.",
    ok: "Another box requires a new order.",
  },
  orderTime: {
    topic: "Shopping",
    prompt: (a,b,f) => `Parcel ${b} shows delivery at ${time(a)} today. You ordered it ${f ? "an hour later" : "yesterday"}.`,
    flag: "Delivery before the purchase suggests the record belongs to a different order.",
    ok: "The dates follow a plausible sequence. Check the delivery location too.",
  },
  storeCredit: {
    topic: "Shopping",
    prompt: (a,b,f) => `Your $${b} refund: $${a} in shop credit, the rest to ${f ? "the seller’s personal wallet" : "your original card"}.`,
    flag: "The cash portion is going to the seller rather than back to you.",
    ok: "The remaining amount returns to the card you used.",
  },
  listing: {
    topic: "Shopping",
    prompt: (a,b,f) => `Listing ${b} is for a $${a} camera. The ${f ? "reviews describe a coffee maker" : "seller lists a scratch visible in the photos"}.`,
    flag: "Reviews for a different product don’t establish the quality of this one.",
    ok: "The photo supports the stated condition. Check the return terms as well.",
  },
  card: {
    topic: "Banking",
    prompt: (a,b,f) => `You used card ${b} for $${a}. The alert shows $${a} on card ${f ? b + 10 : b}.`,
    ok: "The card and purchase amount both match.",
    flag: "The amount matches but the card number differs. Check the other card.",
  },
  withdrawal: {
    topic: "Banking",
    prompt: (a,b,f) => `You withdrew $${a} from ATM ${b}. Your account shows a fee-free debit of $${f ? a + 20 : a}.`,
    ok: "The debit matches the cash withdrawn.",
    flag: "The debit exceeds your withdrawal. Check your receipt and tell the bank.",
  },
  balance: {
    topic: "Banking",
    prompt: (a,b,f) => `Your only transaction was a $${a} deposit. Your balance went from $${b} to $${f ? b - a : b + a}.`,
    ok: "The deposit increased the balance by the correct amount.",
    flag: "A deposit should raise your balance, not reduce it.",
  },
  limit: {
    topic: "Banking",
    prompt: (a,b,f) => `You set a hard cap of $${b} per transfer. A payment of $${f ? b + a : b - a} goes through.`,
    ok: "The payment is below the cap you set.",
    flag: "A transfer exceeded your hard limit. Check the settings with your bank.",
  },
  standing: {
    topic: "Banking",
    prompt: (a,b,f) => `Your rent is $${b}. The standing order now says $${f ? b + a : b} for flat ${a}.`,
    ok: "The scheduled amount matches your rent.",
    flag: "The scheduled payment is higher than the agreed rent.",
  },
  cheque: {
    topic: "Banking",
    prompt: (a,b,f) => `A $${a} cheque numbered ${b} appears ${f ? "twice" : "once"} as a settled debit.`,
    ok: "A single debit is what you would expect.",
    flag: "The same cheque appears twice. Ask the bank to check for a duplicate.",
  },
  salary: {
    topic: "Work",
    prompt: (a,b,f) => `You approved $${b} for payroll batch ${a}. The final approval asks for $${f ? b + 500 : b}.`,
    ok: "The batch amount is unchanged.",
    flag: "The total increased after approval. Review the batch before releasing it.",
  },
  hiring: {
    topic: "Work",
    prompt: (a,b,f) => `Job ${b} pays $${a} a day. The recruiter asks for ${f ? "a deposit to start" : "your interview availability"}.`,
    ok: "Asking about availability is a normal hiring step.",
    flag: "Paying a deposit to start a job is a warning sign.",
  },
  travel: {
    topic: "Work",
    prompt: (a,b,f) => `The hotel receipt for trip ${b} says $${a}. The hotel-only expense claim says $${f ? a + 70 : a}.`,
    ok: "The claim is backed by a matching receipt.",
    flag: "The claim exceeds the receipt. Ask for an explanation before approval.",
  },
  hours: {
    topic: "Work",
    prompt: (a,b,f) => `Project ${b} has ${a} approved hours. The contractor bills ${f ? a + 20 : a} hours.`,
    ok: "The invoice matches the approved hours.",
    flag: "The billed hours exceed what was approved.",
  },
  payroll: {
    topic: "Work",
    prompt: (a,b,f) => `Employee ${a} confirmed salary account ${b}. The payslip lists account ${f ? b + 1 : b}.`,
    ok: "The payment goes to the confirmed account.",
    flag: "The payroll destination differs from the confirmed account.",
  },
  budget: {
    topic: "Work",
    prompt: (a,b,f) => `Expenses above $${b} need two approvals. A $${a + b} claim was released with ${f ? "one" : "two"}.`,
    ok: "Both approvals were recorded for the larger claim.",
    flag: "This amount requires a second approval.",
  },
  token: {
    topic: "Crypto",
    prompt: (a,b,f) => `You requested ${a} USDC on order ${b}. The confirmation lists ${a} ${f ? "USDT" : "USDC"}.`,
    ok: "The token and amount both match your request.",
    flag: "USDT and USDC are different tokens. Check what you are receiving.",
  },
  allowance: {
    topic: "Crypto",
    prompt: (a,b,f) => `You set a spending limit of ${a} tokens for app ${b}. Your wallet shows ${f ? "unlimited access" : "that exact limit"}.`,
    ok: "The proposed allowance matches the limit you chose.",
    flag: "Unlimited access gives the app more permission than you intended.",
  },
  network: {
    topic: "Crypto",
    prompt: (a,b,f) => `Invoice ${b} requires ${a} USDC on Base. The transfer preview says ${f ? "Ethereum mainnet" : "Base"}.`,
    ok: "The preview shows the requested network.",
    flag: "The networks differ. Verify the receiving network before paying.",
  },
  direction: {
    topic: "Crypto",
    prompt: (a,b,f) => `You expect ${a} tokens for sale ${b}. Your wallet shows ${f ? "an outgoing transfer" : "an incoming credit"} of ${a}.`,
    ok: "An incoming credit is consistent with receiving payment.",
    flag: "The funds are moving out instead of coming in.",
  },
  fee: {
    topic: "Crypto",
    prompt: (a,b,f) => `Swap ${b} quotes ${a} tokens after fees. The final preview offers ${f ? a - 5 : a} tokens.`,
    ok: "The final amount matches the quote.",
    flag: "The amount changed. Review the quote and fees before proceeding.",
  },
  explorer: {
    topic: "Crypto",
    prompt: (a,b,f) => `To view ${a} transfers in block ${b}, a public explorer asks for ${f ? "your recovery phrase" : "the block number"}.`,
    ok: "A block number is public information.",
    flag: "You do not need to share wallet secrets to check a public record.",
  },
  currency: {
    topic: "Payments",
    prompt: (a,b,f) => `Bill ${b} is for ${a} USD. The payment request says ${a} ${f ? "GBP" : "USD"}.`,
    ok: "Both currency and amount match.",
    flag: "A matching number can hide a currency change.",
  },
  split: {
    topic: "Payments",
    prompt: (a,b,f) => `A $${b} bill has a $${a} deposit paid. You’re asked for $${f ? b : b - a} more.`,
    ok: "The deposit was deducted from the balance.",
    flag: "The request ignores the deposit you already paid.",
  },
  payee: {
    topic: "Payments",
    prompt: (a,b,f) => `The agreed payee for invoice ${b} is a company. The $${a} transfer names ${f ? "an unknown individual" : "that company"}.`,
    ok: "The payee matches the agreement.",
    flag: "Confirm the unexpected personal account directly with the company.",
  },
  account: {
    topic: "Payments",
    prompt: (a,b,f) => `You verified account ending ${b} for a $${a} payment. The bank shows ${f ? b + 100 : b}.`,
    ok: "The ending matches your record. Still check the full account before sending.",
    flag: "The account ending changed. Stop and verify the destination.",
  },
  refund: {
    topic: "Payments",
    prompt: (a,b,f) => `A customer paid $${a} on order ${b}. They ask for a refund of $${f ? a + 50 : a} to the same card.`,
    ok: "The refund matches the amount and original card.",
    flag: "The requested refund exceeds the original payment.",
  },
  renewal: {
    topic: "Payments",
    prompt: (a,b,f) => `Plan ${b} costs $${a} per year. The mandate authorises $${a} every ${f ? "month" : "year"}.`,
    ok: "The amount and renewal frequency both match.",
    flag: "The same amount would be charged twelve times as often.",
  },
  quantity: {
    topic: "Shopping",
    prompt: (a,b,f) => `You ordered ${a} packs of item ${b}. The checkout shows ${f ? a * 2 : a} packs.`,
    ok: "The checkout matches the quantity ordered.",
    flag: "The checkout doubled your order. Check the basket before paying.",
  },
  delivery: {
    topic: "Shopping",
    prompt: (a,b,f) => `Order ${b} included prepaid shipping. The courier ${f ? "demands another" : "confirms receipt of the"} $${a} shipping fee.`,
    ok: "The courier acknowledges the existing payment.",
    flag: "The same delivery fee is being requested twice.",
  },
  discount: {
    topic: "Shopping",
    prompt: (a,b,f) => `A $${a} discount is applied to a $${b} order. The total becomes $${f ? b + a : b - a}.`,
    ok: "The discount reduced the total by the promised amount.",
    flag: "The discount increased the price rather than reducing it.",
  },
  return: {
    topic: "Shopping",
    prompt: (a,b,f) => `You return item ${b} for a $${a} refund. The terminal asks you to ${f ? "pay" : "receive"} $${a}.`,
    ok: "The money is coming back to you.",
    flag: "A charge would take money from you instead of returning it.",
  },
  collection: {
    topic: "Shopping",
    prompt: (a,b,f) => `A buyer wants your $${a} item. Your own account shows payment ${b} as ${f ? "cancelled" : "received"}.`,
    ok: "You checked the payment in your own account, not a buyer’s screenshot.",
    flag: "A cancelled transfer is not payment. Don’t release the item.",
  },
  warranty: {
    topic: "Shopping",
    prompt: (a,b,f) => `You declined the $${a} warranty on order ${b}. The final bill ${f ? "includes it" : "leaves it out"}.`,
    ok: "The optional charge stayed off the bill.",
    flag: "A declined extra was added to your bill.",
  },
};
