import { apiFetch, APIError } from "./api.js";
import { setAuth, clearAuth, getCurrentUser } from "./authState.js";

const guestSection = document.querySelector("#guest-section");
const catalogSection = document.querySelector("#catalog-section");
const profileSection = document.querySelector("#profile-section");
const adminSection = document.querySelector("#admin-section");

const loginLink = document.querySelector("#login-link");
const profileLink = document.querySelector("#profile-link");
const adminLink = document.querySelector("#admin-link");
const themeSelect = document.querySelector("#theme-select");

const themeStorageKey = "shop-theme";
const availableThemes = new Set(["soft", "light", "dark"]);

function applyTheme(theme) {
    const selectedTheme = availableThemes.has(theme) ? theme : "soft";
    document.documentElement.dataset.theme = selectedTheme;
    themeSelect.value = selectedTheme;
}

applyTheme(localStorage.getItem(themeStorageKey) ?? "soft");
themeSelect.addEventListener("change", () => {
    applyTheme(themeSelect.value);
    localStorage.setItem(themeStorageKey, themeSelect.value);
});

const form = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const loginButton = document.querySelector("#login-button");
const loginError = document.querySelector("#login-error");

const profileName = document.querySelector("#profile-name");
const logoutButton = document.querySelector("#logout-button");
const ordersButton = document.querySelector("#orders-button");
const ordersStatus = document.querySelector("#orders-status");
const ordersList = document.querySelector("#orders-list");

const catalogStatus = document.querySelector("#catalog-status");
const productsList = document.querySelector("#products-list");
const adminCategoryForm = document.querySelector("#admin-category-form");
const adminCategoryName = document.querySelector("#admin-category-name");
const adminProductForm = document.querySelector("#admin-product-form");
const adminProductCategory = document.querySelector("#admin-product-category");
const adminProductName = document.querySelector("#admin-product-name");
const adminProductPrice = document.querySelector("#admin-product-price");
const adminProductStock = document.querySelector("#admin-product-stock");
const adminProductDescription = document.querySelector("#admin-product-description");
const adminStatus = document.querySelector("#admin-status");
const adminProducts = document.querySelector("#admin-products");

function showOnly(section) {
    for (const item of [guestSection, catalogSection, profileSection, adminSection]) {
        item.hidden = item !== section;
    }
}

function renderNavigation() {
    const user = getCurrentUser();
    loginLink.hidden = Boolean(user);
    profileLink.hidden = !user;
    adminLink.hidden = user?.role !== "admin";
}

function requireUser() {
    if (!getCurrentUser()) {
        location.hash = "#/login";
        return false;
    }
    return true;
}

function requireAdmin() {
    const user = getCurrentUser();
    if (!user) {
        location.hash = "#/login";
        return false;
    }
    if (user.role !== "admin") {
        alert("Недостаточно прав");
        location.hash = "#/catalog";
        return false;
    }
    return true;
}

async function loadProducts() {
    catalogStatus.textContent = "Загрузка товаров...";
    productsList.replaceChildren();
    try {
        // Предполагается, что backend реализует GET /api/products.
        const data = await apiFetch("/products");
        const products = Array.isArray(data) ? data : data?.products;
        if (!Array.isArray(products)) {
            throw new Error("Неожиданный формат ответа /api/products");
        }
        catalogStatus.textContent = products.length
            ? `Товаров: ${products.length}`
            : "Товары отсутствуют";
        const groups = new Map();
        for (const product of products) {
            const categoryName = product.categories?.name ?? "Без категории";
            if (!groups.has(categoryName)) groups.set(categoryName, []);
            groups.get(categoryName).push(product);
        }

        for (const [categoryName, categoryProducts] of groups) {
            const section = document.createElement("section");
            section.className = "product-category";

            const heading = document.createElement("h3");
            heading.textContent = categoryName;
            section.append(heading);

            const items = document.createElement("div");
            items.className = "category-products";
            for (const product of categoryProducts) {
                const item = document.createElement("article");
                item.className = "product-card";

                const name = document.createElement("h4");
                name.textContent = product.name;
                const description = document.createElement("p");
                description.className = "product-description";
                description.textContent = product.description ?? "";
                const price = document.createElement("p");
                price.className = "product-price";
                price.textContent = `${product.price.toLocaleString("ru-RU")} ₸`;
                item.append(name, description, price);
                items.append(item);
            }

            section.append(items);
            productsList.append(section);
        }
    } catch (error) {
        catalogStatus.textContent = `Не удалось загрузить товары: ${error.message}`;
    }
}

function setAdminStatus(message, isError = false) {
    adminStatus.textContent = message;
    adminStatus.classList.toggle("error-message", isError);
}

function renderAdminProducts(products) {
    adminProducts.replaceChildren();
    const groups = new Map(adminCategories.map((category) => [category.name, []]));

    for (const product of products) {
        const categoryName = product.categories?.name ?? "Без категории";
        if (!groups.has(categoryName)) groups.set(categoryName, []);
        groups.get(categoryName).push(product);
    }

    for (const [categoryName, categoryProducts] of groups) {
        const section = document.createElement("section");
        section.className = "admin-product-category";
        const heading = document.createElement("h3");
        heading.textContent = `${categoryName} (${categoryProducts.length})`;
        section.append(heading);

        if (categoryProducts.length === 0) {
            const empty = document.createElement("p");
            empty.className = "muted-text";
            empty.textContent = "В этой категории пока нет товаров.";
            section.append(empty);
        }

        for (const product of categoryProducts) {
            const row = document.createElement("article");
            row.className = "admin-product-row";

            const name = document.createElement("strong");
            name.className = "admin-product-name";
            name.textContent = product.name;

            const editForm = document.createElement("form");
            editForm.className = "admin-product-edit-form";
            editForm.dataset.productId = String(product.id);

            const priceInput = document.createElement("input");
            priceInput.type = "number";
            priceInput.min = "0";
            priceInput.step = "1";
            priceInput.required = true;
            priceInput.value = String(product.price);
            priceInput.setAttribute("aria-label", `Новая цена: ${product.name}`);

            const descriptionInput = document.createElement("textarea");
            descriptionInput.rows = 2;
            descriptionInput.value = product.description ?? "";
            descriptionInput.setAttribute("aria-label", `Описание: ${product.name}`);

            const saveButton = document.createElement("button");
            saveButton.type = "submit";
            saveButton.textContent = "Сохранить";
            editForm.append(priceInput, descriptionInput, saveButton);

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "danger-button";
            deleteButton.dataset.deleteId = String(product.id);
            deleteButton.dataset.productName = product.name;
            deleteButton.textContent = "Удалить";
            deleteButton.setAttribute("aria-label", `Удалить товар: ${product.name}`);

            row.append(name, editForm, deleteButton);
            section.append(row);
        }
        adminProducts.append(section);
    }
}

let adminCategories = [];

async function loadAdminPanel(selectedCategoryId = "") {
    setAdminStatus("Загружаю категории и товары...");
    try {
        const [categoriesData, productsData] = await Promise.all([
            apiFetch("/categories"),
            apiFetch("/products")
        ]);
        const products = Array.isArray(productsData) ? productsData : productsData?.products;
        if (!Array.isArray(categoriesData) || !Array.isArray(products)) {
            throw new Error("Сервер вернул неверный формат категорий или товаров.");
        }

        adminCategories = categoriesData;
        adminProductCategory.replaceChildren();
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Выберите категорию";
        placeholder.disabled = true;
        placeholder.selected = true;
        adminProductCategory.append(placeholder);

        for (const category of adminCategories) {
            const option = document.createElement("option");
            option.value = String(category.id);
            option.textContent = category.name;
            adminProductCategory.append(option);
        }
        if (selectedCategoryId && adminCategories.some((category) => String(category.id) === String(selectedCategoryId))) {
            adminProductCategory.value = String(selectedCategoryId);
        }

        renderAdminProducts(products);
        setAdminStatus(`Категорий: ${adminCategories.length}. Товаров: ${products.length}.`);
    } catch (error) {
        setAdminStatus(error.message, true);
    }
}

function renderPage() {
    const page = location.hash || "#/catalog";
    if (page === "#/profile") {
        if (!requireUser()) return;
        profileName.textContent = `Здравствуйте, ${getCurrentUser().name ?? getCurrentUser().email}`;
        showOnly(profileSection);
    } else if (page === "#/admin") {
        if (!requireAdmin()) return;
        showOnly(adminSection);
        void loadAdminPanel();
    } else if (page === "#/login") {
        if (getCurrentUser()) {
            location.hash = "#/profile";
            return;
        }
        showOnly(guestSection);
    } else {
        showOnly(catalogSection);
        void loadProducts();
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginError.textContent = "";
    loginButton.disabled = true;
    try {
        const data = await apiFetch("/auth/login", {
            method: "POST",
            body: { email: emailInput.value, password: passwordInput.value }
        });
        if (!data?.accessToken || !data?.user) {
            throw new Error("Сервер не вернул accessToken или user");
        }
        setAuth(data);
        form.reset();
        renderNavigation();
        location.hash = "#/profile";
        renderPage(); // Срабатывает и если hash уже был #/profile.
    } catch (error) {
        loginError.textContent = error.message;
    } finally {
        loginButton.disabled = false;
    }
});

adminCategoryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = adminCategoryName.value.trim();
    if (!name) return;

    try {
        const category = await apiFetch("/categories", {
            method: "POST",
            body: { name }
        });
        adminCategoryForm.reset();
        await loadAdminPanel(category.id);
        setAdminStatus(`Категория «${category.name}» добавлена.`);
    } catch (error) {
        setAdminStatus(error.message, true);
    }
});

adminProductForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const categoryId = Number(adminProductCategory.value);
    const price = Number(adminProductPrice.value);
    const stockQuantity = Number(adminProductStock.value);
    if (!Number.isSafeInteger(categoryId) || !Number.isSafeInteger(price) || !Number.isSafeInteger(stockQuantity)) {
        setAdminStatus("Укажите категорию, целую цену и целое количество на складе.", true);
        return;
    }

    try {
        await apiFetch("/products", {
            method: "POST",
            body: {
                name: adminProductName.value.trim(),
                price,
                category_id: categoryId,
                description: adminProductDescription.value.trim() || null,
                characteristics: {},
                stockQuantity
            }
        });
        adminProductForm.reset();
        await loadAdminPanel(categoryId);
        setAdminStatus("Товар добавлен в выбранную категорию.");
    } catch (error) {
        setAdminStatus(error.message, true);
    }
});

adminProducts.addEventListener("submit", async (event) => {
    const editForm = event.target.closest("form.admin-product-edit-form[data-product-id]");
    if (!editForm) return;
    event.preventDefault();

    const productId = Number(editForm.dataset.productId);
    const price = Number(editForm.querySelector("input").value);
    const description = editForm.querySelector("textarea").value.trim();
    if (!Number.isSafeInteger(productId) || !Number.isSafeInteger(price) || price < 0) {
        setAdminStatus("Введите корректную целую цену.", true);
        return;
    }

    try {
        await apiFetch(`/products/${productId}`, {
            method: "PATCH",
            body: { price, description }
        });
        await loadAdminPanel(adminProductCategory.value);
        setAdminStatus("Цена и описание обновлены.");
    } catch (error) {
        setAdminStatus(error.message, true);
    }
});

adminProducts.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-delete-id]");
    if (!button) return;
    const productId = Number(button.dataset.deleteId);
    const productName = button.dataset.productName;
    if (!Number.isSafeInteger(productId) || !confirm(`Удалить товар «${productName}»?`)) return;

    try {
        await apiFetch(`/products/${productId}`, { method: "DELETE" });
        await loadAdminPanel(adminProductCategory.value);
        setAdminStatus(`Товар «${productName}» удалён.`);
    } catch (error) {
        setAdminStatus(error.message, true);
    }
});

ordersButton.addEventListener("click", async () => {
    ordersStatus.textContent = "Загрузка...";
    ordersList.replaceChildren();
    try {
        // Работает только при наличии GET /api/orders/my на backend.
        const orders = await apiFetch("/orders/my");
        if (!Array.isArray(orders)) {
            throw new Error("Неожиданный формат ответа /api/orders/my");
        }
        ordersStatus.textContent = `Заказов: ${orders.length}`;
        for (const order of orders) {
            const item = document.createElement("div");
            item.textContent = `Заказ #${order.id}: ${order.status}`;
            ordersList.append(item);
        }
    } catch (error) {
        ordersStatus.textContent = error.message;
        if (error instanceof APIError && error.status === 401) {
            renderNavigation();
            location.hash = "#/login";
            renderPage();
        }
    }
});

logoutButton.addEventListener("click", () => {
    clearAuth();
    ordersList.replaceChildren();
    ordersStatus.textContent = "";
    renderNavigation();
    location.hash = "#/login";
    renderPage();
});

window.addEventListener("hashchange", renderPage);
renderNavigation();
renderPage();
