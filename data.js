/* =====================================================================
   data.js  -  ALL EDITABLE CONTENT
   Change names, prices, services or news here. No other file needs to
   be touched for text/price updates.
   ===================================================================== */


/* ---------- MOTORCYCLE MODELS ----------
   id       : unique name used internally (no spaces)
   name     : text shown to visitors
   type     : "Scooter", "Sport" or "Underbone" (shown under the name)
   cc       : engine size
   price    : number only, no commas (the site adds "PHP" and commas)
   cats     : which Models-page filters this bike appears under
   color    : colour of the placeholder bike drawing
   tagline  : short slogan shown in the Home slider
   img      : photo path. Naming rule used here: "images/<id>.png"
              (e.g. id "ytx-125" -> "images/ytx-125.png").
              "" = use the simple placeholder drawing
   desc     : (optional) longer text for the Home slider              */
const MODELS = [
  {
    id: "mio-i125",
    name: "MIO i125",
    type: "Scooter",
    cc: 125,
    price: 77900,
    cats: ["Scooter"],
    color: "#d6338f",
    tagline: "Fun, stylish, everyday",
    img: "images/mio-i125.png"
  },
  {
    id: "aerox-155",
    name: "AEROX 155 SP",
    type: "Scooter",
    cc: 155,
    price: 159900,
    cats: ["Scooter"],
    color: "#2f3a5a",
    tagline: "Built for the bold",
    img: "images/aerox-155sp.png"
  },
  {
    id: "lexi-155",
    name: "LEXI 155",
    type: "Scooter",
    cc: 155,
    price: 99900,
    cats: ["Scooter"],
    color: "#1b1b1b",
    tagline: "Smart. Sleek. Ready.",
    img: "images/lexi-155.png"
  },
  {
    id: "sniper-155r",
    name: "SNIPER 155R",
    type: "Sport",
    cc: 155,
    price: 125900,
    cats: ["Sport", "Underbone"],
    color: "#3b3b3b",
    tagline: "Fast never looks back",
    img: "images/sniper-155r.png",
    desc: "Power, Control, Style. The Sniper 155R is built for those who never slow down."
  },
  {
    id: "fazzio-125",
    name: "MIO FAZZIO 125",
    type: "Scooter",
    cc: 125,
    price: 85900,
    cats: ["Scooter"],
    color: "#5fd0b5",
    tagline: "Classic charm, modern ride",
    img: "images/fazzio-125.png"
  },
  {
    id: "yzf-r15",
    name: "YZF R15",
    type: "Sport",
    cc: 155,
    price: 164000,
    cats: ["Sport", "Premium"],
    color: "#202020",
    tagline: "Track-inspired performance",
    img: "images/yzf-r15.png"
  },

  /* ---------- NEW MODEL: YAMAHA YTX 125 (Underbone section) ----------
     cats has "Underbone" so it shows when the Underbone filter is clicked. */
  {
    id: "ytx-125",
    name: "YTX 125",
    type: "Underbone",
    cc: 125,
    price: 57900,                      // PHP 57,900
    cats: ["Underbone"],
    color: "#c0392b",                  // placeholder drawing color (used if the photo is missing)
    tagline: "Tough, simple, reliable",   // slogan for the Home slider (change if you like)
    img: "images/ytx-125.png"
  },

  /* ---------- NEW MODEL: YAMAHA GRAVIS 125 (Scooter section) ----------
     cats has "Scooter" so it shows when the Scooter filter is clicked. */
  {
    id: "gravis-125",
    name: "GRAVIS 125",
    type: "Scooter",
    cc: 125,
    price: 84900,                      // PHP 84,900
    cats: ["Scooter"],
    color: "#4a6741",                  // placeholder drawing color (used if the photo is missing)
    tagline: "Ready for every road",      // slogan for the Home slider (change if you like)
    img: "images/gravis-125.png"
  }
];

/* Which 4 models appear in "Our Lineup" on the Home page (use the ids above) */
const LINEUP_IDS = ["mio-i125", "aerox-155", "lexi-155", "fazzio-125"];


/* ---------- SERVICE PACKAGES (Service page) ---------- */
const SERVICES = [
  {
    name: "BASIC SERVICE",
    price: 500,
    items: ["Change oil", "Check brakes", "General Inspection"]
  },
  {
    name: "PERIODIC SERVICE",
    price: 1200,
    items: ["Change oil", "Check brakes", "Air filter cleaning", "Full Inspection"]
  },
  {
    name: "MAJOR SERVICE",
    price: 2500,
    items: ["Change oil", "Check brakes", "Air filter cleaning", "Spark plug replacement", "Full Inspection"]
  }
];


/* ---------- NEWS POSTS (News page) ----------
   date format: "YYYY-MM-DD" */
const NEWS = [
  {
    date: "2026-11-20",
    title: "Sniper 155R: new graphics now available",
    text: "Visit your nearest dealer to see the latest Sniper 155R colorway."
  },
  {
    date: "2026-10-05",
    title: "Free 20-point check-up this month",
    text: "Bring your Yamaha to Motortrade Yamaha 3S Iriga 2 for a free inspection."
  },
  {
    date: "2026-09-12",
    title: "Yamaha Revs Your Heart ride-out",
    text: "Join fellow riders for a community ride across Camarines Sur."
  }
];


/* ---------- PAYMENT METHODS (shown when the visitor taps "Proceed to Payment" in the cart) ----------
   id            : unique name (no spaces)
   name          : text shown to visitors
   kind          : small label under the name ("E-wallet" or "Bank transfer")
   logo          : picture file, e.g. "images/gcash.png" (put the 4 logos in your images folder)
   accountName   : name of the account that receives the money
   numberLabel   : label for the number below ("GCash number", "Account number" ...)
   accountNumber : the number the visitor must send the payment to
   steps         : instructions shown to the visitor, one line each

   IMPORTANT: the names and numbers below are DEMO / PLACEHOLDER values because this
   website is a demonstration. Replace them with the real details of your shop. */
const PAYMENT_METHODS = [
  {
    id: "gcash",
    name: "GCash",
    kind: "E-wallet",
    logo: "images/gcash.png",
    accountName: "Motortrade Yamaha 3S Iriga 2 (DEMO)",
    numberLabel: "GCash number",
    accountNumber: "0999-123-4567",
    steps: [
      "Open the GCash app and tap Send Money.",
      "Enter the GCash number above and the exact amount.",
      "Send it, then save the receipt and copy the reference number.",
      "Type the reference number below and press Confirm Payment."
    ]
  },
  {
    id: "maya",
    name: "Maya",
    kind: "E-wallet",
    logo: "images/maya.png",
    accountName: "Motortrade Yamaha 3S Iriga 2 (DEMO)",
    numberLabel: "Maya number",
    accountNumber: "0999-123-4567",
    steps: [
      "Open the Maya app and tap Send Money.",
      "Enter the Maya number above and the exact amount.",
      "Send it, then save the receipt and copy the reference number.",
      "Type the reference number below and press Confirm Payment."
    ]
  },
  {
    id: "bpi",
    name: "BPI",
    kind: "Bank transfer",
    logo: "images/bpi.png",
    accountName: "Motortrade Yamaha 3S Iriga 2 (DEMO)",
    numberLabel: "Account number",
    accountNumber: "0000-0000-00",
    steps: [
      "Open BPI online or mobile banking (or go to any BPI branch).",
      "Transfer the exact amount to the account number above.",
      "Keep the receipt and copy the reference number.",
      "Type the reference number below and press Confirm Payment."
    ]
  },
  {
    id: "bdo",
    name: "BDO",
    kind: "Bank transfer",
    logo: "images/bdo.png",
    accountName: "Motortrade Yamaha 3S Iriga 2 (DEMO)",
    numberLabel: "Account number",
    accountNumber: "0000-0000-00",
    steps: [
      "Open BDO online or mobile banking (or go to any BDO branch).",
      "Transfer the exact amount to the account number above.",
      "Keep the receipt and copy the reference number.",
      "Type the reference number below and press Confirm Payment."
    ]
  }
];


/* ---------- SERVICE BOOKING TIME SLOTS (shown in the "Book now" form on the Service page) ----------
   Add or remove times here. */
const SERVICE_TIME_SLOTS = [
  "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM"
];
