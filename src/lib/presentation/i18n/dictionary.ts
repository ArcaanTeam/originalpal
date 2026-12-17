import fa from "./dictionaries/fa";

export type Dictionary = {
  metadata: {
    title: string;
    description: string;
  };
  home: {
    title: string;
    tagline: string;
    welcome: string;
    sectionTitle: string;
    profileTitle: string;
    profileDescription: string;
    filesTitle: string;
    filesDescription: string;
    adminTitle: string;
    adminDescription: string;
    roleAdmin: string;
    roleMember: string;
    loading: string;
  };
  login: {
    title: string;
    description: string;
    usernameLabel: string;
    passwordLabel: string;
    submitButton: string;
    errorTitle: string;
  };
  auth: {
    invalidCredentials: string;
    signInFailed: string;
    validationFailed: string;
    logoutButton: string;
    signedInAs: string;
    profileLink: string;
    accountMenu: string;
    themeMode: string;
  };
  profile: {
    pageTitle: string;
    description: string;
  };
  /** Mobile top bar and bottom tab bar. */
  nav: {
    ariaLabel: string;
    home: string;
    files: string;
    profile: string;
    users: string;
  };
  files: {
    title: string;
    description: string;
    backLink: string;
    dropzoneTitle: string;
    dropzoneHint: string;
    selectFileButton: string;
    uploadingLabel: string;
    maxSizeHint: string;
    scopeOwn: string;
    scopeAll: string;
    tableHead: {
      name: string;
      type: string;
      size: string;
      uploader: string;
      createdAt: string;
      actions: string;
    };
    previewButton: string;
    downloadButton: string;
    deleteButton: string;
    confirmDelete: string;
    empty: string;
    loadError: string;
  };
  magazine: Record<
    | "title"
    | "loading"
    | "empty"
    | "relatedProducts"
    | "outline"
    | "buyingGuides"
    | "allArticles"
    | "category"
    | "tag"
    | "all"
    | "clear"
    | "noMatches",
    string
  >;
  customerReviews: Record<
    "title" | "loading" | "empty" | "rating" | "previous" | "next",
    string
  > & {
    status: Record<"pending" | "approved" | "rejected", string>;
  };
  support: Record<
    | "title"
    | "loading"
    | "newTicket"
    | "empty"
    | "subject"
    | "message"
    | "order"
    | "noOrder"
    | "submit"
    | "saved"
    | "invalid"
    | "signIn"
    | "orderUnavailable"
    | "customer"
    | "staff"
    | "previous"
    | "next"
    | "adminTitle"
    | "adminDescription"
    | "customerReply"
    | "sendReply"
    | "replySaved"
    | "closedReply"
    | "customerLabel"
    | "statusLabel"
    | "priorityLabel"
    | "assignSelf"
    | "assignee"
    | "unassigned"
    | "reply"
    | "save"
    | "updated"
    | "missing"
    | "conversation"
    | "attachments"
    | "attachment"
    | "evidenceUpload"
    | "evidenceLimits"
    | "evidenceUploading"
    | "evidenceError"
    | "evidenceSaved",
    string
  > & {
    priority: Record<"low" | "normal" | "high" | "urgent", string>;
    status: Record<"open" | "in_progress" | "closed", string>;
  };
  promotions: Record<"title" | "next" | "previous", string>;
  newsletter: Record<
    | "title"
    | "email"
    | "consent"
    | "submit"
    | "pending"
    | "saved"
    | "invalid"
    | "failed",
    string
  >;
  contact: Record<
    | "title"
    | "description"
    | "name"
    | "email"
    | "subject"
    | "message"
    | "submit"
    | "saved"
    | "invalid"
    | "limited"
    | "adminTitle"
    | "adminDescription"
    | "empty"
    | "loading"
    | "previous"
    | "next",
    string
  >;
  faq: Record<
    | "search"
    | "clearSearch"
    | "noMatches"
    | "title"
    | "description"
    | "loading"
    | "empty"
    | "adminTitle"
    | "adminDescription"
    | "newEntry"
    | "question"
    | "answer"
    | "position"
    | "published"
    | "draft"
    | "save"
    | "saved"
    | "invalid"
    | "missing",
    string
  >;
  wallet: Record<
    | "title"
    | "loading"
    | "balance"
    | "history"
    | "empty"
    | "refund"
    | "balanceAfter"
    | "previous"
    | "next",
    string
  >;
  returns: Record<
    | "newRequest"
    | "noEligibleOrders"
    | "window"
    | "noEligibleLines"
    | "windowClosed"
    | "title"
    | "loading"
    | "empty"
    | "quantity"
    | "reason"
    | "description"
    | "submit"
    | "submitError"
    | "history"
    | "staffTitle"
    | "staffDetail"
    | "staffEmpty"
    | "staffError"
    | "staffNotes"
    | "newStaffNote"
    | "saveStaffNote"
    | "staffNoteSaved"
    | "confirmWalletRefund"
    | "walletCredit"
    | "evidence"
    | "evidenceUpload"
    | "evidenceLimits"
    | "evidenceError"
    | "evidenceSaved"
    | "evidenceUploading"
    | "previous"
    | "next",
    string
  > & {
    staffAction: Record<
      "approved" | "rejected" | "received" | "refund_to_wallet",
      string
    >;
    status: Record<
      "requested" | "approved" | "rejected" | "received" | "refunded",
      string
    >;
  };
  customer: Record<
    | "account"
    | "signIn"
    | "mobile"
    | "code"
    | "send"
    | "verify"
    | "resend"
    | "resendWait"
    | "editMobile"
    | "error"
    | "logout"
    | "unavailable",
    string
  >;
  reviewForm: {
    addMedia: string;
    mediaHint: string;
    invalidMedia: string;
    mediaHeading: string;
    mediaPhoto: string;
    mediaVideo: string;
    showName: string;
    pros: string;
    cons: string;
    heading: string;
    back: string;
    signIn: string;
    rating: string;
    chooseRating: string;
    score: string;
    title: string;
    body: string;
    submit: string;
    submitted: string;
    duplicate: string;
    failed: string;
  };
  storeSeo: {
    homeTitle: string;
    home: string;
    products: string;
    categories: string;
    magazine: string;
    category: string;
  };
  store: {
    inStock: string;
    outOfStock: string;
    catalogCount: string;
    resetFilters: string;
    catalogTitle: string;
    dealsDescription: string;
    dealsRemaining: string;
    dealEnded: string;
    dealsDays: string;
    deals: string;
    allDeals: string;
    recommendedProducts: string;
    bestSellers: string;
    allBestSellers: string;
    emptyDeals: string;
    sort: string;
    filters: string;
    applySort: string;
    closeFilters: string;
    sortDefault: string;
    priceAscending: string;
    priceDescending: string;
    maxPrice: string;
    stockOnly: string;
    applyFilters: string;
    brandFilter: string;
    featuredBrands: string;
    resultsPage: string;
    resultsPagination: string;
    previousResultsPage: string;
    nextResultsPage: string;
    searchSuggestions: string;
    search: string;
    searchResults: string;
    emptyCatalog: string;
    searchEmptyTitle: string;
    searchEmptyDescription: string;
    searchClearFilters: string;
    searchSpellingTip: string;
    searchSimplifyTip: string;
    noResults: string;
    viewProduct: string;
    recentProducts: string;
    sku: string;
    specifications: string;
    relatedProducts: string;
    variant: string;
    backToStore: string;
    emptyDescription: string;
    toman: string;
    notFoundTitle: string;
    errorTitle: string;
    errorDescription: string;
    errorSupport: string;
    retry: string;
    notFoundSearch: string;
    notFoundDeals: string;
    notFoundCategories: string;
    notFoundDescription: string;
  };
  checkout: Record<
    | "payment"
    | "success"
    | "failed"
    | "retry"
    | "expired"
    | "confirmed"
    | "unavailable",
    string
  >;
  orders: {
    sandboxPayment: Record<
      "pay" | "pending" | "error" | "cancelled" | "unconfirmed" | "review",
      string
    >;
    demoPayment: Record<"pay" | "pending" | "error", string>;
    track: string;
    fulfillment: string;
    fulfillmentHistory: string;
    carrier: string;
    trackingCode: string;
    fulfillmentAction: Record<"processing" | "shipped" | "delivered", string>;
    payments: string;
    cancellation: Record<
      "start" | "prompt" | "confirm" | "keep" | "error",
      string
    >;
    pendingOrders: string;
    continuePayment: string;
    customerTitle: string;
    customerEmpty: string;
    emptyFiltered: string;
    filterStatus: string;
    allStatuses: string;
    receiptTitle: string;
    printReceipt: string;
    receiptDelivery: string;
    receiptAttempts: string;
    receiptQueued: string;
    receiptAwaiting: string;
    receiptAccepted: string;
    paymentOutcome: Record<
      import("@/lib/application/port/payment").PaymentReceiptOutcome,
      string
    >;
    title: string;
    empty: string;
    order: string;
    next: string;
    expiry: string;
    back: string;
    shipping: string;
    address: string;
    items: string;
    discount: string;
    quantity: string;
    unitPrice: string;
    lineTotal: string;
    subtotal: string;
    total: string;
    loading: string;
    status: Record<import("@/lib/domain/order/order").OrderStatus, string>;
  };
  shipping: {
    signInForAddresses: string;
    addressLabel: string;
    saveAddress: string;
    addressSaveStatus: Record<
      "saved" | "invalid" | "signIn" | "limited" | "failed",
      string
    >;
    methodSelect: string;
    recipient: string;
    mobile: string;
    postalCode: string;
    addressLine: string;
    acknowledge: string;
    submitOrder: string;
    submitError: string;
    orderSaved: string;
    orderPending: string;
    orderNoPaymentDue: string;
    orderExpired: string;
    adminTitle: string;
    code: string;
    label: string;
    freeThreshold: string;
    deliveryDays: string;
    active: string;
    inactive: string;
    save: string;
    new: string;
    edit: string;
    allDestinations: string;
    invalidRate: string;
    saveError: string;
    title: string;
    cart: string;
    province: string;
    city: string;
    quote: string;
    loading: string;
    empty: string;
    shippingPrice: string;
    payable: string;
    eta: string;
    error: string;
  };
  cart: {
    quoteShipping: string;
    title: string;
    add: string;
    view: string;
    saving: string;
    back: string;
    empty: string;
    quantity: string;
    save: string;
    remove: string;
    subtotal: string;
    estimated: string;
    startShopping: string;
    emptyDescription: string;
    signIn: string;
    continue: string;
    loading: string;
    loadError: string;
    retry: string;
    unavailableItem: string;
    unavailable: string;
    insufficient: string;
  };
  inventory: {
    title: string;
    catalog: string;
    empty: string;
    variant: string;
    delta: string;
    deltaHint: string;
    reason: string;
    save: string;
    onHand: string;
    reserved: string;
    available: string;
    low: string;
    history: string;
    balance: string;
    select: string;
    loading: string;
    retry: string;
    loadError: string;
    invalid: string;
    saveError: string;
  };
  category: {
    jump: string;
    browseGroup: string;
    edit: string;
    save: string;
    back: string;
    notFound: string;
    all: string;
    title: string;
    name: string;
    slug: string;
    parent: string;
    root: string;
    create: string;
    assign: string;
    remove: string;
    category: string;
    product: string;
    select: string;
    empty: string;
    catalog: string;
    loadError: string;
    retry: string;
    loading: string;
    emptyProducts: string;
  };
  products: {
    inventory: string;
    manageCategories: string;
    manageReviews: string;
    savedPreview: string;
    previewLink: string;
    backToEdit: string;
    imageUrl: string;
    imageAlt: string;
    imageHelp: string;
    edit: string;
    saveChanges: string;
    notFound: string;
    editLoadError: string;
    title: string;
    create: string;
    name: string;
    sku: string;
    slug: string;
    slugHint: string;
    price: string;
    description: string;
    status: string;
    draft: string;
    published: string;
    archived: string;
    save: string;
    saving: string;
    back: string;
    loading: string;
    empty: string;
    loadError: string;
    saveError: string;
    invalidForm: string;
    retry: string;
  };
  forbidden: {
    title: string;
    description: string;
  };
  errors: {
    title: string;
    fallback: string;
    reasons: Record<string, string>;
    violations: Record<string, string>;
    codes: Record<string, string>;
  };
  toast: {
    profile: {
      usernameUpdated: string;
      passwordUpdated: string;
    };
    users: {
      created: string;
      roleUpdated: string;
      deleted: string;
    };
    files: {
      uploaded: string;
      deleted: string;
    };
  };
};

export function getDictionary(): Dictionary {
  return fa;
}

export function formatMessage(
  template: string,
  values: Record<string, string>,
): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    return values[key] ?? `{${key}}`;
  });
}
