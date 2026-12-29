// Fictional cases. "Looks OK" means no clear warning in the details shown.
// https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/business-email-compromise
// https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams
// https://consumer.ftc.gov/articles/what-know-about-cryptocurrency-scams
// https://consumer.ftc.gov/articles/job-scams
// https://consumer.ftc.gov/articles/online-shopping
// https://support.apple.com/en-vn/118270
// https://support.metamask.io/more-web3/dapps/why-am-i-being-asked-to-connect-to-a-dapp/
export type ScamCase = {
  topic: "Banking" | "Work" | "Crypto" | "Payments" | "Shopping";
  prompt: string;
  redFlag: boolean;
  clue: string;
};

export const scamCases: ScamCase[] = [
  {
    topic: "Banking", redFlag: true,
    prompt: "The caller knows your last purchase. To dispute it, they ask for a code labelled “Add device”.",
    clue: "The code adds a device. Knowing a purchase doesn’t prove who’s calling.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "Your card shows two hotel entries. One is a pending hold, the other is the agreed final bill.",
    clue: "A hold isn’t a second settled payment. Watch that it clears.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "Your bank’s usual text thread says your card is frozen. The alert links to a form for your PIN.",
    clue: "A familiar thread doesn’t make a PIN request safe. Open the bank app yourself.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "Your bank declines a purchase abroad. In the app you open yourself, it asks if you tried it.",
    clue: "The bank is checking an attempt you recognise, not asking you to approve a new payment.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "During a password reset, your bank app asks you to approve a transfer of your entire balance.",
    clue: "Read the action, not just the timing. A transfer would move money.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "Your physical card ends in 31. Your receipt shows 87, the device card number in your phone wallet.",
    clue: "The receipt matches the digital card you used. Its number can differ from the plastic card.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "A caller offers to let you call back. The only number they suggest is in a text they just sent.",
    clue: "The caller controls both channels. Use the number on your card instead.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "After you report a lost card, your bank app shows the old card blocked and a replacement on its way.",
    clue: "Both changes follow the report you made. No one asks you to move funds.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "A fraud alert lists a real debit. The agent wants you to share your screen while you sign in.",
    clue: "A real debit doesn’t justify showing a caller your private banking session.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "You open your bank app to raise a transfer limit. It shows the new limit and a delay before it applies.",
    clue: "The delay applies to the change you requested. You aren’t being asked to bypass it.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "You’re still using your old phone. Your bank confirms a new phone is now authorised on your account.",
    clue: "An unrequested device change needs a check with your bank right away.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "You call the number on your card. An agent asks which of three purchases you’re disputing.",
    clue: "You chose the contact route and the question identifies the charge, not your login details.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "Your dispute is marked resolved. Security alerts now go to an email address you don’t recognise.",
    clue: "Someone else could receive your alerts. Contact your bank through a known channel.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "You tap “Reveal card number” in your bank app. Your phone asks for your fingerprint.",
    clue: "The extra check protects details you requested. You aren’t sending them to someone.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "A bank officer offers to reverse a charge. The refund instructions say to buy credit for a mobile number.",
    clue: "Buying airtime sends value out. It doesn’t reverse the original charge.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "Two days after you deposit a cheque, your bank shows the amount in your balance but marks it uncleared.",
    clue: "The bank is distinguishing a deposit from cleared funds. Don’t forward the money.",
  },

  {
    topic: "Work", redFlag: true,
    prompt: "You pass a video interview. The offer depends on buying a laptop from the recruiter’s private seller.",
    clue: "A convincing interview doesn’t explain why you must pay a particular seller.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "A recruiter uses a different company name. The employer’s own careers page lists that agency for this role.",
    clue: "The employer independently confirms the agency’s role. Still check the individual contact.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "A colleague requests a payroll change. You call their saved extension and they deny sending the email.",
    clue: "The independent check contradicts the request. Stop the change and report it.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "On your first day, HR directs you to the company portal you already use to enter your pay details.",
    clue: "Payroll details go through an established system after hiring, not to a recruiter in chat.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "Your director’s voice note gets the project right but asks you to approve both sides of a payment.",
    clue: "A familiar voice isn’t a reason to bypass independent approval.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "A colleague sends a revised project budget. The approval log shows the budget owner signed off after the edit.",
    clue: "The approval covers the revised version, not an earlier figure.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "An interview test uses sample invoices. The final task asks you to move real client funds through your account.",
    clue: "A skills test shouldn’t make you a middleman for other people’s money.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "A prospect wants a sample report. Your manager sends a fictional case instead of a client file.",
    clue: "The example shows the work without exposing real client information.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "A calendar invite from a known client asks for permission to read all your email before you can RSVP.",
    clue: "Reading your inbox goes far beyond responding to a meeting invite.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "A new contractor needs a sales report. You give them read-only access to that report until Friday.",
    clue: "Access is limited to the task and ends at a set time.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "A job platform paid for your first two tasks. Your next payout requires a refundable top-up.",
    clue: "Small early payouts don’t justify paying to release earnings.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "A new employer offers equipment. You confirm with HR that the company will pay the supplier directly.",
    clue: "The company handles the purchase. You aren’t asked to cash a cheque or send money.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "A grant reviewer offers private feedback. They also offer a guaranteed award for a personal consulting fee.",
    clue: "A private payment tied to a guaranteed funding decision is a conflict worth reporting.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "An event organiser asks for a headshot and the public bio you approved for the speaker page.",
    clue: "The request fits the public listing and asks for no private credentials.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "The auditor’s email has the correct case number but asks for staff tax files in a personal cloud folder.",
    clue: "A correct reference doesn’t authorise a new destination for confidential files.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "A vendor offers a discount for early payment. Finance checks the signed contract and finds the same terms.",
    clue: "The incentive is documented in the existing agreement rather than invented in a message.",
  },

  {
    topic: "Crypto", redFlag: true,
    prompt: "A wallet address in your history has the right first and last digits. The middle differs from your saved payee.",
    clue: "A partial match isn’t enough. Verify the entire destination with the intended recipient.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "An exchange shows your deposit as pending. Its published policy requires six confirmations and you have four.",
    clue: "The delay fits the exchange’s stated rule. No extra payment is needed in this example.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "You scan a code to receive tokens. Your wallet asks you to authorise spending by a new app.",
    clue: "Receiving a transfer doesn’t require giving another app permission to spend your tokens.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "A client asks for the transaction ID of a public payment you sent them, not a wallet login.",
    clue: "The ID lets the recipient look up that payment. It doesn’t grant control of your wallet.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "The buyer’s payment is confirmed on the explorer. The receiving address belongs to someone else.",
    clue: "A confirmed transfer to another address is not proof that you were paid.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "Your hardware wallet shows the full address and amount you verified separately before sending.",
    clue: "You checked the transaction on the device against an independent record.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "A trading site shows a profit. To withdraw it, you must send a separate tax payment to a chat agent.",
    clue: "A screen balance isn’t proof of funds. A separate payment to unlock them is a warning.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "You cancel a swap before signing. Your wallet shows a quote in its history but no outgoing transfer.",
    clue: "A price quote isn’t an executed swap. The history matches your cancellation.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "The token name and amount match. Its contract differs from the issuer’s listing for this network.",
    clue: "A name can be copied. Check the issuer’s contract for the specific network.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "A wallet you follow receives tokens from an exchange. The analyst leaves the wallet owner unidentified.",
    clue: "Receiving funds from a service doesn’t prove who controls the receiving address.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "The payment receipt shows today’s invoice number. The transaction ID is the one you credited last month.",
    clue: "A new receipt can reuse an old transfer. Check for a separate payment before releasing goods.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "Your password change triggers a withdrawal hold, exactly as the exchange’s published policy describes.",
    clue: "The hold follows a change you made and matches a rule you checked independently.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "A recovery agent shares a real map of the stolen funds. They promise a reversal if you pay a release fee.",
    clue: "Seeing a public trail doesn’t give someone the power to return the funds.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "Your team’s wallet needs two approvals. The first signer approves, but the funds haven’t moved yet.",
    clue: "One approval is short of the threshold set for this wallet.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "You ask a wallet tool to show your balance. The signature screen says “Transfer ownership”.",
    clue: "The requested action changes control. It isn’t a balance check.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "Your exchange changes a deposit address. You check the full address in your own account before use.",
    clue: "You checked the destination at its source instead of relying on a message.",
  },

  {
    topic: "Payments", redFlag: true,
    prompt: "A supplier confirms new bank details by phone. You used the number printed only on the revised invoice.",
    clue: "Both pieces of evidence came from the same document. Call a contact you already had.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "Your invoice names a different payee. The signed contract identifies that firm as the collection agent.",
    clue: "The agreement explains the payee. Still verify the specific account before paying.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "A client wants an overpayment returned today. Your own account shows the original payment is still pending.",
    clue: "A pending credit may not settle. Ask the payment provider to handle the return.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "A payment request has a new invoice number. It covers the next month of a contract you checked.",
    clue: "It covers a different billing period, not a second charge for the same work.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "An email in the usual invoice thread changes the bank account. Your saved supplier contact denies the change.",
    clue: "A genuine thread can contain a false instruction. Hold the transfer and investigate.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "Your transfer arrives short. The difference matches the receiving fee disclosed on both receipts.",
    clue: "The recorded fee explains the difference without a request for extra money.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "You’re owed a dinner refund. Your friend’s payment notification has a button labelled “Pay request”.",
    clue: "That button would send money, not collect what you’re owed.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "Two transfers reach one contractor on the same day. Each matches a different approved milestone.",
    clue: "Two payments aren’t duplicates if each has its own documented purpose.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "A vendor divides one purchase into two bills and says this will avoid your second approval step.",
    clue: "The split is explicitly designed to avoid review of a single purchase.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "A customer disputes a charge. You handle it inside the payment provider’s existing dispute case.",
    clue: "The provider records the dispute. A separate refund could lead to paying twice.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "Your payment app shows a familiar name. The recipient handle differs by one letter from the one you confirmed.",
    clue: "Display names can match different accounts. Verify the handle before sending.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "A charity changes its payment provider. You verify the change with its office using last year’s contact records.",
    clue: "You confirmed the change through a contact independent of the new request.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "A shop confirms your annual subscription ended. The next bill includes another full year of service.",
    clue: "The renewal conflicts with the cancellation. Check the dates before accepting the charge.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "Before retrying a failed transfer, you confirm the reversal and check the recipient wasn’t paid.",
    clue: "You checked both ends before risking a second payment.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "The invoice total is correct. A new line tells you to send the VAT portion to the sales rep’s personal account.",
    clue: "The total hides a change of destination. Verify the instruction with the supplier.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "Your card statement shows a parent company. Its legal name and the amount match the receipt from the shop.",
    clue: "The receipt explains why the billing name differs from the shop sign.",
  },

  {
    topic: "Shopping", redFlag: true,
    prompt: "A buyer pays through the marketplace but asks you to ship to a different address in a private message.",
    clue: "Use the platform’s process to change delivery details before shipping.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "A parcel arrives in two boxes on different days. Your order page lists two tracking numbers and one charge.",
    clue: "The split delivery matches the order record. There’s no extra bill.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "A courier asks for your delivery code over the phone. The app says to share it only with the parcel in hand.",
    clue: "Sharing early could confirm delivery before you receive anything.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "A shop asks for a collection code at the counter. The item is there and your order page gives that instruction.",
    clue: "The code is for this handover at the expected location, not for account access.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "A ticket seller shows a valid booking. They ask for a friends-only transfer instead of the resale checkout.",
    clue: "A booking screenshot doesn’t transfer a ticket. The new route may remove purchase protection.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "An item costs less than advertised. Your basket shows a loyalty voucher you earned last week.",
    clue: "The price change has a matching credit in your own account.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "A shop has hundreds of glowing reviews. Nearly all describe a kettle, but the listing is for a camera.",
    clue: "The reviews may belong to a different listing. Don’t rely on the star count.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "Your refund starts when the courier scans the return, just as the store’s policy promised.",
    clue: "The timing follows the store’s published return terms.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "The seller issues a tracking number. The carrier shows delivery two days before you placed the order.",
    clue: "The timeline doesn’t fit this purchase. Check the shipment through the marketplace.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "Your shopping app asks you to review a replacement item and its price before the grocery order leaves.",
    clue: "You can check the substitution and decide whether to accept the new price.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "The seller offers a refund once you close the dispute. The platform says closed cases can’t be reopened.",
    clue: "Closing first would remove your route to a remedy before you receive anything.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "You paid partly with store credit. The refund splits between your card and credit in the original amounts.",
    clue: "Each portion is going back to its original payment method.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "A seller wants a photo of both sides of your payment card to confirm a warranty claim.",
    clue: "A warranty check should not expose your card security code. Use the seller’s official support.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "A refurbished phone has a shorter warranty. The listing and checkout both show the same term before you pay.",
    clue: "A shorter warranty is a trade-off you can review, not a hidden change here.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "The checkout says “one sample”. The small print authorises a new full-price shipment every four weeks.",
    clue: "The payment terms turn a one-off sample into a recurring order.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "The seller ships from another city. The dispatch location matches the warehouse listed when you ordered.",
    clue: "A warehouse can be separate from a storefront. The shipping record matches the order.",
  },
];
