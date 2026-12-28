export type GameFact = { text: string; source: string; href?: string };

const sec = { source: "SEC", href: "https://www.sec.gov/about/reports-publications/beginners-guide-financial-statements" };
const stocks = { source: "SEC", href: "https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks" };
const fatf = { source: "FATF", href: "https://www.fatf-gafi.org/en/pages/frequently-asked-questions.html" };
const bitcoin = { source: "Bitcoin.org", href: "https://bitcoin.org/en/vocabulary" };
const intelligence = { source: "GOV.UK", href: "https://assets.publishing.service.gov.uk/media/66aca76d0808eaf43b50dc4e/Standard_for_Fraud_Intelligence_Practitioner_final_2024.pdf" };
const ftc = (path: string) => ({ source: "FTC", href: "https://consumer.ftc.gov/articles/" + path });
const cheque = ftc("how-spot-avoid-and-report-fake-check-scams");
const gift = ftc("gift-card-scams");
const jobs = ftc("job-scams");
const recovery = ftc("refund-and-recovery-scams");
const crypto = ftc("what-know-about-cryptocurrency-scams");
const phishing = ftc("how-recognize-avoid-phishing-scams");
const fraud = { source: "FBI", href: "https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/business-email-compromise" };

export const gameFacts: GameFact[] = [
  {
    text: "Ten articles quoting the same witness still give an investigator just one source.",
    source: "GOV.UK",
    href: "https://assets.publishing.service.gov.uk/media/66aca76d0808eaf43b50dc4e/Standard_for_Fraud_Intelligence_Practitioner_final_2024.pdf#page=39",
  },
  {
    text: "A business can turn a profit and still run out of cash.",
    ...sec,
  },
  {
    text: "A fake job offer can trick someone into moving stolen money for criminals.",
    source: "FBI",
    href: "https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/money-mules",
  },
  {
    text: "A Bitcoin payment can send change back to the sender, just like a cash purchase.",
    source: "Bitcoin",
    href: "https://developer.bitcoin.org/devguide/transactions.html#transaction-fees-and-change",
  },
  {
    text: "A fraudulent invoice can come from a supplier’s real email account.",
    ...fraud,
  },
  {
    text: "If a product costs $80 to make, cutting its price from $100 to $90 halves the gross profit per sale.",
    ...sec,
  },
  {
    text: "A scammer can impersonate a company by changing just one letter in its web address.",
    source: "FBI",
    href: "https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/spoofing-and-phishing",
  },
  {
    text: "One Bitcoin wallet can use a different address for every payment it receives.",
    source: "Bitcoin.org",
    href: "https://bitcoin.org/en/protect-your-privacy",
  },
  { ...intelligence, text: "Analysts assess how reliable a source is separately from how credible its claim is." },
  { ...intelligence, text: "A good intelligence report separates observations from the analyst’s interpretation." },
  { ...intelligence, text: "An eyewitness and someone who heard their story offer different kinds of evidence." },
  { ...intelligence, text: "A source trail lets another analyst retrace how a conclusion was reached." },
  { ...sec, text: "A balance sheet captures one moment. An income statement covers a period." },
  { ...sec, text: "A patent can be a business asset even though you can’t touch it." },
  { ...sec, text: "Borrowing money increases cash without creating sales revenue." },
  { ...sec, text: "Inventory ties up money even while the products sit on a shelf." },
  { ...sec, text: "Depreciation can lower reported profit without a cash payment that period." },
  { ...sec, text: "A company’s equity is what remains when you subtract liabilities from assets." },
  { ...sec, text: "A cash flow statement separates operating, investing and financing activities." },
  { ...sec, text: "Gross profit takes out the cost of sales, but not all the costs of running a company." },
  { ...sec, text: "Earnings per share can change even when total earnings stay flat." },
  { ...sec, text: "The notes to financial statements can reveal how a company values its inventory." },
  { ...stocks, text: "A share of stock represents part ownership of a business." },
  { ...stocks, text: "Preferred shareholders usually get dividends before common shareholders." },
  { ...stocks, text: "Common shares typically carry voting rights. Preferred shares often don’t." },
  { ...stocks, text: "A company can reward shareholders with dividends as well as a rising share price." },
  { ...fatf, text: "Money laundering disguises the criminal origin of funds." },
  { ...fatf, text: "Investigators can use financial records to connect hidden assets to their owners." },
  { ...fatf, text: "The Financial Action Task Force was created in 1989." },
  { ...fatf, text: "A money laundering investigation can help victims recover stolen funds." },
  { ...bitcoin, text: "BTC and XBT are both abbreviations for bitcoin." },
  { ...bitcoin, text: "A bitcoin is divisible into 100 million units called satoshis." },
  { ...bitcoin, text: "A Bitcoin payment gets its first confirmation when a block includes it." },
  { ...bitcoin, text: "Each new block after a Bitcoin payment adds another confirmation." },
  { ...bitcoin, text: "A Bitcoin wallet manages the keys used to spend funds, not a pile of digital coins." },
  { ...bitcoin, text: "Bitcoin nodes can independently check the rules of the network." },
  { ...bitcoin, text: "A Bitcoin block is a batch of transactions, not a single transfer." },
  { ...bitcoin, text: "A Bitcoin address can be shared to receive a payment without sharing a private key." },
  { ...crypto, text: "Many crypto payments leave a public record that anyone can inspect." },
  { ...crypto, text: "A fake investment platform can display profits that you can’t withdraw." },
  { ...crypto, text: "A romance scam can start as a friendship and turn into an investment pitch." },
  { ...crypto, text: "A crypto transfer usually can’t be reversed by calling a bank." },
  { ...crypto, text: "A celebrity photo in a crypto ad doesn’t prove the person endorsed the offer." },
  { ...cheque, text: "Your bank balance can show a cheque deposit weeks before anyone spots a forgery." },
  { ...cheque, text: "A fraudulent cheque can carry the name of a real bank." },
  { ...cheque, text: "An overpaying buyer may be trying to get real money back for a fake cheque." },
  { ...cheque, text: "A mystery shopping assignment can be a cover for a fake cheque scam." },
  { ...gift, text: "Someone can spend a gift card using its number and PIN while you still hold it." },
  { ...gift, text: "A gift card receipt can help the issuer investigate a scam." },
  { ...gift, text: "A request for secrecy while buying gift cards is a common pressure tactic." },
  { ...jobs, text: "A work-from-home parcel forwarding job can involve goods bought with stolen cards." },
  { ...jobs, text: "A job listing on a well-known recruitment site can still be fraudulent." },
  { ...jobs, text: "Some fake employers send a cheque for equipment, then demand part of it back." },
  { ...recovery, text: "Scammers sometimes sell lists of people who have already lost money to fraud." },
  { ...recovery, text: "A stranger who knows exactly how much you lost could be running a second scam." },
  { ...fraud, text: "A phone call to a known supplier can expose a fraudulent bank detail change." },
  { ...fraud, text: "Changing payroll deposit details is one target of business email fraud." },
  { ...fraud, text: "Property buyers can be targeted with false payment instructions just before closing." },
  { ...phishing, text: "A fake delivery notification can lure you to a counterfeit sign-in page." },
  { ...phishing, text: "A familiar logo in an email doesn’t verify who sent it." },
  { ...phishing, text: "An unexpected invoice attachment can carry malicious software." },
  { ...phishing, text: "A second login factor can help protect an account even if the password leaks." },
];
