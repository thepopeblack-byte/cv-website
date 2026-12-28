// Fictional situations. "Looks OK" means no obvious red flag in the given details.
export type ScamCase = {
  topic: "Banking" | "Work" | "Crypto" | "Payments" | "Shopping";
  prompt: string;
  redFlag: boolean;
  clue: string;
};

// https://consumer.ftc.gov/consumer-alerts/2024/03/whats-verification-code-why-would-someone-ask-me-it
// https://consumer.ftc.gov/articles/what-know-about-cryptocurrency-scams
// https://consumer.ftc.gov/articles/refund-and-recovery-scams
// https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/business-email-compromise
export const scamCases: ScamCase[] = [
  {
    topic: "Banking",
    prompt: "A caller from your bank wants the code you just received by text.",
    redFlag: true,
    clue: "Never read a login code to a caller, even if the number looks familiar.",
  },
  {
    topic: "Banking",
    prompt: "You open your bank app to sign in. It asks for the code it just sent.",
    redFlag: false,
    clue: "You started the login in the official app and kept the code to yourself.",
  },
  {
    topic: "Banking",
    prompt: "A bank caller tells you to move your savings to a “safe account”.",
    redFlag: true,
    clue: "Hang up and call the number on your card before moving any money.",
  },
  {
    topic: "Work",
    prompt: "A recruiter asks for a gift card to reserve your interview slot.",
    redFlag: true,
    clue: "You should never have to pay a recruiter to get an interview.",
  },
  {
    topic: "Work",
    prompt: "After you apply, the company’s careers portal lets you pick an interview time.",
    redFlag: false,
    clue: "Scheduling through the same portal you applied on is a routine step.",
  },
  {
    topic: "Work",
    prompt: "A new job pays you to receive client money in your personal account and forward it.",
    redFlag: true,
    clue: "This is a warning sign of a money mule scheme: you could be moving stolen funds.",
  },
  {
    topic: "Crypto",
    prompt: "A trader promises to double your crypto in a week, guaranteed.",
    redFlag: true,
    clue: "No trader can guarantee a return like that.",
  },
  {
    topic: "Crypto",
    prompt: "Your wallet shows a network fee before you confirm a transfer you started.",
    redFlag: false,
    clue: "Network fees are normal, but always check the amount and destination.",
  },
  {
    topic: "Crypto",
    prompt: "A stranger says they can recover your stolen crypto if you pay a deposit.",
    redFlag: true,
    clue: "An upfront fee to recover lost money is a classic recovery scam.",
  },
  {
    topic: "Payments",
    prompt: "A supplier emails new bank details and insists you skip the usual checks.",
    redFlag: true,
    clue: "Verify any change by calling a number you already have for the supplier.",
  },
  {
    topic: "Payments",
    prompt: "Your finance team pauses a transfer to verify new bank details by phone.",
    redFlag: false,
    clue: "Calling a known supplier number can catch a fake invoice before payment.",
  },
  {
    topic: "Payments",
    prompt: "Your regular supplier sends a receipt matching the invoice you just paid.",
    redFlag: false,
    clue: "The receipt matches a real payment and asks for nothing more.",
  },
  {
    topic: "Shopping",
    prompt: "A buyer sends a payment screenshot, but your account shows no money. They want the item now.",
    redFlag: true,
    clue: "A screenshot can be faked. Check your own account before handing over the item.",
  },
  {
    topic: "Shopping",
    prompt: "The shop credits your refund to the card you used for the purchase.",
    redFlag: false,
    clue: "A refund to the original payment method is routine.",
  },
  {
    topic: "Shopping",
    prompt: "You open the shop’s app and see a tracking number for your order.",
    redFlag: false,
    clue: "You checked an order you placed, without following an unexpected link.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "Someone claiming to be your bank asks you to install a remote control app.",
    clue: "End the call and contact the bank directly. Don’t give a caller control of your phone.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "You freeze a missing card in your bank app. Its status changes to frozen.",
    clue: "The change matches the action you took in your app.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "A caller says the bank is investigating staff and you must keep the call secret.",
    clue: "Secrecy cuts you off from people who could help you verify the story.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "You call the number printed on your card to check an unfamiliar charge.",
    clue: "You used an independent contact method rather than a number in a message.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "Your phone shows a sign-in approval request while you’re not signing in.",
    clue: "Deny an unexpected approval request and check your account directly.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "Your monthly statement is ready inside the banking app you normally use.",
    clue: "Viewing statements in the app avoids unexpected email links.",
  },
  {
    topic: "Banking", redFlag: true,
    prompt: "A courier arrives unexpectedly to collect your bank card and PIN.",
    clue: "Keep your card and PIN private and contact your bank.",
  },
  {
    topic: "Banking", redFlag: false,
    prompt: "You set a spending alert. Your next purchase triggers that alert.",
    clue: "The timing and amount match the rule you set.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "Your first task in a new job is to deposit a cheque and return the extra money.",
    clue: "The cheque can bounce after you have sent real money.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "An interview invitation appears in your application dashboard for the role you selected.",
    clue: "You can confirm the invitation through the hiring portal.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "A remote job requires you to receive electronics at home and post them overseas.",
    clue: "Reshipping jobs can involve goods bought with stolen payment details.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "Your manager approves a travel expense you filed in the usual finance system.",
    clue: "The approval follows your existing process and matches a real claim.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "A message from your boss asks for gift card codes and says not to call.",
    clue: "Check with your boss through a known channel before spending anything.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "A recruiter asks which time zone to use for your second interview.",
    clue: "A time zone is a routine scheduling detail, not a sensitive credential.",
  },
  {
    topic: "Work", redFlag: true,
    prompt: "A task app says you must deposit money to unlock the wages you earned.",
    clue: "A demand to pay to access wages is a common task scam sign.",
  },
  {
    topic: "Work", redFlag: false,
    prompt: "A colleague checks a purchase request with the budget owner before ordering.",
    clue: "Independent approval helps prevent unauthorised spending.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "A support agent wants a photo of your wallet’s recovery phrase.",
    clue: "Anyone with the recovery phrase could control the wallet.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "Your wallet creates a new receiving address for your next Bitcoin payment.",
    clue: "Wallets can generate fresh addresses for privacy.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "A giveaway promises two coins back for every coin you send first.",
    clue: "A prize that requires an upfront crypto payment is a warning sign.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "A public block explorer shows a transaction without asking you to connect your wallet.",
    clue: "Public transaction records can be viewed without giving access to funds.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "A dating match insists you put savings into an investment app they control.",
    clue: "A personal relationship can be used to steer you into a fake investment.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "Your wallet asks you to review the recipient before sending a payment.",
    clue: "Checking the destination before you approve is a normal safeguard.",
  },
  {
    topic: "Crypto", redFlag: true,
    prompt: "A free digital collectible asks for permission to spend all your tokens.",
    clue: "The permission is far broader than the offer suggests.",
  },
  {
    topic: "Crypto", redFlag: false,
    prompt: "You see a Bitcoin payment gain another confirmation as a new block arrives.",
    clue: "New blocks add confirmations to earlier transactions.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "A stranger claims they paid you by mistake and wants a refund to a different account.",
    clue: "Ask your payment provider to investigate rather than sending a separate transfer.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "Your payment app asks you to check the recipient’s name before you send.",
    clue: "A name check can help catch misdirected payments.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "A client says a payment is stuck until you buy an account upgrade through their link.",
    clue: "Check your account directly. A buyer shouldn’t control your payment setup.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "Your accountant flags the second copy of an invoice before paying it.",
    clue: "A duplicate check can stop the same bill being paid twice.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "Your solicitor’s payment details change by email an hour before a property sale.",
    clue: "Verify the account by calling your solicitor on a previously confirmed number.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "Your company requires two staff approvals before releasing a large transfer.",
    clue: "A second reviewer is a useful check on high-value payments.",
  },
  {
    topic: "Payments", redFlag: true,
    prompt: "A stranger offers a commission for passing payments through your account.",
    clue: "You could end up moving the proceeds of crime.",
  },
  {
    topic: "Payments", redFlag: false,
    prompt: "Your payment provider displays the exchange rate before you confirm a transfer.",
    clue: "An upfront rate lets you check the cost before committing.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "A seller asks you to leave the marketplace and pay with a gift card.",
    clue: "Leaving the platform may remove buyer protection, and gift card funds can be hard to recover.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "You request a return and the shop displays a label in your order history.",
    clue: "The label follows a return you initiated through your own account.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "A competition you never entered asks for a fee to release your prize.",
    clue: "Paying to collect an unexpected prize is a classic warning sign.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "A shop shows delivery costs in your basket before you check out.",
    clue: "You can see the full price before deciding to pay.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "A delivery text demands an urgent fee for a parcel you never ordered.",
    clue: "Check with the courier directly instead of opening the payment link.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "A cashier gives you a gift card receipt and tells you to keep the PIN private.",
    clue: "The receipt can help the issuer investigate a problem with the card.",
  },
  {
    topic: "Shopping", redFlag: true,
    prompt: "The shop’s checkout suddenly names a different business and triples the price.",
    clue: "Stop and verify both the merchant and final charge before paying.",
  },
  {
    topic: "Shopping", redFlag: false,
    prompt: "A shop lets you decline a paid warranty and still buy the item.",
    clue: "The extra service is optional and the choice stays with you.",
  },
];
