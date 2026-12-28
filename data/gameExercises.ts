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

export const checks: Record<string, Check> = {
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
