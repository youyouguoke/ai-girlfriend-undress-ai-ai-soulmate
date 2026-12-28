// The words the site's own code writes. Page copy lives in content/*.json.

const primary = {
  menu: "Menu",
  menuShort: "Nav",
  close: "Close",
  skip: "Skip to content",
  ageGateTitle: "Adults only",
  ageGateBody: "This chat is fictional adult roleplay. Confirm you are 18 or older to continue.",
  ageConfirm: "I am 18 or older",
  ageDecline: "I am under 18",
  ageBlocked: "This chat refused that. It is for adults 18 and older, and it does not continue.",
  messageLabel: "Your message",
  messagePlaceholder: "Write what you would say to them",
  sendNeedAge: "Confirm you are 18 or older",
  sendNeedMessage: "Write a message first",
  send: "Send message",
  sending: "Writing a reply",
  stop: "Stop",
  replyLabel: "Their reply",
  copyReply: "Copy reply",
  copied: "Copied",
  clearChat: "Clear chat",
  undoClear: "Undo clear",
  downloadCharacter: "Download character file",
  characterLabel: "Character",
  characterHouse: "House character",
  characterOwn: "Write my own",
  presetLuna: "Luna, 26, night-owl bookseller",
  presetMara: "Mara, 31, dry-humored architect",
  presetElise: "Elise, 29, calm jazz pianist",
  ownName: "Adult character name",
  ownNameHint: "A first name you made up",
  ownAge: "Age",
  ownPersona: "Short adult persona, 18+",
  ownPersonaHint: "A few traits and one habit",
  characterFileLabel: "Character file",
  characterHint: "Optional JSON. Leave it blank to use the house character.",
  characterInvalid: "That file is not valid character JSON. The house character stays in place.",
  voiceWarmth: "Voice warmth",
  moreOptions: "More options",
  voiceLabel: "Voice",
  voiceGirlfriend: "Girlfriend",
  voiceSoulmate: "Soulmate",
  sampleTitle: "A sample exchange",
  sampleBadge: "Sample",
  sampleBefore: "What you typed",
  sampleResult: "What they answered",
  sampleTry: "Try this sample",
  sampleEdit: "Edit sample",
  sampleUndo: "Undo sample",
  progressWriting: "Writing a reply on this device",
  errorEmpty: "Write a message before sending.",
  errorAge: "Confirm you are 18 or older before sending.",
  errorGeneric: "The reply did not finish. Your message is still here.",
  retry: "Try again",
  newChat: "Start another message",
  footerNote: "Fictional adults only. Nothing here is a real person.",
  homeNav: "Chat",
  soulmateNav: "AI Soulmate",
  pricingNav: "Pricing",
  methodNav: "How it replies",
  contactNav: "Contact",
  privacyNav: "Privacy",
  termsNav: "Terms",
  refundsNav: "Refunds",
  cookiesNav: "Cookies",
  backToChat: "Send a message",
  contactName: "Name",
  contactEmail: "Email",
  contactMessage: "Message",
  contactSend: "Send message",
  contactSending: "Sending",
  contactStored: "Stored. We will reply to the email you gave.",
  contactFailed: "That message was not stored. Try again.",
  contactNeedEmail: "Add an email so we can reply.",
  contactNeedMessage: "Write a message first.",
  billingMonth: "Monthly",
  billingYear: "Yearly",
  planFree: "Free",
  planPlus: "Plus",
  perMonth: "/ month",
  perYear: "/ year",
  billedYearly: "Billed yearly",
  currentPlan: "On this device",
  getPlus: "Get Plus",
  limitsTitle: "What each plan keeps",
  notNow: "Not now",
  waitDismiss: "Dismiss",
  offerTitle: "Keep this thread on Plus",
  offerBullet1: "Cloud replies when you want them off this device",
  offerBullet2: "Longer threads than the free on-device chat",
  offerBullet3: "Cancel anytime from the plan you bought",
  offerTerms: "Plus is billed by the period you choose. Cancel anytime.",
  waitLine: "Free replies stay on this device. Plus can move the same thread to cloud.",
  limitTitle: "Free thread length reached",
  limitWorkaround: "Clear the thread and start again on this device.",
  exportTitle: "Save the character file",
  exportBody: "The character file downloads as JSON. Plus keeps the same file when you move the thread.",
  statusFree: "Free plan",
  statusPlus: "Plus",
  remainingLocal: "Replies stay on this device",
  signIn: "Sign in",
  account: "Account",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

const translations: Record<string, Partial<UiStrings>> = {};

export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
