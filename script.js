// Data Katalog dengan Foto Asli (Unsplash) + Fallback SVG
const FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#e2e8f0"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#475569" font-family="sans-serif" font-size="22" font-weight="bold">Nusantara Karya</text>
    </svg>`
  );

const products = [
  {
    id: 1,
    name: "Paket Layanan Dasar",
    category: "Layanan Dasar",
    price: 150000,
    priceLabel: "Rp 150.000",
    desc: "Layanan awal untuk kebutuhan standar dengan pengerjaan terukur dan panduan jelas.",
    image:
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    name: "Paket Lengkap Bulanan",
    category: "Langganan",
    price: 350000,
    priceLabel: "Rp 350.000",
    desc: "Pilihan paket rutin dengan pendampingan berkala dan laporan ringkas.",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    name: "Layanan Kustom",
    category: "Kustom",
    price: 0,
    priceLabel: "Hubungi Kami",
    desc: "Disesuaikan dengan permintaan khusus, skala kebutuhan, dan jadwal pelanggan.",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80",
  },
];

// State Aplikasi
let currentCategory = "Semua";
let searchQuery = "";
let cart = [];
let selectedProduct = null;

// Elemen DOM
const splashScreen = document.getElementById("splashScreen");
const splashProgress = document.getElementById("splashProgress");
const btnStartApp = document.getElementById("btnStartApp");

const loginScreen = document.getElementById("loginScreen");
const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const btnAutoFill = document.getElementById("btnAutoFill");
const loginError = document.getElementById("loginError");

const mainApp = document.getElementById("mainApp");
const userGreeting = document.getElementById("userGreeting");
const btnLogout = document.getElementById("btnLogout");

const catalogGrid = document.getElementById("catalogGrid");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");

const detailModal = document.getElementById("detailModal");
const btnCloseModal = document.getElementById("btnCloseModal");
const modalImg = document.getElementById("modalImg");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalPrice = document.getElementById("modalPrice");
const modalAddCart = document.getElementById("modalAddCart");

const btnOpenCart = document.getElementById("btnOpenCart");
const btnCloseCart = document.getElementById("btnCloseCart");
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const btnCheckout = document.getElementById("btnCheckout");

const contactForm = document.getElementById("contactForm");
const toastContainer = document.getElementById("toastContainer");

// Format Rupiah
function formatRupiah(num) {
  return "Rp " + num.toLocaleString("id-ID");
}

// Notifikasi Toast
function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ================= 1. SPLASH SCREEN =================
let progress = 0;
const splashTimer = setInterval(() => {
  progress += 10;
  splashProgress.style.width = `${progress}%`;
  if (progress >= 100) {
    clearInterval(splashTimer);
  }
}, 180);

btnStartApp.addEventListener("click", () => {
  splashScreen.classList.add("hidden");
  checkSession();
});

// ================= 2. LOGIN & LOGOUT =================
function checkSession() {
  const savedUser = localStorage.getItem("nk_user");
  if (savedUser) {
    loginScreen.classList.add("hidden");
    mainApp.classList.remove("hidden");
    userGreeting.textContent = `Halo, ${savedUser}`;
    renderCatalog();
  } else {
    mainApp.classList.add("hidden");
    loginScreen.classList.remove("hidden");
  }
}

togglePassword.addEventListener("click", () => {
  const isPass = passwordInput.type === "password";
  passwordInput.type = isPass ? "text" : "password";
  togglePassword.textContent = isPass ? "Tutup" : "Lihat";
});

btnAutoFill.addEventListener("click", () => {
  usernameInput.value = "zulfa";
  passwordInput.value = "123456";
  showToast("Akun demo diisi otomatis.");
});

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = usernameInput.value.trim();
  const pass = passwordInput.value.trim();

  if (user.length < 3 || pass.length < 4) {
    loginError.textContent = "Username minimal 3 huruf & password minimal 4 karakter.";
    return;
  }

  loginError.textContent = "";
  const formattedName = user.charAt(0).toUpperCase() + user.slice(1);
  localStorage.setItem("nk_user", formattedName);
  checkSession();
  showToast(`Selamat datang, ${formattedName}!`);
});

btnLogout.addEventListener("click", () => {
  localStorage.removeItem("nk_user");
  cart = [];
  updateCartUI();
  loginForm.reset();
  checkSession();
  showToast("Berhasil keluar dari aplikasi.");
});

// ================= 3. KATALOG, CARI & FILTER =================
function renderCatalog() {
  const filtered = products.filter((item) => {
    const matchCat =
      currentCategory === "Semua" || item.category === currentCategory;
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery) ||
      item.desc.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    catalogGrid.innerHTML = `<p style="color:#64748b;">Layanan yang kamu cari tidak ditemukan.</p>`;
    return;
  }

  catalogGrid.innerHTML = filtered
    .map(
      (item) => `
      <article class="card">
        <div class="card-img-wrap" onclick="openDetail(${item.id})">
          <img
            src="${item.image}"
            alt="${item.name}"
            class="card-img"
            onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
          />
          <span class="badge card-badge">${item.category}</span>
        </div>
        <div class="card-body">
          <h3>${item.name}</h3>
          <p>${item.desc}</p>
          <p class="price">${item.priceLabel}</p>
          <div class="card-actions">
            <button class="btn btn-outline" onclick="openDetail(${item.id})">Detail</button>
            <button class="btn btn-primary" onclick="addToCart(${item.id})">+ Keranjang</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.toLowerCase();
  renderCatalog();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderCatalog();
  });
});

// ================= 4. MODAL DETAIL =================
window.openDetail = function (id) {
  selectedProduct = products.find((p) => p.id === id);
  if (!selectedProduct) return;

  modalImg.src = selectedProduct.image;
  modalImg.onerror = () => (modalImg.src = FALLBACK_IMG);
  modalCategory.textContent = selectedProduct.category;
  modalTitle.textContent = selectedProduct.name;
  modalDesc.textContent = selectedProduct.desc;
  modalPrice.textContent = selectedProduct.priceLabel;
  detailModal.classList.remove("hidden");
};

btnCloseModal.addEventListener("click", () => {
  detailModal.classList.add("hidden");
});

detailModal.addEventListener("click", (e) => {
  if (e.target === detailModal) detailModal.classList.add("hidden");
});

modalAddCart.addEventListener("click", () => {
  if (selectedProduct) {
    addToCart(selectedProduct.id);
    detailModal.classList.add("hidden");
  }
});

// ================= 5. KERANJANG BELANJA =================
window.addToCart = function (id) {
  const item = products.find((p) => p.id === id);
  if (!item) return;

  const existing = cart.find((c) => c.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  updateCartUI();
  showToast(`${item.name} ditambahkan ke keranjang.`);
};

window.changeQty = function (id, delta) {
  const target = cart.find((c) => c.id === id);
  if (!target) return;

  target.qty += delta;
  if (target.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  updateCartUI();
};

function updateCartUI() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = totalQty;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p style="color:#64748b; text-align:center; margin-top:40px;">Keranjang masih kosong.</p>`;
    cartTotalEl.textContent = "Rp 0";
    return;
  }

  let totalHarga = 0;
  let hasCustom = false;

  cartItemsEl.innerHTML = cart
    .map((item) => {
      if (item.price === 0) hasCustom = true;
      totalHarga += item.price * item.qty;
      return `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" onerror="this.src='${FALLBACK_IMG}'" />
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <span>${item.price === 0 ? "Akan dikonfirmasi" : formatRupiah(item.price)}</span>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  cartTotalEl.textContent =
    hasCustom && totalHarga === 0
      ? "Akan dikonfirmasi"
      : hasCustom
      ? `${formatRupiah(totalHarga)} + Kustom`
      : formatRupiah(totalHarga);
}

function toggleCart(open) {
  cartDrawer.classList.toggle("open", open);
  cartOverlay.classList.toggle("hidden", !open);
}

btnOpenCart.addEventListener("click", () => toggleCart(true));
btnCloseCart.addEventListener("click", () => toggleCart(false));
cartOverlay.addEventListener("click", () => toggleCart(false));

btnCheckout.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Pilih minimal 1 layanan terlebih dahulu.");
    return;
  }
  cart = [];
  updateCartUI();
  toggleCart(false);
  showToast("Pesanan berhasil dikirim (simulasi)!");
});

// ================= 6. FORM KONTAK =================
contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  contactForm.reset();
  showToast("Pesan berhasil terkirim! Kami akan segera menghubungi kamu.");
});