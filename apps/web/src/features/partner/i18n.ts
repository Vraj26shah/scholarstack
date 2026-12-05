import { useCallback, useSyncExternalStore } from 'react';

/**
 * The Partner app speaks Hindi first (restaurant owners near campus), with a one-tap switch to
 * English. Every line the owner sees lives here, in both languages.
 */
export type Lang = 'hi' | 'en';

const T = {
  appName: { hi: 'Scholars Stack पार्टनर', en: 'Scholars Stack Partner' },
  // Sign-in
  signInTitle: { hi: 'अपने रेस्टोरेंट या दुकान में लॉग इन करें', en: 'Sign in to your restaurant or shop' },
  mobile: { hi: 'मोबाइल नंबर', en: 'Mobile number' },
  pin: { hi: '4 अंकों का PIN', en: '4-digit PIN' },
  signIn: { hi: 'लॉग इन', en: 'Sign in' },
  firstTime: { hi: 'पहली बार? सेटअप कोड डालें', en: 'First time? Use your setup code' },
  haveCode: { hi: 'PIN है? लॉग इन करें', en: 'Have a PIN? Sign in' },
  setupCode: { hi: '6 अंकों का सेटअप कोड', en: '6-digit setup code' },
  setupHelp: {
    hi: 'सेटअप कोड Scholars Stack से मिलेगा। फिर अपना नया 4 अंकों का PIN चुनें।',
    en: 'Scholars Stack gives you the setup code. Then choose your new 4-digit PIN.',
  },
  newPin: { hi: 'नया PIN चुनें', en: 'Choose a new PIN' },
  savePin: { hi: 'PIN सेव करें और लॉग इन करें', en: 'Save PIN and sign in' },
  continue: { hi: 'आगे बढ़ें', en: 'Continue' },
  everySale: { hi: 'हर बिक्री', en: 'Every sale' },
  latestSales: {
    hi: 'आख़िरी {n} दिख रही हैं। बाक़ी देखने के लिए छोटा समय चुनें।',
    en: 'Showing the latest {n}. Pick a shorter period to see the rest.',
  },
  showAll: { hi: 'सब देखें', en: 'Show all' },
  paidUpiTag: { hi: 'UPI से पैसे मिले', en: 'Paid by UPI' },
  notCollectedPaid: { hi: 'पैसे मिले, लेने नहीं आए', en: 'Paid, not collected' },
  welcomeBack: { hi: 'अपना PIN डालें', en: 'Enter your PIN' },
  changeNumber: { hi: 'नंबर बदलें', en: 'Change number' },
  enterSetupCode: { hi: 'सेटअप कोड डालें', en: 'Enter your setup code' },
  newPinHelp: {
    hi: 'अब 4 अंकों का PIN चुनें। अगली बार सिर्फ़ यही PIN डालना होगा।',
    en: 'Now choose a 4-digit PIN. Next time you only type this PIN.',
  },
  confirmPin: { hi: 'PIN दोबारा डालें', en: 'Enter the PIN again' },
  confirmPinHelp: { hi: 'पक्का करने के लिए वही PIN फिर से डालें।', en: 'Type the same PIN again to confirm.' },
  pinsDiffer: { hi: 'दोनों PIN अलग हैं। फिर से चुनें।', en: 'The two PINs were different. Choose again.' },
  notRegistered: {
    hi: 'यह नंबर जुड़ा नहीं है। Scholars Stack से बात करें।',
    en: 'This number isn’t registered. Talk to Scholars Stack.',
  },
  forgotPinCode: { hi: 'PIN भूल गए? सेटअप कोड डालें', en: 'Forgot your PIN? Use a setup code' },
  forgot: { hi: 'मदद चाहिए? Scholars Stack को कॉल करें', en: 'Need help? Call Scholars Stack' },
  pleaseWait: { hi: 'रुकिए…', en: 'Please wait…' },
  signingIn: { hi: 'PIN जाँच रहे हैं…', en: 'Checking your PIN…' },
  settingUp: { hi: 'कोड जाँचकर PIN सेट कर रहे हैं…', en: 'Checking the code and setting your PIN…' },
  dontClose: { hi: 'ऐप बंद न करें। बस कुछ सेकंड।', en: 'Keep the app open. It takes a few seconds.' },
  otherAccount: {
    hi: 'यह ऐप सिर्फ़ रेस्टोरेंट और दुकान मालिकों के लिए है। अपने नंबर और PIN से लॉग इन करें। अभी लॉग इन:',
    en: 'This app is for restaurant and shop owners only. Sign in with your number and PIN. Signed in now as',
  },
  notOwner: {
    hi: 'यह खाता किसी रेस्टोरेंट या दुकान से जुड़ा नहीं है। Scholars Stack से बात करें।',
    en: 'This account isn’t linked to a restaurant or shop. Talk to Scholars Stack.',
  },
  // Shop switch
  open: { hi: 'दुकान खुली है', en: 'Shop is open' },
  closed: { hi: 'दुकान बंद है', en: 'Shop is closed' },
  openShort: { hi: 'खुली', en: 'Open' },
  closedShort: { hi: 'बंद', en: 'Closed' },
  openHint: { hi: 'छात्र अभी ऑर्डर कर सकते हैं', en: 'Students can order now' },
  closedHint: { hi: 'अभी कोई ऑर्डर नहीं आएगा', en: 'No orders will come in' },
  // Tabs
  tabOrders: { hi: 'ऑर्डर', en: 'Orders' },
  tabSales: { hi: 'हिसाब', en: 'Sales' },
  tabMenu: { hi: 'मेनू', en: 'Menu' },
  tabMore: { hi: 'और', en: 'More' },
  // Orders
  newOrders: { hi: 'नए ऑर्डर', en: 'New orders' },
  openPlace: { hi: 'खोलें', en: 'Open' },
  inKitchen: { hi: 'बन रहे हैं', en: 'Being made' },
  readyList: { hi: 'तैयार', en: 'Ready' },
  noOrdersTitle: { hi: 'सब तैयार है', en: 'All set' },
  noOrders: {
    hi: 'अभी कोई ऑर्डर नहीं। नया ऑर्डर आते ही घंटी बजेगी।',
    en: 'No orders right now. A bell rings when one comes in.',
  },
  accept: { hi: 'स्वीकार करें', en: 'Accept' },
  payDue: { hi: 'पहले UPI से पैसे आएँगे, फिर बनाना है', en: 'Paid first by UPI: waiting for the money' },
  payClaimed: {
    hi: 'छात्र कहता है पैसे भेज दिए। अपना UPI ऐप देखें।',
    en: 'The student says they paid. Check your UPI app.',
  },
  payReceived: { hi: 'पैसे मिल गए', en: 'Payment received' },
  paidDone: { hi: 'UPI से पैसे मिल गए ✓', en: 'Paid by UPI ✓' },
  payNoScreenshot: {
    hi: 'सिर्फ़ अपने UPI ऐप या बैंक SMS में देखकर दबाएँ, स्क्रीनशॉट पर भरोसा न करें।',
    en: 'Only tap after seeing it in your own UPI app or bank SMS, never from a screenshot.',
  },
  newCustomer: { hi: 'नया ग्राहक', en: 'New customer' },
  pastOrders: { hi: 'ऑर्डर लिए', en: 'orders' },
  notCollected: { hi: 'बार लेने नहीं आए', en: 'not collected' },
  noShow: { hi: 'ग्राहक लेने नहीं आया', en: "Didn't collect" },
  noShowSure: {
    hi: 'पक्का? यह छात्र के रिकॉर्ड में गिना जाएगा। 2 बार पर उसे पहले पैसे देने होंगे।',
    en: "Sure? It counts on the student's record. After 2, they must pay first.",
  },
  noShowYes: { hi: 'हाँ, नहीं आया', en: 'Yes, mark it' },
  refundPaid: {
    hi: 'पैसे मिल चुके हैं: रद्द करें तो छात्र को UPI से लौटाएँ।',
    en: 'Already paid: if you cancel, return the money by UPI.',
  },
  reject: { hi: 'मना करें', en: 'Reject' },
  markReady: { hi: 'तैयार है', en: 'Ready' },
  markDone: { hi: 'दे दिया', en: 'Handed over' },
  // Handing over with the student's code
  codeAsk: {
    hi: 'देते समय छात्र के फ़ोन पर दिख रहा 4 अंकों का कोड डालें',
    en: "When you hand it over, type the 4-digit code on the student's phone",
  },
  codeLabel: { hi: 'छात्र का 4 अंकों का कोड', en: "Student's 4-digit code" },
  handOver: { hi: 'दे दिया', en: 'Hand over' },
  withoutCode: { hi: 'कोड नहीं है? बिना कोड के दें', en: 'No code? Hand over without it' },
  withoutCodeSure: {
    hi: 'बिना कोड के, छात्र से पूछा जाएगा कि खाना मिला या नहीं। मना करे तो एडमिन फ़ैसला करेगा। कोड ही आपका सबूत है।',
    en: 'Without the code, the student is asked if they got it. If they say no, the admin decides. The code is your proof.',
  },
  withoutCodeYes: { hi: 'हाँ, बिना कोड के दें', en: 'Yes, without code' },
  back: { hi: 'वापस', en: 'Back' },
  updateTitle: { hi: 'ऐप का नया वर्ज़न आ गया है', en: 'A new version of the app is ready' },
  updateBody: {
    hi: 'बैक बटन अब ठीक चलता है और ऐप तेज़ है। एक बार अपडेट करें, आपका डेटा वैसा ही रहेगा।',
    en: 'The Back button works properly now. Update once; your data stays as it is.',
  },
  updateNow: { hi: 'अभी अपडेट करें', en: 'Update now' },
  updateInChrome: {
    hi: 'यह लिंक Chrome में खोलें, फिर डाउनलोड हुई फ़ाइल पर टैप करें:',
    en: 'Open this link in Chrome, then tap the downloaded file:',
  },
  copyLink: { hi: 'लिंक कॉपी करें', en: 'Copy link' },
  copied: { hi: 'कॉपी हो गया', en: 'Copied' },
  later: { hi: 'बाद में', en: 'Later' },
  needsLook: { hi: 'ध्यान दें', en: 'Needs a look' },
  phoneAfterAccept: {
    hi: 'ऑर्डर स्वीकार करने पर नंबर दिखेगा। तब तक चैट करें।',
    en: 'Their number shows once you accept. Chat meanwhile.',
  },
  moreFees: { hi: 'फ़ीस और हिसाब', en: 'Fees & settlement' },
  hintFees: { hi: 'हर ऑर्डर की फ़ीस, भुगतान, महीने का हिसाब', en: 'Fee per order, payments, monthly statement' },
  typeLateCode: { hi: 'कोड मिल गया? डालें', en: 'Got the code? Type it' },
  handedCode: { hi: '✓ दे दिया · कोड सही था', en: '✓ Handed over · code matched' },
  handedStudent: { hi: '✓ छात्र ने कहा खाना मिल गया', en: '✓ The student said they got it' },
  handedRestaurant: {
    hi: '✓ दे दिया · छात्र ने आपका कोड डाला',
    en: '✓ Handed over · the student typed your code',
  },
  yourCode: { hi: 'आपका कोड', en: 'Your code' },
  yourCodeHint: {
    hi: 'या यह कोड छात्र को दिखाएँ: वह अपने फ़ोन में डालकर बताएगा कि खाना मिल गया।',
    en: 'Or show this to the student: they type it to confirm they got it.',
  },
  handedOwner: {
    hi: 'बिना कोड के दिया · छात्र की पुष्टि का इंतज़ार',
    en: 'Handed over without code · waiting for the student',
  },
  disputeNotReceived: {
    hi: '⚠ छात्र कह रहा है खाना नहीं मिला। मिला था तो उसका कोड डालें।',
    en: '⚠ The student says it never reached them. If it did, type their code.',
  },
  disputeNoShow: {
    hi: '⚠ छात्र कह रहा है कि उसने ऑर्डर लिया था। एडमिन फ़ैसला करेगा।',
    en: '⚠ The student says they did collect it. The admin will decide.',
  },
  disputeForStudent: { hi: 'एडमिन ने छात्र के पक्ष में फ़ैसला किया।', en: 'The admin sided with the student.' },
  disputeForYou: { hi: 'एडमिन ने आपके पक्ष में फ़ैसला किया।', en: 'The admin sided with you.' },
  disputeSettled: { hi: 'सुलझ गया: खाना मिल गया था।', en: 'Settled: it reached them.' },
  call: { hi: 'कॉल', en: 'Call' },
  chat: { hi: 'चैट', en: 'Chat' },
  delivery: { hi: 'डिलीवरी', en: 'Delivery' },
  pickup: { hi: 'खुद लेने आएंगे', en: 'Pickup' },
  minsAgo: { hi: 'मिनट पहले', en: 'min ago' },
  justNow: { hi: 'अभी', en: 'just now' },
  rejectWhy: { hi: 'मना क्यों कर रहे हैं?', en: 'Why are you rejecting it?' },
  reasonSoldOut: { hi: 'सामान खत्म', en: 'Sold out' },
  reasonBusy: { hi: 'बहुत ऑर्डर हैं', en: 'Too busy' },
  reasonClosed: { hi: 'दुकान बंद हो रही है', en: 'Closing now' },
  reasonFar: { hi: 'डिलीवरी नहीं हो पाएगी', en: 'Can’t deliver there' },
  cancel: { hi: 'रहने दें', en: 'Cancel' },
  autoCancel: {
    hi: '10 मिनट में जवाब न देने पर ऑर्डर रद्द हो जाएगा',
    en: 'Cancels by itself after 10 minutes without an answer',
  },
  tapToHear: { hi: 'घंटी चालू करने के लिए एक बार टैप करें', en: 'Tap once to switch the order bell on' },
  // Sales
  today: { hi: 'आज', en: 'Today' },
  week: { hi: 'इस हफ़्ते', en: 'This week' },
  month: { hi: 'इस महीने', en: 'This month' },
  year: { hi: 'इस साल', en: 'This year' },
  // Customers
  searchCustomers: { hi: 'नाम या नंबर से खोजें', en: 'Search by name or number' },
  customersHint: { hi: 'पिछले 90 दिनों में ऑर्डर करने वाले छात्र', en: 'Students who ordered in the last 90 days' },
  noCustomers: { hi: 'अभी कोई ग्राहक नहीं।', en: 'No customers yet.' },
  ordersCount: { hi: 'ऑर्डर', en: 'orders' },
  lastOrder: { hi: 'आख़िरी ऑर्डर', en: 'Last order' },
  firstOrder: { hi: 'पहला ऑर्डर', en: 'First order' },
  spentTotal: { hi: 'कुल ख़र्च', en: 'Spent' },
  avgOrder: { hi: 'औसत ऑर्डर', en: 'Average order' },
  visits: { hi: 'मेनू देखने आए', en: 'Visited your menu' },
  days: { hi: 'दिन', en: 'days' },
  completedOrders: { hi: 'पूरे हुए', en: 'Completed' },
  cancelledByThem: { hi: 'छात्र ने रद्द किए', en: 'They cancelled' },
  declinedByYou: { hi: 'आपने मना किए', en: 'You declined' },
  unanswered: { hi: 'जवाब नहीं दिया', en: 'Not answered' },
  notCollectedHere: { hi: 'लेने नहीं आए', en: 'Not collected' },
  everywhere: { hi: 'सब रेस्टोरेंट में (60 दिन)', en: 'all restaurants (60 days)' },
  favourites: { hi: 'सबसे पसंदीदा', en: 'Favourites' },
  usualTime: { hi: 'आमतौर पर ऑर्डर का समय', en: 'Usually orders at' },
  orderHistory: { hi: 'सारे ऑर्डर', en: 'Every order' },
  monthly: { hi: 'हर महीने का ख़र्च', en: 'Spending by month' },
  blockedTag: { hi: 'ब्लॉक', en: 'Blocked' },
  tiffinTag: { hi: 'टिफ़िन', en: 'Tiffin' },
  record12: { hi: 'पिछले 12 महीनों का पूरा हिसाब', en: 'Their full record, last 12 months' },
  statusPlaced: { hi: 'नया', en: 'New' },
  statusAccepted: { hi: 'बन रहा', en: 'Being made' },
  statusReady: { hi: 'तैयार', en: 'Ready' },
  statusDone: { hi: 'दे दिया', en: 'Delivered' },
  statusRejected: { hi: 'मना किया', en: 'Declined' },
  statusCancelled: { hi: 'रद्द', en: 'Cancelled' },
  earned: { hi: 'कमाई', en: 'Earned' },
  orders: { hi: 'ऑर्डर', en: 'Orders' },
  visitors: { hi: 'लोगों ने मेनू देखा', en: 'People saw your menu' },
  vsBefore: { hi: 'पिछली बार से', en: 'vs before' },
  best: { hi: 'सबसे ज़्यादा बिकने वाला', en: 'Best seller' },
  dishes: { hi: 'हर चीज़ की बिक्री', en: 'Sales by dish' },
  slow: { hi: 'कम बिकने वाली चीज़ें', en: 'Slow dishes' },
  slowHint: {
    hi: 'ये मेनू में हैं पर इस बार बहुत कम बिकीं। दाम या फ़ोटो बदलकर देखें।',
    en: 'On your menu but barely sold this time. Try a new price or photo.',
  },
  busiest: { hi: 'सबसे व्यस्त समय', en: 'Busiest time' },
  busiestDay: { hi: 'सबसे व्यस्त दिन', en: 'Busiest day' },
  sold: { hi: 'बिके', en: 'sold' },
  noSales: { hi: 'इस समय में अभी कोई बिक्री नहीं।', en: 'No sales in this period yet.' },
  up: { hi: 'बढ़ा', en: 'up' },
  down: { hi: 'घटा', en: 'down' },
  // Menu
  menuHint: {
    hi: 'जो चीज़ खत्म हो जाए उसे "खत्म" कर दें। छात्र उसे ऑर्डर नहीं कर पाएंगे।',
    en: 'Switch a dish to "Sold out" when it runs out. Students can’t order it then.',
  },
  available: { hi: 'मिल रहा है', en: 'Available' },
  soldOut: { hi: 'खत्म', en: 'Sold out' },
  price: { hi: 'दाम ₹', en: 'Price ₹' },
  save: { hi: 'बदलाव सेव करें', en: 'Save changes' },
  saved: { hi: 'सेव हो गया', en: 'Saved' },
  unsaved: { hi: 'बदलाव सेव नहीं हुए', en: 'Changes not saved' },
  // More
  fullDashboard: { hi: 'पूरा डैशबोर्ड', en: 'Full dashboard' },
  moreTiffin: { hi: 'टिफ़िन', en: 'Tiffin' },
  moreCustomers: { hi: 'ग्राहक', en: 'Customers' },
  moreOffers: { hi: 'ऑफ़र', en: 'Offers' },
  moreWeek: { hi: 'हफ़्ते का मेनू', en: 'Weekly menu' },
  moreDetails: { hi: 'दुकान की जानकारी और समय', en: 'Details & timings' },
  morePhotos: { hi: 'मेनू और फ़ोटो बदलें', en: 'Edit menu & photos' },
  moreBlocked: { hi: 'ब्लॉक किए गए', en: 'Blocked' },
  moreReviews: { hi: 'रेटिंग और रिव्यू', en: 'Ratings & reviews' },
  hintReviews: { hi: 'छात्रों ने क्या कहा, और आपका जवाब', en: 'What students said, and your replies' },
  moreItems: { hi: 'सामान और फ़ोटो बदलें', en: 'Edit items & photos' },
  hintItems: { hi: 'सामान जोड़ें, दाम और फ़ोटो बदलें', en: 'Add items, change prices and photos' },
  moreShopDetails: { hi: 'दुकान की जानकारी और समय', en: 'Details & hours' },
  hintShopDetails: {
    hi: 'नाम, पता, फ़ोन, खुलने का समय, प्रिंट के दाम',
    en: 'Name, place, phone, opening hours, print prices',
  },
  groupItems: { hi: 'सामान', en: 'Your items' },
  printFile: { hi: 'फ़ाइल खोलें', en: 'Open file' },
  customerStars: { hi: 'ग्राहक रेटिंग', en: 'as a customer' },
  moreAlerts: { hi: 'ऑर्डर की घंटी', en: 'Order alerts' },
  hintAlerts: { hi: 'फ़ोन बंद हो तब भी नए ऑर्डर की सूचना', en: 'Hear new orders even with the app closed' },
  hintPhotos: { hi: 'चीज़ें जोड़ें, दाम और फ़ोटो बदलें', en: 'Add dishes, change prices and photos' },
  hintOffers: { hi: 'कोड, डील और कॉम्बो', en: 'Codes, deals and combos' },
  hintTiffin: { hi: 'आज किसे टिफ़िन देना है', en: 'Who gets a tiffin today' },
  hintCustomers: { hi: 'जिन्होंने पिछले 90 दिन में ऑर्डर किया', en: 'Everyone who ordered in the last 90 days' },
  hintWeek: { hi: 'हर दिन का नाश्ता, खाना और रात का खाना', en: 'Each day’s breakfast, lunch and dinner' },
  hintDetails: {
    hi: 'नाम, पता, फ़ोन, समय, रोज़ के ऑर्डर की सीमा',
    en: 'Name, place, phone, timings, daily limit',
  },
  hintBlocked: { hi: 'जिन छात्रों को आपने रोका है', en: 'Students you stopped from ordering' },
  editMenu: { hi: 'मेनू, दाम और फ़ोटो बदलें', en: 'Edit menu, prices & photos' },
  groupToday: { hi: 'रोज़ का काम', en: 'Every day' },
  groupMenu: { hi: 'मेनू', en: 'Your menu' },
  groupShop: { hi: 'दुकान', en: 'Your shop' },
  setupTitle: { hi: 'फ़ोन सेटअप: घंटी कभी न छूटे', en: 'Phone setup: never miss the ring' },
  setupLead: {
    hi: 'कुछ फ़ोन बैटरी बचाने के लिए ऐप बंद कर देते हैं। नीचे सब ✓ कर दें, फिर फ़ोन लॉक होने पर भी नए ऑर्डर की घंटी बजेगी।',
    en: 'Some phones stop apps to save battery. Make everything below ✓ and the new-order ring works even with the phone locked.',
  },
  setupNotifications: { hi: 'सूचनाएं चालू', en: 'Notifications on' },
  setupNotificationsHint: { hi: 'नए ऑर्डर और मैसेज दिखें', en: 'Show new orders and messages' },
  setupBattery: { hi: 'बैटरी बचत से बाहर', en: 'Not limited by battery saver' },
  setupBatteryHint: { hi: 'ताकि फ़ोन ऐप को बंद न करे', en: 'So the phone never stops the app' },
  setupAutostart: { hi: 'अपने-आप चालू (Autostart)', en: 'Autostart' },
  setupAutostartHint: { hi: 'इस फ़ोन पर इसे भी चालू करें', en: 'Turn this on too, on this phone' },
  setupOpen: { hi: 'खोलें', en: 'Open' },
  setupAllow: { hi: 'चालू करें', en: 'Allow' },
  language: { hi: 'भाषा', en: 'Language' },
  support: { hi: 'Scholars Stack को कॉल करें', en: 'Call Scholars Stack' },
  logout: { hi: 'लॉग आउट', en: 'Sign out' },
  logoutSure: { hi: 'लॉग आउट करें? नए ऑर्डर की घंटी बंद हो जाएगी।', en: 'Sign out? The new-order bell stops.' },
  retry: { hi: 'फिर से कोशिश करें', en: 'Try again' },
  offline: { hi: 'इंटरनेट नहीं है', en: 'No internet' },
} satisfies Record<string, Record<Lang, string>>;

export type TextKey = keyof typeof T;

const KEY = 'ss_partner_lang';
const listeners = new Set<() => void>();

function readLang(): Lang {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'hi';
  } catch {
    return 'hi';
  }
}

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // storage blocked: the switch still works until reload
  }
  current = lang;
  for (const l of listeners) l();
}

let current: Lang | null = null;
const snapshot = (): Lang => {
  if (current === null) current = readLang();
  return current;
};

/** The owner's language and a translator for it. */
export function useT() {
  const lang = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    snapshot,
    () => 'hi' as Lang,
  );
  const t = useCallback((k: TextKey) => T[k][lang], [lang]);
  return { lang, t };
}
