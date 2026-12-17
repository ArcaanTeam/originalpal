import { createHash, randomUUID } from "node:crypto";
import "server-only";
import type { CollectionQuery } from "@/lib/application/collection/collection";
import type { ContactMessageInput } from "@/lib/application/port/contact";
import type { SaveFaqInput } from "@/lib/application/port/faq";
import type { MagazineFilters } from "@/lib/application/port/magazine";
import type {
  AddStaffReturnNote,
  SaveReturnEvidence,
} from "@/lib/application/port/returns";
import type { StoreCatalogQuery } from "@/lib/application/port/store-catalog";
import type {
  NewSupportTicket,
  StaffTicketUpdate,
} from "@/lib/application/port/support";
import { loginUseCase } from "@/lib/application/usecase/auth/login";
import type { LoginInput } from "@/lib/application/usecase/auth/login";
import { logoutUseCase } from "@/lib/application/usecase/auth/logout";
import type { LogoutInput } from "@/lib/application/usecase/auth/logout";
import { refreshSessionUseCase } from "@/lib/application/usecase/auth/refresh";
import type { AuthTokensResult } from "@/lib/application/usecase/auth/tokens";
import { updatePasswordUseCase } from "@/lib/application/usecase/auth/updatePassword";
import { updateUsernameUseCase } from "@/lib/application/usecase/auth/updateUsername";
import {
  changeGuestCartUseCase,
  type GuestCartChange,
} from "@/lib/application/usecase/cart/guestCart";
import {
  createCategoryUseCase,
  getStoreCategoryUseCase,
  setCategoryAssignmentUseCase,
  updateCategoryUseCase,
} from "@/lib/application/usecase/category/manageCategories";
import { deleteFileUseCase } from "@/lib/application/usecase/file/deleteFile";
import { getFileUseCase } from "@/lib/application/usecase/file/getFile";
import { getFileContentUseCase } from "@/lib/application/usecase/file/getFileContent";
import {
  listFilesUseCase,
  type FileListScope,
} from "@/lib/application/usecase/file/listFiles";
import { uploadFileUseCase } from "@/lib/application/usecase/file/uploadFile";
import {
  adjustStockUseCase,
  type AdjustStockCommand,
} from "@/lib/application/usecase/inventory/adjustStock";
import { advanceFulfillmentUseCase } from "@/lib/application/usecase/order/advanceFulfillment";
import { cancelPendingOrderUseCase } from "@/lib/application/usecase/order/cancelPendingOrder";
import { expirePendingOrderUseCase } from "@/lib/application/usecase/order/expirePendingOrder";
import {
  placePendingOrderUseCase,
  type PlacePendingOrderCommand,
} from "@/lib/application/usecase/order/placePendingOrder";
import {
  readAdminOrdersUseCase,
  readAdminOrderUseCase,
} from "@/lib/application/usecase/order/readAdminOrders";
import { readGuestOrderUseCase } from "@/lib/application/usecase/order/readGuestOrder";
import { sweepExpiredOrdersUseCase } from "@/lib/application/usecase/order/sweepExpiredOrders";
import { applyVerifiedPaymentUseCase } from "@/lib/application/usecase/payment/applyVerifiedPayment";
import {
  createProductUseCase,
  type CreateProductCommand,
  getProductBySlugUseCase,
  listProductsUseCase,
} from "@/lib/application/usecase/product/createProduct";
import { manageProductCatalogDetails } from "@/lib/application/usecase/product/manageProductCatalogDetails";
import { searchPublishedProductsUseCase } from "@/lib/application/usecase/product/searchPublishedProducts";
import {
  getAdminProductUseCase,
  updateProductUseCase,
  type UpdateProductCommand,
} from "@/lib/application/usecase/product/updateProduct";
import { addReturnEvidence } from "@/lib/application/usecase/returns/addReturnEvidence";
import { addStaffReturnNote } from "@/lib/application/usecase/returns/addStaffReturnNote";
import { refundToWallet } from "@/lib/application/usecase/returns/refundToWallet";
import { reviewReturn } from "@/lib/application/usecase/returns/reviewReturn";
import { saveDeliveryRateUseCase } from "@/lib/application/usecase/shipping/manageDeliveryRates";
import { quoteGuestDeliveryUseCase } from "@/lib/application/usecase/shipping/quoteGuestDelivery";
import { createUserUseCase } from "@/lib/application/usecase/user/createUser";
import { deleteUserUseCase } from "@/lib/application/usecase/user/deleteUser";
import { listUsersUseCase } from "@/lib/application/usecase/user/listUsers";
import { updateUserRoleUseCase } from "@/lib/application/usecase/user/updateUserRole";
import type { AppRole } from "@/lib/domain/auth/role";
import { quoteCart } from "@/lib/domain/cart/quote";
import { ALLOWED_UPLOAD_MIME_TYPES } from "@/lib/domain/entity/uploadedFile";
import type { OrderAccess, OrderStatus } from "@/lib/domain/order/order";
import type { StaffReturnStatus } from "@/lib/domain/order/returns";
import { JoseAccessTokenService } from "@/lib/infrastructure/auth/jwtAccessToken";
import { BcryptPasswordHasher } from "@/lib/infrastructure/crypto/bcryptPasswordHasher";
import { CryptoRefreshTokenService } from "@/lib/infrastructure/crypto/refreshTokenService";
import {
  getAccessTokenConfig,
  getRefreshTokenConfig,
  getServerEnv,
  getUploadConfig as getUploadEnvConfig,
} from "@/lib/infrastructure/env";
import { apiLogger } from "@/lib/infrastructure/logging/apiLogger";
import { DrizzleCartRepository } from "@/lib/infrastructure/persistence/cart/drizzleCartRepository";
import {
  DrizzleCategoryRepository,
  writeCategoryTree,
} from "@/lib/infrastructure/persistence/category/drizzleCategoryRepository";
import { pageContactMessages } from "@/lib/infrastructure/persistence/content/contactMessages";
import {
  listContactMessages,
  storeContactMessage,
} from "@/lib/infrastructure/persistence/content/contactMessages";
import {
  listEditableFaq,
  saveFaq,
} from "@/lib/infrastructure/persistence/content/editFaq";
import { listPublishedFaq } from "@/lib/infrastructure/persistence/content/listPublishedFaq";
import {
  listPublishedMagazine,
  listPublicMagazineTopics,
  readPublishedMagazineArticle,
  listMagazineProducts,
} from "@/lib/infrastructure/persistence/content/readMagazine";
import {
  listIndexableStorefrontPages,
  listStorefrontFooterPages,
  readPublicStorefrontPage,
} from "@/lib/infrastructure/persistence/content/readStorefrontPages";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { DrizzleFileRepository } from "@/lib/infrastructure/persistence/file/drizzleFileRepository";
import { DrizzleInventoryRepository } from "@/lib/infrastructure/persistence/inventory/drizzleInventoryRepository";
import { DrizzleOrderRepository } from "@/lib/infrastructure/persistence/order/drizzleOrderRepository";
import { quoteCheckoutCoupon } from "@/lib/infrastructure/persistence/pricing/quoteCheckoutCoupon";
import { productCatalogDetailsRepository } from "@/lib/infrastructure/persistence/product/drizzleProductCatalogDetails";
import { DrizzleProductRepository } from "@/lib/infrastructure/persistence/product/drizzleProductRepository";
import {
  readStoreBrandOptions,
  readStoreCatalog,
  readStoreSpecificationOptions,
} from "@/lib/infrastructure/persistence/product/readStoreCatalog";
import { DrizzleReturnEvidenceRepository } from "@/lib/infrastructure/persistence/returns/drizzleReturnEvidenceRepository";
import { DrizzleReturnRepository } from "@/lib/infrastructure/persistence/returns/drizzleReturnRepository";
import { DrizzleWalletRefundRepository } from "@/lib/infrastructure/persistence/returns/drizzleWalletRefundRepository";
import { readCustomerReviews } from "@/lib/infrastructure/persistence/review/readCustomerReviews";
import { DrizzleSessionRepository } from "@/lib/infrastructure/persistence/session/drizzleSessionRepository";
import {
  listActiveDeliveryRates,
  listDeliveryRates,
  upsertDeliveryRate,
} from "@/lib/infrastructure/persistence/shipping/drizzleDeliveryRates";
import {
  appendCustomerTicketReply,
  createCustomerTicket,
  listCustomerTicketMessages,
  listCustomerTickets,
} from "@/lib/infrastructure/persistence/support/customerTickets";
import { pageStaffTickets } from "@/lib/infrastructure/persistence/support/staffTickets";
import {
  listStaffTickets,
  readStaffTicket,
  readStaffTicketMessages,
  updateStaffTicket,
} from "@/lib/infrastructure/persistence/support/staffTickets";
import { DrizzleUserRepository } from "@/lib/infrastructure/persistence/user/drizzleUserRepository";
import { readCustomerWallet } from "@/lib/infrastructure/persistence/wallet/readCustomerWallet";
import { LocalFileStorage } from "@/lib/infrastructure/storage/localFileStorage";

let userRepository: DrizzleUserRepository | undefined;
let productRepository: DrizzleProductRepository | undefined;
let sessionRepository: DrizzleSessionRepository | undefined;
let fileRepository: DrizzleFileRepository | undefined;
let fileStorage: LocalFileStorage | undefined;
let accessTokenService: JoseAccessTokenService | undefined;
let passwordHasher: BcryptPasswordHasher | undefined;
let refreshTokenService: CryptoRefreshTokenService | undefined;

function getUserRepository(): DrizzleUserRepository {
  userRepository ??= new DrizzleUserRepository();
  return userRepository;
}

function getProductRepository(): DrizzleProductRepository {
  productRepository ??= new DrizzleProductRepository();
  return productRepository;
}

function getSessionRepository(): DrizzleSessionRepository {
  sessionRepository ??= new DrizzleSessionRepository();
  return sessionRepository;
}

function getFileRepository(): DrizzleFileRepository {
  fileRepository ??= new DrizzleFileRepository();
  return fileRepository;
}

function getFileStorage(): LocalFileStorage {
  fileStorage ??= new LocalFileStorage(getUploadEnvConfig().uploadDir);
  return fileStorage;
}

function getAccessTokenService(): JoseAccessTokenService {
  accessTokenService ??= new JoseAccessTokenService(getAccessTokenConfig());
  return accessTokenService;
}

function getPasswordHasher(): BcryptPasswordHasher {
  const env = getServerEnv();
  passwordHasher ??= new BcryptPasswordHasher(env.BCRYPT_ROUNDS);
  return passwordHasher;
}

function getRefreshTokenService(): CryptoRefreshTokenService {
  refreshTokenService ??= new CryptoRefreshTokenService();
  return refreshTokenService;
}

let loginUseCaseFn: ReturnType<typeof loginUseCase> | undefined;
let refreshUseCaseFn: ReturnType<typeof refreshSessionUseCase> | undefined;
let logoutUseCaseFn: ReturnType<typeof logoutUseCase> | undefined;
let listUsersUseCaseFn: ReturnType<typeof listUsersUseCase> | undefined;
let updateUserRoleUseCaseFn:
  ReturnType<typeof updateUserRoleUseCase> | undefined;
let createUserUseCaseFn: ReturnType<typeof createUserUseCase> | undefined;
let deleteUserUseCaseFn: ReturnType<typeof deleteUserUseCase> | undefined;
let updatePasswordUseCaseFn:
  ReturnType<typeof updatePasswordUseCase> | undefined;
let updateUsernameUseCaseFn:
  ReturnType<typeof updateUsernameUseCase> | undefined;
let uploadFileUseCaseFn: ReturnType<typeof uploadFileUseCase> | undefined;
let listFilesUseCaseFn: ReturnType<typeof listFilesUseCase> | undefined;
let getFileUseCaseFn: ReturnType<typeof getFileUseCase> | undefined;
let getFileContentUseCaseFn:
  ReturnType<typeof getFileContentUseCase> | undefined;
let deleteFileUseCaseFn: ReturnType<typeof deleteFileUseCase> | undefined;
let createProductUseCaseFn: ReturnType<typeof createProductUseCase> | undefined;
let listProductsUseCaseFn: ReturnType<typeof listProductsUseCase> | undefined;
let getProductBySlugUseCaseFn:
  ReturnType<typeof getProductBySlugUseCase> | undefined;

function getLoginUseCase() {
  const { ttlSeconds } = getRefreshTokenConfig();
  loginUseCaseFn ??= loginUseCase({
    userRepository: getUserRepository(),
    sessionRepository: getSessionRepository(),
    passwordHasher: getPasswordHasher(),
    accessTokenIssuer: getAccessTokenService(),
    refreshTokenService: getRefreshTokenService(),
    sessionIdGenerator: () => randomUUID(),
    refreshTtlSeconds: ttlSeconds,
  });
  return loginUseCaseFn;
}

function getRefreshUseCase() {
  const { ttlSeconds } = getRefreshTokenConfig();
  refreshUseCaseFn ??= refreshSessionUseCase({
    userRepository: getUserRepository(),
    sessionRepository: getSessionRepository(),
    accessTokenIssuer: getAccessTokenService(),
    refreshTokenService: getRefreshTokenService(),
    refreshTtlSeconds: ttlSeconds,
  });
  return refreshUseCaseFn;
}

function getLogoutUseCase() {
  logoutUseCaseFn ??= logoutUseCase({
    sessionRepository: getSessionRepository(),
    refreshTokenService: getRefreshTokenService(),
  });
  return logoutUseCaseFn;
}

function getListUsersUseCase() {
  listUsersUseCaseFn ??= listUsersUseCase({
    userRepository: getUserRepository(),
  });
  return listUsersUseCaseFn;
}

function getUpdateUserRoleUseCase() {
  updateUserRoleUseCaseFn ??= updateUserRoleUseCase({
    userRepository: getUserRepository(),
  });
  return updateUserRoleUseCaseFn;
}

function getCreateUserUseCase() {
  createUserUseCaseFn ??= createUserUseCase({
    userRepository: getUserRepository(),
    passwordHasher: getPasswordHasher(),
    idGenerator: () => randomUUID(),
  });
  return createUserUseCaseFn;
}

function getDeleteUserUseCase() {
  deleteUserUseCaseFn ??= deleteUserUseCase({
    userRepository: getUserRepository(),
  });
  return deleteUserUseCaseFn;
}

function getUpdatePasswordUseCase() {
  updatePasswordUseCaseFn ??= updatePasswordUseCase({
    userRepository: getUserRepository(),
    passwordHasher: getPasswordHasher(),
  });
  return updatePasswordUseCaseFn;
}

function getUpdateUsernameUseCase() {
  updateUsernameUseCaseFn ??= updateUsernameUseCase({
    userRepository: getUserRepository(),
  });
  return updateUsernameUseCaseFn;
}

function getUploadFileUseCase() {
  const uploadConfig = getUploadConfig();
  uploadFileUseCaseFn ??= uploadFileUseCase({
    fileRepository: getFileRepository(),
    fileStorage: getFileStorage(),
    idGenerator: () => randomUUID(),
    sha256: (content) => createHash("sha256").update(content).digest("hex"),
    maxFileSizeBytes: uploadConfig.maxFileSizeBytes,
    allowedMimeTypes: uploadConfig.allowedMimeTypes,
  });
  return uploadFileUseCaseFn;
}

function getListFilesUseCase() {
  listFilesUseCaseFn ??= listFilesUseCase({
    fileRepository: getFileRepository(),
  });
  return listFilesUseCaseFn;
}

function getGetFileUseCase() {
  getFileUseCaseFn ??= getFileUseCase({
    fileRepository: getFileRepository(),
  });
  return getFileUseCaseFn;
}

function getGetFileContentUseCase() {
  getFileContentUseCaseFn ??= getFileContentUseCase({
    fileRepository: getFileRepository(),
    fileStorage: getFileStorage(),
  });
  return getFileContentUseCaseFn;
}

function getDeleteFileUseCase() {
  deleteFileUseCaseFn ??= deleteFileUseCase({
    fileRepository: getFileRepository(),
    fileStorage: getFileStorage(),
  });
  return deleteFileUseCaseFn;
}

function getCreateProductUseCase() {
  createProductUseCaseFn ??= createProductUseCase({
    productRepository: getProductRepository(),
    idGenerator: () => randomUUID(),
    now: () => new Date(),
  });
  return createProductUseCaseFn;
}

function getListProductsUseCase() {
  listProductsUseCaseFn ??= listProductsUseCase({
    productRepository: getProductRepository(),
  });
  return listProductsUseCaseFn;
}

function getGetProductBySlugUseCase() {
  getProductBySlugUseCaseFn ??= getProductBySlugUseCase({
    productRepository: getProductRepository(),
  });
  return getProductBySlugUseCaseFn;
}

export const login = (input: LoginInput): Promise<AuthTokensResult> =>
  getLoginUseCase()(input);

export const refresh = (input: {
  refreshToken: string;
}): Promise<AuthTokensResult> => getRefreshUseCase()(input);

export const logout = (input: LogoutInput): Promise<void> =>
  getLogoutUseCase()(input);

export const listUsers = () => getListUsersUseCase()();

export const updateUserRole = (input: {
  actorUserId: string;
  targetUserId: string;
  role: AppRole;
}) => getUpdateUserRoleUseCase()(input);

export const createUser = (input: {
  username: string;
  password: string;
  role: AppRole;
}) => getCreateUserUseCase()(input);

export const deleteUser = (input: {
  actorUserId: string;
  targetUserId: string;
}) => getDeleteUserUseCase()(input);

export const updatePassword = (input: {
  userId: string;
  currentPassword: string;
  newPassword: string;
}) => getUpdatePasswordUseCase()(input);

export const updateUsername = (input: { userId: string; username: string }) =>
  getUpdateUsernameUseCase()(input);

export const uploadFile = (input: {
  uploaderId: string;
  uploaderUsername?: string;
  originalName: string;
  claimedMimeType: string;
  content: Uint8Array;
}) => getUploadFileUseCase()(input);

export const listFiles = (input: {
  actorUserId: string;
  actorRole: AppRole;
  scope?: FileListScope;
}) => getListFilesUseCase()(input);

export const getFile = (input: {
  actorUserId: string;
  actorRole: AppRole;
  fileId: string;
}) => getGetFileUseCase()(input);

export const getFileContent = (input: {
  actorUserId: string;
  actorRole: AppRole;
  fileId: string;
}) => getGetFileContentUseCase()(input);

export const deleteFile = (input: {
  actorUserId: string;
  actorRole: AppRole;
  fileId: string;
}) => getDeleteFileUseCase()(input);

export const createProduct = (input: CreateProductCommand) =>
  getCreateProductUseCase()(input);

export const listProducts = (input: { includeDrafts?: boolean } = {}) =>
  getListProductsUseCase()(input);

export const getProductBySlug = (slug: string) =>
  getGetProductBySlugUseCase()(slug);

export const listStoreBrandOptions = (
  query: Pick<
    StoreCatalogQuery,
    "term" | "categoryPath" | "brands" | "dealsOnly"
  >,
) => readStoreBrandOptions(getDb(), query);

export const listStoreSpecificationOptions = (
  query: Pick<
    StoreCatalogQuery,
    "term" | "categoryPath" | "brands" | "dealsOnly" | "specifications"
  >,
) => readStoreSpecificationOptions(getDb(), query);

export const listStoreCatalogPage = (query: StoreCatalogQuery) =>
  getDb().transaction((tx) => readStoreCatalog(tx, query), {
    isolationLevel: "repeatable read",
    accessMode: "read only",
  });

export const searchPublishedProducts = (query: string, latestLimit?: number) =>
  searchPublishedProductsUseCase(getProductRepository())(query, latestLimit);

export const getAdminProduct = (id: string) =>
  getAdminProductUseCase(getProductRepository())(id);

export const updateProduct = (input: UpdateProductCommand) =>
  updateProductUseCase({
    productRepository: getProductRepository(),
    now: () => new Date(),
  })(input);

export function getUploadConfig() {
  return {
    ...getUploadEnvConfig(),
    allowedMimeTypes: ALLOWED_UPLOAD_MIME_TYPES,
  };
}

export { getAccessTokenService as accessTokenService };

export const container = {
  userRepository: getUserRepository(),
};

export const listCategories = () => new DrizzleCategoryRepository().list();

export const listCategoryAssignments = () =>
  new DrizzleCategoryRepository().listAssignments();

export const createCategory = (
  input: Parameters<ReturnType<typeof createCategoryUseCase>>[0],
) =>
  writeCategoryTree((repository) =>
    createCategoryUseCase(repository, randomUUID)(input),
  );

export const setCategoryAssignment = (
  input: Parameters<ReturnType<typeof setCategoryAssignmentUseCase>>[0],
) =>
  setCategoryAssignmentUseCase(
    new DrizzleCategoryRepository(),
    getProductRepository(),
  )(input);

export const getStoreCategory = (slug: string) =>
  getStoreCategoryUseCase(new DrizzleCategoryRepository())(slug);

export const updateCategory = (
  input: Parameters<ReturnType<typeof updateCategoryUseCase>>[0],
) =>
  writeCategoryTree((repository) => updateCategoryUseCase(repository)(input));

export const deleteCategory = (id: string) =>
  writeCategoryTree((repository) => repository.delete(id));

export const listInventory = () => new DrizzleInventoryRepository().list();

export const listStockAdjustments = () =>
  new DrizzleInventoryRepository().listRecentAdjustments();

export const adjustStock = (command: AdjustStockCommand) =>
  adjustStockUseCase(
    (operation) =>
      getDb().transaction((tx) =>
        operation(new DrizzleInventoryRepository(tx)),
      ),
    () => new Date(),
  )(command);

export const listAvailableProductIds = (ids: string[]) =>
  new DrizzleInventoryRepository().listAvailableProductIds(ids);

export const readGuestCart = async (cartId: string | undefined) =>
  quoteCart(
    cartId
      ? await new DrizzleCartRepository().listLines(cartId, new Date())
      : [],
  );

export const changeGuestCart = (
  cartId: string | undefined,
  change: GuestCartChange,
) =>
  changeGuestCartUseCase(
    (operation) =>
      getDb().transaction((tx) => operation(new DrizzleCartRepository(tx))),
    randomUUID,
    () => new Date(),
  )(cartId, change);

function runOrderTransaction<T>(
  operation: (repository: DrizzleOrderRepository) => Promise<T>,
) {
  return getDb().transaction((tx) => operation(new DrizzleOrderRepository(tx)));
}

export const placePendingOrder = (command: PlacePendingOrderCommand) =>
  placePendingOrderUseCase(runOrderTransaction, () => new Date())(command);

export const cancelPendingOrder = (orderId: string, access: OrderAccess) =>
  cancelPendingOrderUseCase(runOrderTransaction, () => new Date())(
    orderId,
    access,
  );

export const expirePendingOrder = (orderId: string) =>
  expirePendingOrderUseCase(runOrderTransaction, () => new Date())(orderId);

export const sweepExpiredOrders = sweepExpiredOrdersUseCase({
  listDue: (cutoff, limit) =>
    new DrizzleOrderRepository(getDb()).listDueOrderIds(cutoff, limit),
  expire: expirePendingOrder,
  now: () => new Date(),
  onFailure: (orderId, error) =>
    apiLogger.error("Expired order release failed", { orderId, error }),
});

export const quoteGuestDelivery = quoteGuestDeliveryUseCase({
  readCart: readGuestCart,
  quoteCoupon: (input) => quoteCheckoutCoupon(getDb(), input, false),
  listActiveRates: listActiveDeliveryRates,
});

export { listDeliveryRates };
export const saveDeliveryRate = saveDeliveryRateUseCase((rate) =>
  upsertDeliveryRate({ ...rate, id: randomUUID() }),
);

export const readAdminOrders = readAdminOrdersUseCase((before, limit) =>
  new DrizzleOrderRepository(getDb()).listAdminOrders(before, limit),
);

export const readAdminOrder = readAdminOrderUseCase((id) =>
  new DrizzleOrderRepository(getDb()).findAdminOrder(id),
);

export const applyVerifiedPayment = applyVerifiedPaymentUseCase(
  runOrderTransaction,
  () => new Date(),
);

export const advanceFulfillment = advanceFulfillmentUseCase(
  (operation) =>
    runOrderTransaction((repository) =>
      operation(repository.fulfillmentWriter()),
    ),
  () => new Date(),
);

export const readRecoverableCheckoutOrders = (access: OrderAccess) =>
  new DrizzleOrderRepository(getDb()).listRecoverableOrders(access, new Date());

export const readGuestOrder = readGuestOrderUseCase((cartId, id) =>
  new DrizzleOrderRepository(getDb()).findGuestOrder(cartId, id, new Date()),
);

export const saveReturnEvidence = (evidence: SaveReturnEvidence) =>
  getDb().transaction((tx) =>
    addReturnEvidence(
      new DrizzleReturnEvidenceRepository(tx),
      evidence,
      randomUUID(),
    ),
  );

export const readReturnEvidenceFile = (
  ...args: Parameters<DrizzleReturnEvidenceRepository["read"]>
) => new DrizzleReturnEvidenceRepository(getDb()).read(...args);

export const saveStaffReturnNote = (input: AddStaffReturnNote) =>
  addStaffReturnNote(input, (note) =>
    new DrizzleReturnRepository(getDb()).insertStaffNote(note, randomUUID()),
  );

export const listStaffReturnNotes = (returnIds: string[]) =>
  new DrizzleReturnRepository(getDb()).listStaffNotes(returnIds);

export const findStaffReturn = (id: string) =>
  new DrizzleReturnRepository(getDb()).findForStaff(id);

export const listStaffReturns = (offset: number, limit: number) =>
  new DrizzleReturnRepository(getDb()).listForStaff(offset, limit);

export const readWallet = (customerId: string, offset: number, limit: number) =>
  readCustomerWallet(getDb(), customerId, offset, limit);

export const creditReturnWallet = refundToWallet((operation) =>
  getDb().transaction((tx) => operation(new DrizzleWalletRefundRepository(tx))),
);

export const changeReturnStatus = (id: string, status: StaffReturnStatus) =>
  reviewReturn(new DrizzleReturnRepository(getDb()))(id, status);

export const listEligibleReturnOrders = (customerId: string) =>
  new DrizzleReturnRepository(getDb()).listEligibleOrders(
    customerId,
    new Date(),
  );
export const listEligibleReturnLines = (customerId: string, orderId: string) =>
  new DrizzleReturnRepository(getDb()).listEligibleLines(
    customerId,
    orderId,
    new Date(),
  );

export const listCustomerReturns = (customerId: string) =>
  new DrizzleReturnRepository(getDb()).listForCustomer(customerId);

export const listCustomerOrders = (
  customerId: string,
  before?: number,
  status?: OrderStatus,
  limit?: number,
) =>
  new DrizzleOrderRepository(getDb()).listCustomerOrders(
    customerId,
    before,
    status,
    limit,
  );

export const readAppliedOrderPayment = (orderId: string) =>
  new DrizzleOrderRepository(getDb()).findAppliedPayment(orderId);

export const readCustomerOrder = (customerId: string, orderId: string) =>
  new DrizzleOrderRepository(getDb()).findCustomerOrder(customerId, orderId);

export const readPublishedFaq = () => listPublishedFaq(getDb());

export const readEditableFaq = () => listEditableFaq(getDb());
export const writeFaq = (fields: SaveFaqInput) => saveFaq(getDb(), fields);

export const sendContactMessage = (input: ContactMessageInput) =>
  storeContactMessage(getDb(), input);
export const readContactMessages = (offset: number, limit: number) =>
  listContactMessages(getDb(), offset, limit);

export const openCustomerTicket = (
  customerId: string,
  input: NewSupportTicket,
) => createCustomerTicket(getDb(), customerId, input);
export const readCustomerTickets = (
  customerId: string,
  offset: number,
  limit: number,
) => listCustomerTickets(getDb(), customerId, offset, limit);
export const readCustomerTicketMessages = (
  customerId: string,
  ticketIds: string[],
) => listCustomerTicketMessages(getDb(), customerId, ticketIds);

export const listAdminTickets = (offset: number, limit: number) =>
  listStaffTickets(getDb(), offset, limit);
export const findAdminTicket = (id: string) => readStaffTicket(getDb(), id);
export const listAdminTicketMessages = (id: string) =>
  readStaffTicketMessages(getDb(), id);
export const saveStaffTicket = (input: StaffTicketUpdate) =>
  updateStaffTicket(getDb(), input);

export const saveCustomerTicketReply = (
  customerId: string,
  ticketId: string,
  message: string,
) => appendCustomerTicketReply(getDb(), customerId, ticketId, message);

export const listCustomerReviews = (
  customerId: string,
  offset: number,
  limit: number,
) => readCustomerReviews(getDb(), customerId, offset, limit);

export const readStoreMagazine = (
  filters: MagazineFilters = {},
  limit?: number,
) => listPublishedMagazine(getDb(), filters, limit);
export const readStoreBuyingGuides = () =>
  listPublishedMagazine(getDb(), { tag: "buying-guide" }, 3);
export const readStoreMagazineTopics = (articleId?: string) =>
  listPublicMagazineTopics(getDb(), articleId);
export const findStoreArticle = (slug: string) =>
  readPublishedMagazineArticle(getDb(), slug);
export const readStoreMagazineProducts = (id: string) =>
  listMagazineProducts(getDb(), id);

export const findPublicStorefrontPage = (slug: string) =>
  readPublicStorefrontPage(getDb(), slug);
export const readStorefrontFooter = () => listStorefrontFooterPages(getDb());
export const readStorefrontSitemapPages = () =>
  listIndexableStorefrontPages(getDb());

export const adminProductCatalogDetails = manageProductCatalogDetails(
  productCatalogDetailsRepository,
);

export { readAdminProductCollection } from "@/lib/infrastructure/persistence/product/readAdminProductCollection";

const pageSnapshot = {
  isolationLevel: "repeatable read",
  accessMode: "read only",
} as const;
export const readStaffOrderPage = (query: CollectionQuery, before?: number) =>
  getDb().transaction(
    (db) => new DrizzleOrderRepository(db).pageForStaff(query, before),
    pageSnapshot,
  );
export const readStaffReturnPage = (query: CollectionQuery) =>
  getDb().transaction(
    (db) => new DrizzleReturnRepository(db).pageForStaff(query),
    pageSnapshot,
  );
export const readStaffTicketPage = (query: CollectionQuery) =>
  getDb().transaction((db) => pageStaffTickets(db, query), pageSnapshot);
export const readStaffContactPage = (query: CollectionQuery) =>
  getDb().transaction((db) => pageContactMessages(db, query), pageSnapshot);

export const readUserCollection = (query: CollectionQuery) =>
  getDb().transaction(
    (db) => new DrizzleUserRepository(db).page(query),
    pageSnapshot,
  );
export const readFileCollection = (
  query: CollectionQuery,
  uploaderId?: string,
) =>
  getDb().transaction(
    (db) => new DrizzleFileRepository(db).page(query, uploaderId),
    pageSnapshot,
  );
