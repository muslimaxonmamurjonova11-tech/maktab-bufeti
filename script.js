// Mahsulotlar: obyektlar massivi
const products = [
  { name: "Somsa", price: 6000, quantity: 0 },
  { name: "Choy", price: 2000, quantity: 0 },
  { name: "Shirinlik", price: 4500, quantity: 0 },
  { name: "Salat", price: 7000, quantity: 0 },
  { name: "Sharbat", price: 5000, quantity: 0 },
];

const DISCOUNT_LIMIT = 50000;
const DISCOUNT_RATE = 0.1;

// DOM elementlari
const productsBox = document.querySelector("#products");
const totalEl = document.querySelector("#total");
const discountEl = document.querySelector("#discount");
const clockEl = document.querySelector("#clock");
const form = document.querySelector("#order-form");
const nameInput = document.querySelector("#name");
const phoneInput = document.querySelector("#phone");
const errorEl = document.querySelector("#error");
const resultEl = document.querySelector("#result");

// Summani formatlash (callback sifatida uzatiladi)
const formatSum = (sum) => `${sum.toLocaleString("ru-RU")} so'm`;

// Mahsulotlarni sahifaga chiqarish
function renderProducts() {
  productsBox.innerHTML = products
    .map(
      (product, index) => `
      <div class="product" data-index="${index}">
        <div class="info">
          <strong>${product.name}</strong>
          <small>${formatSum(product.price)}</small>
        </div>
        <button type="button" class="minus">−</button>
        <span class="count">${product.quantity}</span>
        <button type="button" class="plus">+</button>
        <span class="row-sum">0</span>
      </div>`
    )
    .join("");
}

// Jami summa
function getTotal(list) {
  return list.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// Chegirma miqdori
function getDiscount(total) {
  return total > DISCOUNT_LIMIT ? total * DISCOUNT_RATE : 0;
}

// Natijani ekranga chiqarish, formatter - callback funksiya
function showTotal(formatter) {
  const total = getTotal(products);
  const discount = getDiscount(total);

  totalEl.textContent = formatter(total - discount);
  discountEl.textContent = discount
    ? `Summa: ${formatter(total)}, 10% chegirma: −${formatter(discount)}`
    : "";
}

// Mahsulot sonini o'zgartirish
function changeQuantity(row, step) {
  const product = products[row.dataset.index];
  product.quantity = Math.max(0, product.quantity + step);
  updateRow(row, product);
  showTotal(formatSum);
}

// Bitta qatorni yangilash
function updateRow(row, product) {
  row.querySelector(".count").textContent = product.quantity;
  row.querySelector(".row-sum").textContent =
    (product.price * product.quantity).toLocaleString("ru-RU");
}

// Tugmalarga hodisa bog'lash
function addButtonEvents() {
  document.querySelectorAll(".product").forEach((row) => {
    row.querySelector(".plus").addEventListener("click", () => changeQuantity(row, 1));
    row.querySelector(".minus").addEventListener("click", () => changeQuantity(row, -1));
  });
}

// Formani tekshirish: xato bo'lsa matn, bo'lmasa bo'sh satr qaytaradi
function validateOrder(name, phone) {
  if (products.every((item) => item.quantity === 0)) {
    return "Kamida bitta mahsulot tanlang!";
  }
  if (!name || !phone) {
    return "Ism va telefon raqamini kiriting!";
  }
  if (!/^\+?[\d\s-]{9,17}$/.test(phone)) {
    return "Telefon raqami noto'g'ri!";
  }
  return "";
}

// Buyurtma matnini tuzish
function buildOrderText(name, phone) {
  const lines = products
    .filter((item) => item.quantity > 0)
    .map((item) => `${item.name} × ${item.quantity} = ${formatSum(item.price * item.quantity)}`);
  const total = getTotal(products);
  const now = new Date();

  return [
    "✅ Buyurtma qabul qilindi!",
    `Buyurtmachi: ${name}, ${phone}`,
    ...lines,
    `To'lov: ${formatSum(total - getDiscount(total))}`,
    `Sana va vaqt: ${now.toLocaleDateString("ru-RU")} ${now.toLocaleTimeString("ru-RU")}`,
  ].join("\n");
}

// Buyurtmadan keyin sahifani tozalash
function resetOrder() {
  document.querySelectorAll(".product").forEach((row) => {
    const product = products[row.dataset.index];
    product.quantity = 0;
    updateRow(row, product);
  });
  showTotal(formatSum);
  form.reset();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const error = validateOrder(name, phone);

  errorEl.textContent = error;
  if (error) {
    resultEl.textContent = "";
    return;
  }

  // textContent foydalanuvchi matnini xavfsiz chiqaradi
  resultEl.textContent = buildOrderText(name, phone);
  resetOrder();
});

// Soat
function updateClock() {
  clockEl.textContent = `Soat: ${new Date().toLocaleTimeString("ru-RU")}`;
}

renderProducts();
addButtonEvents();
showTotal(formatSum);
updateClock();
setInterval(updateClock, 1000);
