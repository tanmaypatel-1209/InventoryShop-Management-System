const API_BASE_URL =
  window.location.origin === "http://localhost:5000"
    ? ""
    : "http://localhost:5000";

const ADD_CASHIER_ENDPOINT = `${API_BASE_URL}/cashier/add`;

const logoutBtn = document.getElementById("logout-btn");
const form = document.getElementById("add-cashier-form");
const nameInput = document.getElementById("cashier-name");
const emailInput = document.getElementById("cashier-email");
const passwordInput = document.getElementById("cashier-password");
const mobileInput = document.getElementById("cashier-mobile");
const roleSelect = document.getElementById("cashier-role");
const joindateInput = document.getElementById("cashier-joindate");
const togglePasswordBtn = document.getElementById("toggle-password");
const submitBtn = document.getElementById("submit-btn");
const statusBanner = document.getElementById("status-banner");

const cashierCountEl = document.getElementById("cashier-count");
const emptyCashiersEl = document.getElementById("empty-cashiers");
const cashierListEl = document.getElementById("cashier-list");

const addedCashiers = [];

function showStatus(type, message) {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner ${type}`;
  statusBanner.hidden = false;
}

function clearStatus() {
  statusBanner.textContent = "";
  statusBanner.className = "status-banner";
  statusBanner.hidden = true;
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "Adding Cashier..." : "Add Cashier";
}

function renderCashierList() {
  cashierCountEl.textContent = String(addedCashiers.length);

  if (addedCashiers.length === 0) {
    emptyCashiersEl.hidden = false;
    cashierListEl.hidden = true;
    cashierListEl.innerHTML = "";
    return;
  }

  emptyCashiersEl.hidden = true;
  cashierListEl.hidden = false;
  cashierListEl.innerHTML = "";

  for (const cashier of addedCashiers) {
    const item = document.createElement("li");
    item.className = "cashier-item";

    const top = document.createElement("div");
    top.className = "cashier-item-top";

    const nameEl = document.createElement("span");
    nameEl.className = "cashier-item-name";
    nameEl.textContent = cashier.name;

    const roleEl = document.createElement("span");
    roleEl.className = "role-pill";
    roleEl.textContent = cashier.role;

    top.append(nameEl, roleEl);

    const metaEl = document.createElement("div");
    metaEl.className = "cashier-item-meta";
    metaEl.textContent = `${cashier.email} · ${cashier.mobileNo}`;

    item.append(top, metaEl);
    cashierListEl.append(item);
  }
}

togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
  togglePasswordBtn.setAttribute(
    "aria-label",
    isHidden ? "Hide password" : "Show password"
  );
  togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));
});

logoutBtn.addEventListener("click", () => {
  window.location.href = "./login.html";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearStatus();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const mobileNo = mobileInput.value.trim();
  const role = roleSelect.value;
  const Joindate = joindateInput.value;

  if (!name || !email || !password || !mobileNo) {
    showStatus("error", "Please fill in all required fields.");
    return;
  }

  const payload = {
    name,
    email,
    password,
    role,
    mobileNo,
  };

  if (Joindate) {
    payload.Joindate = Joindate;
  }

  setLoading(true);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(ADD_CASHIER_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      showStatus(
        "error",
        data.reason || data.message || "Failed to add cashier."
      );
      return;
    }

    addedCashiers.unshift({ name, email, role, mobileNo });
    renderCashierList();
    form.reset();
    roleSelect.value = "cashier";
    showStatus("success", `Cashier "${name}" added successfully.`);
  } catch (error) {
    if (error.name === "AbortError") {
      showStatus(
        "error",
        "Request timed out waiting for a server response. Check the backend server and database."
      );
    } else {
      showStatus(
        "error",
        "Unable to reach the server. Make sure the backend is running on http://localhost:5000."
      );
    }
  } finally {
    clearTimeout(timeoutId);
    setLoading(false);
  }
});

renderCashierList();

// --- Product Management (Cloudinary + /product endpoints) ---

const CLOUDINARY_CLOUD_NAME = "wtqfmayl";
const CLOUDINARY_UPLOAD_PRESET = "ShopManagement";

const ADD_PRODUCT_ENDPOINT = `${API_BASE_URL}/product/add`;
const UPDATE_PRODUCT_ENDPOINT = `${API_BASE_URL}/product/update`;
const DELETE_PRODUCT_ENDPOINT = `${API_BASE_URL}/product/delete`;
const DISPLAY_PRODUCTS_ENDPOINT = `${API_BASE_URL}/product/display`;
const FILTER_PRODUCTS_ENDPOINT = `${API_BASE_URL}/product/filter`;

const productForm = document.getElementById("product-form");
const productIdInput = document.getElementById("product-id");
const productNameInput = document.getElementById("product-name");
const productPriceInput = document.getElementById("product-price");
const productQuantityInput = document.getElementById("product-quantity");
const productCategoryInput = document.getElementById("product-category");
const productPhotoInput = document.getElementById("product-photo");
const productDescriptionInput = document.getElementById("product-description");
const productPreviewWrapper = document.getElementById("product-preview-wrapper");
const productImagePreview = document.getElementById("product-image-preview");
const productPhotoLabel = document.getElementById("product-photo-label");
const productStatusBanner = document.getElementById("product-status-banner");

const productAddBtn = document.getElementById("product-add-btn");
const productUpdateBtn = document.getElementById("product-update-btn");
const productDeleteBtn = document.getElementById("product-delete-btn");

const productCountEl = document.getElementById("product-count");
const emptyProductsEl = document.getElementById("empty-products");
const productListEl = document.getElementById("product-list");

const sessionProducts = [];
let selectedProductImageUrl = "";
let previewObjectUrl = "";

function showProductStatus(type, message) {
  productStatusBanner.textContent = message;
  productStatusBanner.className = `status-banner ${type}`;
  productStatusBanner.hidden = false;
}

function clearProductStatus() {
  productStatusBanner.textContent = "";
  productStatusBanner.className = "status-banner";
  productStatusBanner.hidden = true;
}

function setProductLoading(isLoading, activeAction = "") {
  productAddBtn.disabled = isLoading;
  productUpdateBtn.disabled = isLoading;
  productDeleteBtn.disabled = isLoading;

  productAddBtn.textContent =
    isLoading && activeAction === "add" ? "Adding..." : "Add Product";
  productUpdateBtn.textContent =
    isLoading && activeAction === "update" ? "Updating..." : "Update Product";
  productDeleteBtn.textContent =
    isLoading && activeAction === "delete" ? "Deleting..." : "Delete Product";
}

function revokePreviewObjectUrl() {
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = "";
  }
}

function showImagePreview(src, label) {
  productImagePreview.src = src;
  productPhotoLabel.textContent = label;
  productPreviewWrapper.hidden = false;
}

function clearImagePreview() {
  revokePreviewObjectUrl();
  productImagePreview.removeAttribute("src");
  productPhotoLabel.textContent = "";
  productPreviewWrapper.hidden = true;
}

function upsertSessionProduct(product) {
  const existingIndex = sessionProducts.findIndex(
    (item) => Number(item.product_id) === Number(product.product_id)
  );
  if (existingIndex >= 0) {
    sessionProducts[existingIndex] = product;
  } else {
    sessionProducts.unshift(product);
  }
}

function removeSessionProduct(productId) {
  const index = sessionProducts.findIndex(
    (item) => Number(item.product_id) === Number(productId)
  );
  if (index >= 0) {
    sessionProducts.splice(index, 1);
  }
}

function populateProductForm(product) {
  clearProductStatus();
  productIdInput.value = String(product.product_id);
  productNameInput.value = product.name;
  productPriceInput.value = String(product.price);
  productQuantityInput.value = String(product.quantity);
  productCategoryInput.value = product.category;
  productDescriptionInput.value = product.description;
  productPhotoInput.value = "";
  selectedProductImageUrl = product.imageUrl || "";

  revokePreviewObjectUrl();
  if (selectedProductImageUrl) {
    showImagePreview(
      selectedProductImageUrl,
      "Saved Cloudinary image (select a new photo to replace)"
    );
  } else {
    clearImagePreview();
  }
}

function createProductListItem(
  product,
  { showDescription = false, onSelect = populateProductForm } = {}
) {
  const item = document.createElement("li");
  item.className = "cashier-item product-item";
  item.title = "Click to load product into form";

  const row = document.createElement("div");
  row.className = "product-item-row";

  if (product.imageUrl) {
    const thumb = document.createElement("img");
    thumb.className = "product-thumb";
    thumb.src = product.imageUrl;
    thumb.alt = product.name;
    row.append(thumb);
  }

  const info = document.createElement("div");
  info.className = "product-item-info";

  const top = document.createElement("div");
  top.className = "cashier-item-top";

  const nameEl = document.createElement("span");
  nameEl.className = "cashier-item-name";
  nameEl.textContent = product.name;

  const idEl = document.createElement("span");
  idEl.className = "role-pill";
  idEl.textContent = `#${product.product_id}`;

  top.append(nameEl, idEl);

  const metaEl = document.createElement("div");
  metaEl.className = "cashier-item-meta";
  metaEl.textContent = `${product.category} · Price: ${product.price} · Qty: ${product.quantity}`;

  info.append(top, metaEl);

  if (showDescription && product.description) {
    const descEl = document.createElement("div");
    descEl.className = "filter-result-desc";
    descEl.textContent = product.description;
    info.append(descEl);
  }

  row.append(info);
  item.append(row);

  item.addEventListener("click", () => onSelect(product));
  return item;
}

function renderProductList() {
  productCountEl.textContent = String(sessionProducts.length);

  if (sessionProducts.length === 0) {
    emptyProductsEl.hidden = false;
    productListEl.hidden = true;
    productListEl.innerHTML = "";
    return;
  }

  emptyProductsEl.hidden = true;
  productListEl.hidden = false;
  productListEl.innerHTML = "";

  for (const product of sessionProducts) {
    productListEl.append(createProductListItem(product));
  }
}

async function uploadImageToCloudinary(file) {
  if (
    !CLOUDINARY_CLOUD_NAME ||
    CLOUDINARY_CLOUD_NAME === "YOUR_CLOUDINARY_CLOUD_NAME" ||
    !CLOUDINARY_UPLOAD_PRESET ||
    CLOUDINARY_UPLOAD_PRESET === "YOUR_CLOUDINARY_UPLOAD_PRESET"
  ) {
    throw new Error(
      "Please set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET in view/owner-dashboard.js."
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      CLOUDINARY_CLOUD_NAME
    )}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.secure_url) {
    throw new Error(
      (data.error && data.error.message) || "Failed to upload photo to Cloudinary."
    );
  }

  return data.secure_url;
}

function getValidatedProductFields() {
  const product_id = productIdInput.value.trim();
  const name = productNameInput.value.trim();
  const price = productPriceInput.value.trim();
  const quantity = productQuantityInput.value.trim();
  const category = productCategoryInput.value.trim();
  const description = productDescriptionInput.value.trim();

  if (!product_id || !name || !price || !quantity || !category || !description) {
    showProductStatus("error", "Please fill in all required product fields.");
    return null;
  }

  return {
    product_id: Number(product_id),
    name,
    price: Number(price),
    quantity: Number(quantity),
    category,
    description,
  };
}

productPhotoInput.addEventListener("change", () => {
  const file = productPhotoInput.files[0];
  if (!file) {
    if (selectedProductImageUrl) {
      showImagePreview(
        selectedProductImageUrl,
        "Saved Cloudinary image (select a new photo to replace)"
      );
    } else {
      clearImagePreview();
    }
    return;
  }

  revokePreviewObjectUrl();
  previewObjectUrl = URL.createObjectURL(file);
  showImagePreview(previewObjectUrl, `Selected photo: ${file.name}`);
});

productForm.addEventListener("reset", () => {
  selectedProductImageUrl = "";
  clearImagePreview();
  clearProductStatus();
});

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearProductStatus();

  const fields = getValidatedProductFields();
  if (!fields) {
    return;
  }

  const photoFile = productPhotoInput.files[0];
  if (!photoFile) {
    showProductStatus("error", "Please select a product photo.");
    return;
  }

  setProductLoading(true, "add");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const imageUrl = await uploadImageToCloudinary(photoFile);
    const payload = { ...fields, imageUrl };

    const response = await fetch(ADD_PRODUCT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success !== true) {
      showProductStatus(
        "error",
        data.reason || data.message || "Failed to add product."
      );
      return;
    }

    upsertSessionProduct(payload);
    renderProductList();
    productForm.reset();
    showProductStatus("success", `Product "${fields.name}" added successfully.`);
  } catch (error) {
    if (error.name === "AbortError") {
      showProductStatus(
        "error",
        "Request timed out waiting for a server response. Check the backend server and database."
      );
    } else {
      showProductStatus(
        "error",
        error.message ||
          "Unable to reach the server. Make sure the backend is running on http://localhost:5000."
      );
    }
  } finally {
    clearTimeout(timeoutId);
    setProductLoading(false);
  }
});

productUpdateBtn.addEventListener("click", async () => {
  clearProductStatus();

  const fields = getValidatedProductFields();
  if (!fields) {
    return;
  }

  const photoFile = productPhotoInput.files[0];
  if (!photoFile && !selectedProductImageUrl) {
    showProductStatus("error", "Please select a product photo to update.");
    return;
  }

  setProductLoading(true, "update");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const imageUrl = photoFile
      ? await uploadImageToCloudinary(photoFile)
      : selectedProductImageUrl;

    const payload = {
      name: fields.name,
      price: fields.price,
      quantity: fields.quantity,
      category: fields.category,
      description: fields.description,
      imageUrl,
    };

    const response = await fetch(
      `${UPDATE_PRODUCT_ENDPOINT}/${encodeURIComponent(fields.product_id)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
        signal: controller.signal,
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success !== true) {
      showProductStatus(
        "error",
        data.reason || data.message || "Failed to update product."
      );
      return;
    }

    selectedProductImageUrl = imageUrl;
    upsertSessionProduct({ ...fields, imageUrl });
    renderProductList();
    showProductStatus("success", `Product "${fields.name}" updated successfully.`);
  } catch (error) {
    if (error.name === "AbortError") {
      showProductStatus(
        "error",
        "Request timed out waiting for a server response. Check the backend server and database."
      );
    } else {
      showProductStatus(
        "error",
        error.message ||
          "Unable to reach the server. Make sure the backend is running on http://localhost:5000."
      );
    }
  } finally {
    clearTimeout(timeoutId);
    setProductLoading(false);
  }
});

productDeleteBtn.addEventListener("click", async () => {
  clearProductStatus();

  const productId = productIdInput.value.trim();
  if (!productId) {
    showProductStatus("error", "Please enter a Product ID to delete.");
    return;
  }

  setProductLoading(true, "delete");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(
      `${DELETE_PRODUCT_ENDPOINT}/${encodeURIComponent(productId)}`,
      {
        method: "GET",
        credentials: "include",
        signal: controller.signal,
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success !== true) {
      showProductStatus(
        "error",
        data.reason || data.message || "Failed to delete product."
      );
      return;
    }

    removeSessionProduct(productId);
    renderProductList();
    productForm.reset();
    showProductStatus("success", `Product #${productId} deleted successfully.`);
  } catch (error) {
    if (error.name === "AbortError") {
      showProductStatus(
        "error",
        "Request timed out waiting for a server response. Check the backend server and database."
      );
    } else {
      showProductStatus(
        "error",
        "Unable to reach the server. Make sure the backend is running on http://localhost:5000."
      );
    }
  } finally {
    clearTimeout(timeoutId);
    setProductLoading(false);
  }
});

renderProductList();

// --- Product Display (/product/display) & Filter (/product/filter) ---

const displayItemsBtn = document.getElementById("display-items-btn");
const toggleFilterBtn = document.getElementById("toggle-filter-btn");
const filterPanel = document.getElementById("filter-panel");
const paginationWrapper = document.getElementById("view-more-wrapper");

const filterForm = document.getElementById("filter-product-form");
const filterProductIdInput = document.getElementById("filter-product-id");
const filterNameInput = document.getElementById("filter-product-name");
const filterCategoryInput = document.getElementById("filter-product-category");
const filterMinPriceInput = document.getElementById("filter-min-price");
const filterMaxPriceInput = document.getElementById("filter-max-price");
const filterMinQuantityInput = document.getElementById("filter-min-quantity");
const filterMaxQuantityInput = document.getElementById("filter-max-quantity");
const filterSubmitBtn = document.getElementById("filter-submit-btn");
const filterStatusBanner = document.getElementById("filter-status-banner");
const filterResultCountEl = document.getElementById("filter-result-count");
const emptyFilterResultsEl = document.getElementById("empty-filter-results");
const filterResultsListEl = document.getElementById("filter-results-list");

const DISPLAY_PAGE_SIZE = 5;
let currentPage = 1;
let currentHasMore = false;

const DEFAULT_EMPTY_FILTER_MSG =
  'No products to display. Click "Display Items" to reload or use "Apply Filter" to search.';

// Build Previous / Next pagination controls inside existing wrapper in owner-dashboard.js
paginationWrapper.style.gap = "0.75rem";
paginationWrapper.style.alignItems = "center";
paginationWrapper.innerHTML = "";

const prevPageBtn = document.createElement("button");
prevPageBtn.type = "button";
prevPageBtn.id = "prev-page-btn";
prevPageBtn.className = "secondary-btn";
prevPageBtn.textContent = "Previous";

const pageIndicatorEl = document.createElement("span");
pageIndicatorEl.id = "page-indicator";
pageIndicatorEl.className = "card-subtitle";
pageIndicatorEl.style.margin = "0";
pageIndicatorEl.textContent = "Page 1";

const nextPageBtn = document.createElement("button");
nextPageBtn.type = "button";
nextPageBtn.id = "next-page-btn";
nextPageBtn.className = "secondary-btn";
nextPageBtn.textContent = "Next";

paginationWrapper.append(prevPageBtn, pageIndicatorEl, nextPageBtn);

function showFilterStatus(type, message) {
  filterStatusBanner.textContent = message;
  filterStatusBanner.className = `status-banner ${type}`;
  filterStatusBanner.hidden = false;
}

function clearFilterStatus() {
  filterStatusBanner.textContent = "";
  filterStatusBanner.className = "status-banner";
  filterStatusBanner.hidden = true;
}

function setFilterLoading(isLoading) {
  filterSubmitBtn.disabled = isLoading;
  displayItemsBtn.disabled = isLoading;
  filterSubmitBtn.textContent = isLoading ? "Filtering..." : "Filter Products";
}

function setDisplayLoading(isLoading) {
  displayItemsBtn.disabled = isLoading;
  filterSubmitBtn.disabled = isLoading;
  displayItemsBtn.textContent = isLoading ? "Loading..." : "Display Items";

  if (isLoading) {
    prevPageBtn.disabled = true;
    nextPageBtn.disabled = true;
    showFilterStatus("success", "Loading products...");
  } else {
    prevPageBtn.disabled = currentPage <= 1;
    nextPageBtn.disabled = !currentHasMore;
  }
}

function updatePaginationControls(page, totalPages, hasMore) {
  currentPage = page;
  currentHasMore = Boolean(hasMore);
  pageIndicatorEl.textContent = totalPages
    ? `Page ${currentPage} of ${totalPages}`
    : `Page ${currentPage}`;
  prevPageBtn.disabled = currentPage <= 1;
  nextPageBtn.disabled = !currentHasMore;
  paginationWrapper.hidden = false;
}

function renderFilterResults(
  products,
  emptyMessage = DEFAULT_EMPTY_FILTER_MSG,
  countLabel = null
) {
  const list = Array.isArray(products) ? products : [];
  filterResultCountEl.textContent =
    countLabel !== null ? countLabel : String(list.length);

  if (list.length === 0) {
    emptyFilterResultsEl.textContent = emptyMessage;
    emptyFilterResultsEl.hidden = false;
    filterResultsListEl.hidden = true;
    filterResultsListEl.innerHTML = "";
    return;
  }

  emptyFilterResultsEl.hidden = true;
  filterResultsListEl.hidden = false;
  filterResultsListEl.innerHTML = "";

  for (const product of list) {
    const item = createProductListItem(product, {
      showDescription: true,
      onSelect: (selected) => {
        populateProductForm(selected);
        productForm.scrollIntoView({ behavior: "smooth", block: "start" });
      },
    });
    filterResultsListEl.append(item);
  }
}

async function fetchDisplayProducts(page = 1) {
  const targetPage = Math.max(1, Number(page) || 1);
  clearFilterStatus();
  setDisplayLoading(true);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(
      `${DISPLAY_PRODUCTS_ENDPOINT}?page=${encodeURIComponent(targetPage)}`,
      {
        method: "GET",
        credentials: "include",
        signal: controller.signal,
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success !== true) {
      paginationWrapper.hidden = true;
      currentHasMore = false;
      renderFilterResults([], DEFAULT_EMPTY_FILTER_MSG);
      showFilterStatus(
        "error",
        data.reason || data.message || "Failed to load products."
      );
      return;
    }

    const products = Array.isArray(data.products)
      ? data.products.slice(0, DISPLAY_PAGE_SIZE)
      : [];
    const totalProducts = data.totalProducts ?? products.length;
    const resolvedPage = Number(data.currentPage) || targetPage;
    const totalPages =
      Number(data.totalPages) ||
      Math.max(1, Math.ceil(totalProducts / DISPLAY_PAGE_SIZE));
    const hasMore = Boolean(data.hasMore);

    if (products.length === 0) {
      currentPage = resolvedPage;
      currentHasMore = false;
      if (resolvedPage === 1) {
        paginationWrapper.hidden = true;
        renderFilterResults([], "No products available in inventory.");
      } else {
        updatePaginationControls(resolvedPage, totalPages, false);
        renderFilterResults([], "No more products on this page.");
      }
      clearFilterStatus();
      return;
    }

    renderFilterResults(
      products,
      DEFAULT_EMPTY_FILTER_MSG,
      `${products.length}/${totalProducts}`
    );
    updatePaginationControls(resolvedPage, totalPages, hasMore);
    showFilterStatus(
      "success",
      `Showing ${data.count ?? products.length} of ${totalProducts} product(s) (Page ${resolvedPage} of ${totalPages}).`
    );
  } catch (error) {
    paginationWrapper.hidden = true;
    currentHasMore = false;
    if (error.name === "AbortError") {
      showFilterStatus(
        "error",
        "Request timed out waiting for a server response. Check the backend server and database."
      );
    } else {
      showFilterStatus(
        "error",
        "Unable to reach the server. Make sure the backend is running on http://localhost:5000."
      );
    }
  } finally {
    clearTimeout(timeoutId);
    setDisplayLoading(false);
  }
}

toggleFilterBtn.addEventListener("click", () => {
  const shouldOpen = filterPanel.hidden || filterPanel.style.display === "none";
  filterPanel.hidden = !shouldOpen;
  filterPanel.style.display = shouldOpen ? "block" : "none";
  toggleFilterBtn.setAttribute("aria-expanded", String(shouldOpen));
  toggleFilterBtn.classList.toggle("active", shouldOpen);
  if (shouldOpen && filterProductIdInput) {
    filterProductIdInput.focus();
  }
});

displayItemsBtn.addEventListener("click", () => {
  fetchDisplayProducts(1);
});

prevPageBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    fetchDisplayProducts(currentPage - 1);
  }
});

nextPageBtn.addEventListener("click", () => {
  if (currentHasMore) {
    fetchDisplayProducts(currentPage + 1);
  }
});

filterForm.addEventListener("reset", () => {
  clearFilterStatus();
  fetchDisplayProducts(1);
});

filterForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFilterStatus();
  paginationWrapper.hidden = true;

  const rawParams = {
    product_id: filterProductIdInput.value.trim(),
    name: filterNameInput.value.trim(),
    category: filterCategoryInput.value.trim(),
    minPrice: filterMinPriceInput.value.trim(),
    maxPrice: filterMaxPriceInput.value.trim(),
    minQuantity: filterMinQuantityInput.value.trim(),
    maxQuantity: filterMaxQuantityInput.value.trim(),
  };

  if (
    rawParams.minPrice !== "" &&
    rawParams.maxPrice !== "" &&
    Number(rawParams.minPrice) > Number(rawParams.maxPrice)
  ) {
    showFilterStatus("error", "Min Price cannot be greater than Max Price.");
    return;
  }

  if (
    rawParams.minQuantity !== "" &&
    rawParams.maxQuantity !== "" &&
    Number(rawParams.minQuantity) > Number(rawParams.maxQuantity)
  ) {
    showFilterStatus(
      "error",
      "Min Quantity cannot be greater than Max Quantity."
    );
    return;
  }

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(rawParams)) {
    if (value !== "") {
      searchParams.set(key, value);
    }
  }

  const queryString = searchParams.toString();
  const requestUrl = queryString
    ? `${FILTER_PRODUCTS_ENDPOINT}?${queryString}`
    : FILTER_PRODUCTS_ENDPOINT;

  setFilterLoading(true);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(requestUrl, {
      method: "GET",
      credentials: "include",
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success !== true) {
      renderFilterResults([], DEFAULT_EMPTY_FILTER_MSG);
      showFilterStatus(
        "error",
        data.reason || data.message || "Failed to filter products."
      );
      return;
    }

    const products = Array.isArray(data.products) ? data.products : [];
    if (products.length === 0) {
      renderFilterResults([], data.reason || "No products matched your filter.");
      return;
    }

    renderFilterResults(products);
    showFilterStatus(
      "success",
      `Found ${data.count ?? products.length} product(s).`
    );
  } catch (error) {
    if (error.name === "AbortError") {
      showFilterStatus(
        "error",
        "Request timed out waiting for a server response. Check the backend server and database."
      );
    } else {
      showFilterStatus(
        "error",
        "Unable to reach the server. Make sure the backend is running on http://localhost:5000."
      );
    }
  } finally {
    clearTimeout(timeoutId);
    setFilterLoading(false);
  }
});

// Load page 1 of products when the Owner Dashboard opens
fetchDisplayProducts(1);
