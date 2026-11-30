const DATA_URL = "data/products.json";
const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

let products = [];
let activeCategory = "Semua";

function setStatus(state, message) {
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

async function loadProducts() {
  try {
    setStatus("loading", "Memuat data produk...");

    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    products = await response.json();
    renderProducts(products);
    setStatus("success", `${products.length} produk berhasil dimuat.`);
  } catch (error) {
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  }
}

function createEmptyState() {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent = "Belum ada produk yang tersedia.";

  return empty;
}

function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.classList.add("product-card");

  const title = document.createElement("h3");
  title.textContent = product.name;

  const description = document.createElement("p");
  description.textContent = product.description;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = product.category;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(product.price);

  const stock = document.createElement("span");
  stock.classList.add("stock-badge");

  if (product.stock <= 0) {
    stock.classList.add("empty");
    stock.textContent = "Habis";
  } else if (product.stock <= 15) {
    stock.classList.add("warning");
    stock.textContent = "Stok terbatas";
  } else {
    stock.textContent = "Tersedia";
  }

  card.append(title, description, category, price, stock);

  if (product.featured) {
    const badge = document.createElement("span");
    badge.classList.add("badge-unggulan");
    badge.textContent = "Unggulan";
    card.prepend(badge);
  }

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Sembunyikan";
  removeButton.classList.add("ghost-button");

  removeButton.addEventListener("click", () => {
    card.remove();
    catalogStatus.textContent =
      "Satu kartu disembunyikan dari tampilan sementara.";
  });

  card.append(removeButton);

  return card;
}

function renderProducts(items) {
  produkGrid.replaceChildren();

  if (items.length === 0) {
    produkGrid.append(createEmptyState());
    produkRingkasan.textContent = "0 produk ditemukan.";
    produkUnggulan.textContent = "Belum ada produk unggulan.";
    setStatus("success", "Request berhasil, tetapi data kosong.");
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  setStatus("success", `${items.length} produk berhasil dimuat.`);
  produkRingkasan.textContent = `${items.length} produk ditampilkan.`;
  const featuredProduct = items.find((product) => product.featured);

  produkUnggulan.textContent = featuredProduct
    ? `Produk unggulan: ${featuredProduct.name}`
    : "Belum ada produk unggulan.";
}

function applyFilter(category) {
  activeCategory = category;
  const filtered = category === "Semua"
    ? products
    : products.filter((product) => product.category === category);

  renderProducts(filtered);
}

tombolFilter.forEach((button) => {
  button.addEventListener("click", (event) => {
    tombolFilter.forEach((item) => item.classList.remove("is-active"));
    event.currentTarget.classList.add("is-active");
    applyFilter(event.currentTarget.dataset.filter ?? "Semua");
  });
});

loadProducts();
