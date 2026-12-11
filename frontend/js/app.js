const STORAGE_KEY = "gloria_pedidos_mayoristas";
const IGV_RATE = 0.18;

const elements = {
  date: document.querySelector("#current-date"),
  ordersCount: document.querySelector("#orders-count"),
  pendingCount: document.querySelector("#pending-count"),
  totalAmount: document.querySelector("#total-amount"),
  table: document.querySelector("#orders-table"),
  form: document.querySelector("#order-form"),
  newButton: document.querySelector("#new-order-button"),
  closeButton: document.querySelector("#close-form-button"),
  cancelButton: document.querySelector("#cancel-button"),
  addProductButton: document.querySelector("#add-product-button"),
  productsBody: document.querySelector("#products-body"),
  customer: document.querySelector("#customer-name"),
  reference: document.querySelector("#order-reference"),
  orderDate: document.querySelector("#order-date"),
  destination: document.querySelector("#order-destination"),
  notes: document.querySelector("#order-notes"),
  subtotal: document.querySelector("#subtotal-value"),
  igv: document.querySelector("#igv-value"),
  grandTotal: document.querySelector("#grand-total-value")
};

const money = value => new Intl.NumberFormat("es-PE", {
  style: "currency", currency: "PEN", minimumFractionDigits: 2
}).format(Number(value) || 0);

function localDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return true;
  } catch {
    alert("No fue posible guardar el pedido. Verifica el espacio disponible del navegador.");
    return false;
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit", month: "2-digit", year: "numeric"
  }).format(date);
}

function showForm(visible) {
  elements.form.classList.toggle("hidden", !visible);
  if (visible) elements.customer.focus();
}

function addProductRow(product = {}) {
  const row = document.createElement("tr");
  row.className = "product-row";
  row.innerHTML = `
    <td><input class="product-name" type="text" maxlength="100" required aria-label="Nombre del producto" placeholder="Ej. Leche evaporada" value="${escapeHtml(product.name || "")}"></td>
    <td><input class="number-input product-quantity" type="number" min="1" step="1" required aria-label="Cantidad" placeholder="0" value="${product.quantity ?? 1}"></td>
    <td><input class="number-input product-price" type="number" min="0.01" step="0.01" required aria-label="Precio unitario" placeholder="0.00" value="${product.unitPrice ?? ""}"></td>
    <td class="line-subtotal">S/ 0.00</td>
    <td><button class="remove-product" type="button" aria-label="Eliminar producto">Eliminar</button></td>
  `;
  elements.productsBody.appendChild(row);
  calculateTotals();
}

function readProductRows() {
  return [...elements.productsBody.querySelectorAll(".product-row")].map(row => {
    const name = row.querySelector(".product-name").value.trim();
    const quantity = Number(row.querySelector(".product-quantity").value);
    const unitPrice = Number(row.querySelector(".product-price").value);
    return {
      name,
      quantity,
      unitPrice,
      subtotal: Math.round(quantity * unitPrice * 100) / 100
    };
  });
}

function calculateTotals() {
  let subtotal = 0;
  elements.productsBody.querySelectorAll(".product-row").forEach(row => {
    const quantity = Number(row.querySelector(".product-quantity").value) || 0;
    const unitPrice = Number(row.querySelector(".product-price").value) || 0;
    const lineTotal = Math.round(quantity * unitPrice * 100) / 100;
    subtotal += lineTotal;
    row.querySelector(".line-subtotal").textContent = money(lineTotal);
  });

  subtotal = Math.round(subtotal * 100) / 100;
  const igv = Math.round(subtotal * IGV_RATE * 100) / 100;
  const total = Math.round((subtotal + igv) * 100) / 100;
  elements.subtotal.textContent = money(subtotal);
  elements.igv.textContent = money(igv);
  elements.grandTotal.textContent = money(total);
  return { subtotal, igv, total };
}

function render() {
  const orders = loadOrders();
  const pending = orders.filter(order => (order.status || "Pendiente") === "Pendiente").length;
  const totalAmount = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);

  elements.ordersCount.textContent = orders.length;
  elements.pendingCount.textContent = pending;
  elements.totalAmount.textContent = money(totalAmount);

  if (!orders.length) {
    elements.table.innerHTML = '<tr class="empty-row"><td colspan="7">Todavía no hay pedidos registrados.</td></tr>';
    return;
  }

  elements.table.innerHTML = orders.map(order => {
    const status = order.status || "Pendiente";
    return `
      <tr>
        <td><strong>${escapeHtml(order.reference)}</strong></td>
        <td>${escapeHtml(order.customer)}</td>
        <td>${escapeHtml(order.destination || "No especificado")}</td>
        <td>${formatDate(order.orderDate || order.createdAt?.slice(0, 10))}</td>
        <td><strong>${money(order.total)}</strong></td>
        <td><span class="status">${escapeHtml(status)}</span></td>
        <td><button class="details-button" type="button" data-order-id="${escapeHtml(order.id)}">Ver detalle</button></td>
      </tr>
      <tr class="details-row hidden" id="details-${escapeHtml(order.id)}">
        <td colspan="7">${renderOrderDetails(order)}</td>
      </tr>
    `;
  }).join("");
}

function renderOrderDetails(order) {
  const products = Array.isArray(order.products) ? order.products : [];
  const productMarkup = products.length
    ? products.map(product => `<div>${escapeHtml(product.name)} — ${Number(product.quantity) || 0} × ${money(product.unitPrice)} = <strong>${money(product.subtotal)}</strong></div>`).join("")
    : '<div>Este pedido fue registrado en una versión anterior y no contiene detalle de productos.</div>';

  return `<div class="details-list">
    <div><strong>Destino:</strong> ${escapeHtml(order.destination || "No especificado")}</div>
    <div><strong>Productos:</strong></div>
    ${productMarkup}
    <div><strong>Subtotal:</strong> ${money(order.subtotal)}</div>
    <div><strong>IGV:</strong> ${money(order.igv)}</div>
    <div><strong>Total:</strong> ${money(order.total)}</div>
    <div><strong>Observaciones:</strong> ${escapeHtml(order.notes || "Sin observaciones")}</div>
  </div>`;
}

elements.date.textContent = new Intl.DateTimeFormat("es-PE", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
}).format(new Date());
elements.orderDate.value = localDateValue();

elements.newButton.addEventListener("click", () => {
  elements.form.reset();
  elements.orderDate.value = localDateValue();
  elements.productsBody.innerHTML = "";
  addProductRow();
  showForm(true);
});

elements.closeButton.addEventListener("click", () => showForm(false));
elements.cancelButton.addEventListener("click", () => showForm(false));
elements.addProductButton.addEventListener("click", () => addProductRow());

elements.productsBody.addEventListener("input", calculateTotals);
elements.productsBody.addEventListener("click", event => {
  const removeButton = event.target.closest(".remove-product");
  if (!removeButton) return;
  const rows = elements.productsBody.querySelectorAll(".product-row");
  if (rows.length === 1) {
    alert("El pedido debe contener al menos un producto.");
    return;
  }
  removeButton.closest(".product-row").remove();
  calculateTotals();
});

elements.table.addEventListener("click", event => {
  const button = event.target.closest(".details-button");
  if (!button) return;
  const details = document.querySelector(`#details-${CSS.escape(button.dataset.orderId)}`);
  if (!details) return;
  details.classList.toggle("hidden");
  button.textContent = details.classList.contains("hidden") ? "Ver detalle" : "Ocultar";
});

elements.form.addEventListener("submit", event => {
  event.preventDefault();

  const customer = elements.customer.value.trim();
  const reference = elements.reference.value.trim();
  const destination = elements.destination.value.trim();
  const orderDate = elements.orderDate.value;
  const products = readProductRows();

  if (!customer || !reference || !destination || !orderDate) {
    alert("Completa todos los campos obligatorios del pedido.");
    return;
  }

  if (products.length === 0 || products.some(product =>
    !product.name || !Number.isInteger(product.quantity) || product.quantity < 1 ||
    !Number.isFinite(product.unitPrice) || product.unitPrice <= 0
  )) {
    alert("Verifica los productos: cada uno debe tener nombre, cantidad entera y precio mayor que cero.");
    return;
  }

  const orders = loadOrders();
  if (orders.some(order => String(order.reference).toLowerCase() === reference.toLowerCase())) {
    alert("Ya existe un pedido con ese número.");
    elements.reference.focus();
    return;
  }

  const totals = calculateTotals();
  const order = {
    id: globalThis.crypto?.randomUUID?.() || `PED-${Date.now()}`,
    reference,
    customer,
    destination,
    orderDate,
    notes: elements.notes.value.trim(),
    products,
    subtotal: totals.subtotal,
    igv: totals.igv,
    total: totals.total,
    status: "Pendiente",
    createdAt: new Date().toISOString()
  };

  orders.unshift(order);
  if (!saveOrders(orders)) return;

  elements.form.reset();
  elements.productsBody.innerHTML = "";
  elements.orderDate.value = localDateValue();
  showForm(false);
  render();
  alert("El pedido se registró correctamente.");
});

render();
