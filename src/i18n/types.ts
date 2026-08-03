export interface Dictionary {
  nav: {
    brand: string;
    joinWaitlist: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subhead: string;
    kcalPerDay: string;
  };
  macros: {
    protein: string;
    carbs: string;
    fat: string;
    fiber: string;
  };
  micros: {
    calcium: string;
    iron: string;
    potassium: string;
    magnesium: string;
    zinc: string;
    vitaminD: string;
    vitaminC: string;
    vitaminA: string;
    vitaminB12: string;
    folate: string;
  };
  configurator: {
    eyebrow: string;
    heading: string;
    subscriptionLength: string;
    durations: {
      "1week": string;
      "2weeks": string;
      "3weeks": string;
      "1month": string;
      "2months": string;
    };
    dailyCaloriePlan: string;
    menuType: string;
    menuTypeOptions: {
      full: string;
      lunchOnly: string;
    };
    includeSunday: string;
    includeSundayNote: string;
    dietaryRestrictions: string;
    restrictions: {
      "gluten-free": string;
      "lactose-free": string;
      "sugar-free": string;
      "meat-free": string;
      "eggs-free": string;
      "fish-free": string;
      "spicy-free": string;
      "nut-free": string;
      "honey-free": string;
      "seafood-free": string;
      "mustard-free": string;
      "dessert-free": string;
      "pork-free": string;
      "red-meat-free": string;
      "poultry-free": string;
      "mushroom-free": string;
      "onion-free": string;
      "rice-free": string;
      "pasta-free": string;
      "potato-free": string;
      "bread-free": string;
    };
    restrictionCategories: {
      allergens: string;
      desserts: string;
      meatFish: string;
      vegetables: string;
      staples: string;
    };
    restrictionsButton: string; // template: {count} preferences selected
    restrictionsHeading: string; // template: {count} preferences selected
    clearAll: string;
    applySettings: string;
    restrictionsUnsatisfiable: string; // template: {slots} — e.g. "breakfast, snack"
  };
  dashboard: {
    yourDailyPlan: string;
    kcal: string;
    estimatedTotal: string;
    durationDiscount: string; // template: {pct}% ...
    dailyMicronutrientTargets: string;
    footerLine: string; // template: {perDay}/day · {days} days · ...
    subscribeNow: string;
  };
  howItWorks: {
    eyebrow: string;
    heading: string;
    steps: { title: string; body: string }[];
  };
  waitlist: {
    heading: string;
    body: string;
    placeholder: string;
    button: string;
    submitting: string;
    submitted: string;
    error: string;
    unavailable: string;
  };
  sampleMenu: {
    eyebrow: string;
    heading: string;
    subhead: string;
    fitsYourPlan: string;
    matchSummary: string; // template: {matching} of {total} meals fit your plan
    dayPlanHeading: string;
    dayPlanSubhead: string;
    recommendedPlan: string;
    saverPlan: string;
    saverNote: string;
    noPlanAvailable: string;
    slotBreakfast: string;
    slotLunch: string;
    slotDinner: string;
    totalLabel: string;
    saveAmount: string; // template: Save {amount} vs Recommended
  };
  weeklyMenu: {
    eyebrow: string;
    heading: string;
    subhead: string;
    dayLabel: string; // template: Day {number}
    slotSnack: string;
    dailyTotalLabel: string;
  };
  footer: {
    rights: string;
    nutrientNote: string;
  };
  checkout: {
    eyebrow: string;
    heading: string;
    subhead: string;
    contactHeading: string;
    fullName: string;
    email: string;
    phone: string;
    addressHeading: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    province: string;
    postalCode: string;
    deliveryNotes: string;
    orderSummaryHeading: string;
    planLine: string; // template: {calories} kcal · {menuType} · {duration}
    deliveryScheduleHeading: string;
    deliveryDropLabel: string; // template: Delivery {number} · {date} · Days {days}
    paymentHeading: string;
    payWithCard: string;
    payWithPromptPay: string;
    cardNumber: string;
    cardExpiry: string;
    cardCvc: string;
    cardName: string;
    referralCode: string;
    referralCodeOptional: string;
    totalDueToday: string;
    placeOrder: string;
    placingOrder: string;
    errorGeneric: string;
    errorBackend: string;
    confirmationHeading: string;
    confirmationSubhead: string;
    orderNumber: string;
    paymentPaid: string;
    paymentPending: string;
    promptPayInstructions: string;
    backToHome: string;
  };
}

export function formatTemplate(template: string, vars: Record<string, string | number>) {
  return Object.entries(vars).reduce(
    (str, [key, value]) => str.replaceAll(`{${key}}`, String(value)),
    template
  );
}
