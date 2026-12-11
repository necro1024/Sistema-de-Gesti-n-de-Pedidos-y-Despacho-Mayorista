const STORAGE_KEY = "gloria_pedidos_mayoristas";
const CUSTOMERS_KEY = "gloria_clientes_mayoristas";
const PRODUCTS_KEY = "gloria_catalogo_productos";
const DISPATCHES_KEY = "gloria_despachos_mayoristas";
const IGV_RATE = 0.18;
const elements = {
  date: document.querySelector("#current-date"), ordersCount: document.querySelector("#orders-count"),
  pendingCount: document.querySelector("#pending-count"), totalAmount: document.querySelector("#total-amount"),
  table: document.querySelector("#orders-table"), search: document.querySelector("#order-search"), statusFilter: document.querySelector("#order-status-filter"), filterResults: document.querySelector("#order-filter-results"), form: document.querySelector("#order-form"),
  newButton: document.querySelector("#new-order-button"), closeButton: document.querySelector("#close-form-button"),
  cancelButton: document.querySelector("#cancel-button"), addProductButton: document.querySelector("#add-product-button"),
  productsBody: document.querySelector("#products-body"), customerSelect: document.querySelector("#customer-select"),
  reference: document.querySelector("#order-reference"), orderDate: document.querySelector("#order-date"),
  destination: document.querySelector("#order-destination"), notes: document.querySelector("#order-notes"),
  subtotal: document.querySelector("#subtotal-value"), igv: document.querySelector("#igv-value"),
  grandTotal: document.querySelector("#grand-total-value"), customerForm: document.querySelector("#customer-form"),
  newCustomerButton: document.querySelector("#new-customer-button"),
  closeCustomerButton: document.querySelector("#close-customer-form-button"),
  cancelCustomerButton: document.querySelector("#cancel-customer-button"),
  customerRuc: document.querySelector("#customer-ruc"), customerBusinessName: document.querySelector("#customer-business-name"),
  customerContact: document.querySelector("#customer-contact"), customerPhone: document.querySelector("#customer-phone"),
  customerAddress: document.querySelector("#customer-address"), customerZone: document.querySelector("#customer-zone"),
  customersTable: document.querySelector("#customers-table"),
  catalogForm: document.querySelector("#catalog-form"),
  newCatalogProductButton: document.querySelector("#new-catalog-product-button"),
  closeCatalogFormButton: document.querySelector("#close-catalog-form-button"),
  cancelCatalogFormButton: document.querySelector("#cancel-catalog-form-button"),
  catalogCode: document.querySelector("#catalog-product-code"),
  catalogName: document.querySelector("#catalog-product-name"),
  catalogCategory: document.querySelector("#catalog-product-category"),
  catalogUnit: document.querySelector("#catalog-product-unit"),
  catalogPrice: document.querySelector("#catalog-product-price"),
  catalogTable: document.querySelector("#catalog-table"),
  dispatchPendingTable: document.querySelector("#dispatch-pending-table"),
  dispatchHistoryTable: document.querySelector("#dispatch-history-table"),
  dispatchPendingSummary: document.querySelector("#dispatch-pending-summary"),
  dispatchForm: document.querySelector("#dispatch-form"),
  dispatchDate: document.querySelector("#dispatch-date"),
  dispatchResponsible: document.querySelector("#dispatch-responsible"),
  dispatchNotes: document.querySelector("#dispatch-notes"),
  dispatchSelectedOrder: document.querySelector("#dispatch-selected-order"),
  cancelDispatchButton: document.querySelector("#cancel-dispatch-button")
};
const money = value => new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", minimumFractionDigits: 2 }).format(Number(value) || 0);
function localDateValue(date = new Date()) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function readStorage(key) {
  try { const saved = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(saved) ? saved : []; }
  catch { return []; }
}
function loadOrders() { return readStorage(STORAGE_KEY); }
function loadCustomers() { return readStorage(CUSTOMERS_KEY); }
function loadProducts() { return readStorage(PRODUCTS_KEY); }
function loadDispatches() { return readStorage(DISPATCHES_KEY); }
function saveCollection(key, records, message) {
  try { localStorage.setItem(key, JSON.stringify(records)); return true; }
  catch { alert(message); return false; }
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}
function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value + "T00:00:00");
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
}
function showForm(visible) {
  elements.form.classList.toggle("hidden", !visible);
  if (visible) elements.customerSelect.focus();
}
function showCustomerForm(visible) {
  elements.customerForm.classList.toggle("hidden", !visible);
  if (visible) elements.customerRuc.focus();
}
function renderCustomerOptions() {
  const customers = loadCustomers();
  elements.customerSelect.innerHTML = '<option value="">Selecciona un cliente registrado</option>' +
    customers.map(customer => '<option value="' + escapeHtml(customer.id) + '">' +
      escapeHtml(customer.businessName) + ' — RUC ' + escapeHtml(customer.ruc) + '</option>').join("");
}
function renderCustomers() {
  const customers = loadCustomers();
  if (!customers.length) {
    elements.customersTable.innerHTML = '<tr class="empty-row"><td colspan="6">Todavía no hay clientes registrados.</td></tr>';
  } else {
    elements.customersTable.innerHTML = customers.map(customer =>
      '<tr><td><strong>' + escapeHtml(customer.ruc) + '</strong></td>' +
      '<td>' + escapeHtml(customer.businessName) + '</td>' +
      '<td>' + escapeHtml(customer.contact || "—") + '</td>' +
      '<td>' + escapeHtml(customer.phone || "—") + '</td>' +
      '<td>' + escapeHtml(customer.zone) + '</td>' +
      '<td>' + escapeHtml(customer.address) + '</td></tr>'
    ).join("");
  }
  renderCustomerOptions();
}
function renderCatalog() {
  const products = loadProducts();
  if (!products.length) {
    elements.catalogTable.innerHTML = '<tr class="empty-row"><td colspan="5">Todavía no hay productos registrados.</td></tr>';
  } else {
    elements.catalogTable.innerHTML = products.map(product =>
      '<tr><td><strong>' + escapeHtml(product.code) + '</strong></td>' +
      '<td>' + escapeHtml(product.name) + '</td>' +
      '<td>' + escapeHtml(product.category) + '</td>' +
      '<td>' + escapeHtml(product.unit) + '</td>' +
      '<td>' + money(product.unitPrice) + '</td></tr>'
    ).join("");
  }
}

function renderProductOptions(selectedId = "") {
  const products = loadProducts();
  return '<option value="">Selecciona un producto</option>' + products.map(product =>
    '<option value="' + escapeHtml(product.id) + '" ' + (product.id === selectedId ? "selected" : "") + '>' +
    escapeHtml(product.code + " — " + product.name) + '</option>'
  ).join("");
}

function addProductRow(product = {}) {
  const row = document.createElement("tr");
  row.className = "product-row";
  row.innerHTML = '<td><select class="product-select" required aria-label="Producto">' +
    renderProductOptions(product.productId || "") + '</select></td>' +
    '<td><input class="number-input product-quantity" type="number" min="1" step="1" required aria-label="Cantidad" placeholder="0" value="' + (product.quantity ?? 1) + '"></td>' +
    '<td><input class="number-input product-price" type="number" min="0.01" step="0.01" readonly aria-label="Precio unitario" placeholder="0.00" value="' + (product.unitPrice ?? "") + '"></td>' +
    '<td class="line-subtotal">S/ 0.00</td><td><button class="remove-product" type="button" aria-label="Eliminar producto">Eliminar</button></td>';
  elements.productsBody.appendChild(row);
  if (product.productId) updateProductRow(row);
  calculateTotals();
}

function updateProductRow(row) {
  const selected = loadProducts().find(item => item.id === row.querySelector(".product-select").value);
  const priceInput = row.querySelector(".product-price");
  priceInput.value = selected ? Number(selected.unitPrice).toFixed(2) : "";
  calculateTotals();
}

function readProductRows() {
  return [...elements.productsBody.querySelectorAll(".product-row")].map(row => {
    const product = loadProducts().find(item => item.id === row.querySelector(".product-select").value);
    const quantity = Number(row.querySelector(".product-quantity").value);
    const unitPrice = Number(row.querySelector(".product-price").value);
    return {
      productId: product?.id || "",
      code: product?.code || "",
      name: product?.name || "",
      unit: product?.unit || "",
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

let selectedDispatchOrderId = null;
function closeDispatchForm() {
  selectedDispatchOrderId = null;
  elements.dispatchForm.classList.add("hidden");
  elements.dispatchForm.reset();
}
function openDispatchForm(orderId) {
  const order = loadOrders().find(item => item.id === orderId);
  if (!order || (order.status || "Pendiente") !== "Pendiente") {
    alert("Este pedido ya no está disponible para despacho.");
    renderDispatches();
    return;
  }
  selectedDispatchOrderId = orderId;
  elements.dispatchSelectedOrder.textContent = order.reference + " · " + order.customer + " · " + order.destination;
  elements.dispatchDate.value = localDateValue();
  elements.dispatchResponsible.value = "";
  elements.dispatchNotes.value = "";
  elements.dispatchForm.classList.remove("hidden");
  elements.dispatchResponsible.focus();
}
function renderDispatches() {
  const orders = loadOrders();
  const pending = orders.filter(order => (order.status || "Pendiente") === "Pendiente");
  const dispatches = loadDispatches();
  elements.dispatchPendingSummary.textContent = pending.length + (pending.length === 1 ? " pedido pendiente" : " pedidos pendientes");
  elements.dispatchPendingTable.innerHTML = pending.length ? pending.map(order =>
    '<tr><td><strong>' + escapeHtml(order.reference) + '</strong></td>' +
    '<td>' + escapeHtml(order.customer) + '</td><td>' + escapeHtml(order.destination || "—") + '</td>' +
    '<td>' + money(order.total) + '</td><td><button class="dispatch-action" type="button" data-dispatch-order="' +
    escapeHtml(order.id) + '">Preparar despacho</button></td></tr>'
  ).join("") : '<tr class="empty-row"><td colspan="5">No hay pedidos pendientes.</td></tr>';
  elements.dispatchHistoryTable.innerHTML = dispatches.length ? dispatches.map(dispatch =>
    '<tr><td><strong>' + escapeHtml(dispatch.reference) + '</strong></td>' +
    '<td>' + escapeHtml(dispatch.customer) + '</td><td>' + escapeHtml(dispatch.destination) + '</td>' +
    '<td>' + formatDate(dispatch.dispatchDate) + '</td><td>' + escapeHtml(dispatch.responsible) + '</td>' +
    '<td>' + escapeHtml(dispatch.notes || "—") + '</td></tr>'
  ).join("") : '<tr class="empty-row"><td colspan="6">Todavía no hay despachos registrados.</td></tr>';
}
function render() {
  const orders = loadOrders();
  elements.ordersCount.textContent = orders.length;
  elements.pendingCount.textContent = orders.filter(order => (order.status || "Pendiente") === "Pendiente").length;
  elements.totalAmount.textContent = money(orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0));
  const term = elements.search.value.trim().toLocaleLowerCase("es");
  const statusFilter = elements.statusFilter.value;
  const filtered = orders.filter(order => {
    const status = order.status || "Pendiente";
    const searchable = [order.reference, order.customer, order.destination, order.customerRuc].join(" ").toLocaleLowerCase("es");
    return (!term || searchable.includes(term)) && (statusFilter === "Todos" || status === statusFilter);
  });
  elements.filterResults.textContent = filtered.length + (filtered.length === 1 ? " pedido encontrado" : " pedidos encontrados");
  if (!filtered.length) {
    elements.table.innerHTML = '<tr class="empty-row"><td colspan="7">' +
      (orders.length ? "No hay pedidos que coincidan con los filtros." : "Todavía no hay pedidos registrados.") +
      '</td></tr>';
    return;
  }
  elements.table.innerHTML = filtered.map(order => {
    const status = order.status || "Pendiente";
    const statusClass = status === "Despachado" ? "status-dispatched" : "status-pending";
    return '<tr><td><strong>' + escapeHtml(order.reference) + '</strong></td>' +
      '<td>' + escapeHtml(order.customer) + '</td><td>' + escapeHtml(order.destination || "No especificado") + '</td>' +
      '<td>' + formatDate(order.orderDate || order.createdAt?.slice(0, 10)) + '</td>' +
      '<td><strong>' + money(order.total) + '</strong></td><td><span class="status ' + statusClass + '">' + escapeHtml(status) + '</span></td>' +
      '<td><button class="details-button" type="button" data-order-id="' + escapeHtml(order.id) + '">Ver detalle</button></td></tr>' +
      '<tr class="details-row hidden" id="details-' + escapeHtml(order.id) + '"><td colspan="7">' + renderOrderDetails(order) + '</td></tr>';
  }).join("");
}
function renderOrderDetails(order) {
  const products = Array.isArray(order.products) ? order.products : [];
  const markup = products.length ? products.map(product =>
    '<div>' + escapeHtml(product.name) + ' — ' + (Number(product.quantity) || 0) + ' × ' +
    money(product.unitPrice) + ' = <strong>' + money(product.subtotal) + '</strong></div>'
  ).join("") : '<div>Este pedido fue registrado en una versión anterior y no contiene detalle de productos.</div>';
  return '<div class="details-list"><div><strong>Destino:</strong> ' + escapeHtml(order.destination || "No especificado") +
    '</div><div><strong>Productos:</strong></div>' + markup +
    '<div><strong>Subtotal:</strong> ' + money(order.subtotal) + '</div><div><strong>IGV:</strong> ' + money(order.igv) +
    '</div><div><strong>Total:</strong> ' + money(order.total) + '</div><div><strong>Observaciones:</strong> ' +
    escapeHtml(order.notes || "Sin observaciones") + '</div></div>';
}
elements.date.textContent = new Intl.DateTimeFormat("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
elements.orderDate.value = localDateValue();

function showCatalogForm(visible) {
  elements.catalogForm.classList.toggle("hidden", !visible);
  if (visible) elements.catalogCode.focus();
}

elements.newCatalogProductButton.addEventListener("click", () => {
  elements.catalogForm.reset();
  showCatalogForm(true);
});
elements.closeCatalogFormButton.addEventListener("click", () => showCatalogForm(false));
elements.cancelCatalogFormButton.addEventListener("click", () => showCatalogForm(false));

elements.catalogForm.addEventListener("submit", event => {
  event.preventDefault();
  const product = {
    id: globalThis.crypto?.randomUUID?.() || "PROD-" + Date.now(),
    code: elements.catalogCode.value.trim(),
    name: elements.catalogName.value.trim(),
    category: elements.catalogCategory.value.trim(),
    unit: elements.catalogUnit.value.trim(),
    unitPrice: Number(elements.catalogPrice.value),
    createdAt: new Date().toISOString()
  };

  if (!Number.isFinite(product.unitPrice) || product.unitPrice <= 0) {
    alert("Ingresa un precio unitario mayor que cero.");
    elements.catalogPrice.focus();
    return;
  }

  const products = loadProducts();
  if (products.some(item => item.code.toLowerCase() === product.code.toLowerCase())) {
    alert("Ya existe un producto registrado con ese código.");
    elements.catalogCode.focus();
    return;
  }

  products.unshift(product);
  if (!saveCollection(PRODUCTS_KEY, products, "No fue posible guardar el producto en el navegador.")) return;
  elements.catalogForm.reset();
  showCatalogForm(false);
  renderCatalog();
  alert("El producto se registró correctamente.");
});

elements.newCustomerButton.addEventListener("click", () => { elements.customerForm.reset(); showCustomerForm(true); });
elements.closeCustomerButton.addEventListener("click", () => showCustomerForm(false));
elements.cancelCustomerButton.addEventListener("click", () => showCustomerForm(false));
elements.customerForm.addEventListener("submit", event => {
  event.preventDefault();
  const customer = {
    id: globalThis.crypto?.randomUUID?.() || "CLI-" + Date.now(),
    ruc: elements.customerRuc.value.trim(),
    businessName: elements.customerBusinessName.value.trim(),
    contact: elements.customerContact.value.trim(),
    phone: elements.customerPhone.value.trim(),
    address: elements.customerAddress.value.trim(),
    zone: elements.customerZone.value.trim(),
    createdAt: new Date().toISOString()
  };
  if (!/^\d{11}$/.test(customer.ruc)) {
    alert("El RUC debe contener exactamente 11 dígitos.");
    elements.customerRuc.focus();
    return;
  }
  const customers = loadCustomers();
  if (customers.some(item => item.ruc === customer.ruc)) {
    alert("Ya existe un cliente registrado con ese RUC.");
    elements.customerRuc.focus();
    return;
  }
  customers.unshift(customer);
  if (!saveCollection(CUSTOMERS_KEY, customers, "No fue posible guardar el cliente en el navegador.")) return;
  elements.customerForm.reset();
  showCustomerForm(false);
  renderCustomers();
  alert("El cliente se registró correctamente.");
});

elements.newButton.addEventListener("click", () => {
  elements.form.reset();
  elements.orderDate.value = localDateValue();
  elements.productsBody.innerHTML = "";
  renderCustomerOptions();
  addProductRow();
  showForm(true);
});
elements.closeButton.addEventListener("click", () => showForm(false));
elements.cancelButton.addEventListener("click", () => showForm(false));
elements.addProductButton.addEventListener("click", () => addProductRow());
elements.customerSelect.addEventListener("change", () => {
  const customer = loadCustomers().find(item => item.id === elements.customerSelect.value);
  if (customer) elements.destination.value = customer.zone;
});
elements.productsBody.addEventListener("input", calculateTotals);
elements.productsBody.addEventListener("change", event => {
  if (event.target.matches(".product-select")) updateProductRow(event.target.closest(".product-row"));
});
elements.productsBody.addEventListener("click", event => {
  const button = event.target.closest(".remove-product");
  if (!button) return;
  if (elements.productsBody.querySelectorAll(".product-row").length === 1) {
    alert("El pedido debe contener al menos un producto.");
    return;
  }
  button.closest(".product-row").remove();
  calculateTotals();
});

elements.dispatchPendingTable.addEventListener("click", event => {
  const button = event.target.closest("[data-dispatch-order]");
  if (button) openDispatchForm(button.dataset.dispatchOrder);
});
elements.cancelDispatchButton.addEventListener("click", closeDispatchForm);
elements.dispatchForm.addEventListener("submit", event => {
  event.preventDefault();
  const orders = loadOrders();
  const order = orders.find(item => item.id === selectedDispatchOrderId);
  if (!order || (order.status || "Pendiente") !== "Pendiente") {
    alert("No se encontró un pedido pendiente para registrar.");
    closeDispatchForm();
    render();
    renderDispatches();
    return;
  }
  const dispatchDate = elements.dispatchDate.value;
  const responsible = elements.dispatchResponsible.value.trim();
  if (!dispatchDate || !responsible) {
    alert("Completa la fecha y el responsable del despacho.");
    return;
  }
  if (dispatchDate < (order.orderDate || "")) {
    alert("La fecha de despacho no puede ser anterior a la fecha del pedido.");
    elements.dispatchDate.focus();
    return;
  }
  const dispatches = loadDispatches();
  if (dispatches.some(item => item.orderId === order.id)) {
    alert("Este pedido ya cuenta con un despacho registrado.");
    return;
  }
  const dispatch = {
    id: globalThis.crypto?.randomUUID?.() || "DES-" + Date.now(),
    orderId: order.id,
    reference: order.reference,
    customer: order.customer,
    destination: order.destination,
    total: order.total,
    dispatchDate,
    responsible,
    notes: elements.dispatchNotes.value.trim(),
    createdAt: new Date().toISOString()
  };
  const updatedOrders = orders.map(item => item.id === order.id ? { ...item, status: "Despachado" } : item);
  if (!saveCollection(DISPATCHES_KEY, [dispatch, ...dispatches], "No fue posible guardar el despacho en el navegador.")) return;
  if (!saveCollection(STORAGE_KEY, updatedOrders, "El despacho se guardó, pero no se pudo actualizar el estado del pedido. Verifica el almacenamiento del navegador.")) return;
  closeDispatchForm();
  render();
  renderDispatches();
  alert("El despacho se registró correctamente y el pedido cambió a estado Despachado.");
});
elements.search.addEventListener("input", render);
elements.statusFilter.addEventListener("change", render);
elements.table.addEventListener("click", event => {
  const button = event.target.closest(".details-button");
  if (!button) return;
  const details = document.querySelector("#details-" + CSS.escape(button.dataset.orderId));
  if (!details) return;
  details.classList.toggle("hidden");
  button.textContent = details.classList.contains("hidden") ? "Ver detalle" : "Ocultar";
});
elements.form.addEventListener("submit", event => {
  event.preventDefault();
  const customer = loadCustomers().find(item => item.id === elements.customerSelect.value);
  const reference = elements.reference.value.trim();
  const destination = elements.destination.value.trim();
  const orderDate = elements.orderDate.value;
  const products = readProductRows();
  if (!customer) {
    alert("Selecciona un cliente del directorio antes de registrar el pedido.");
    elements.customerSelect.focus();
    return;
  }
  if (!reference || !destination || !orderDate) {
    alert("Completa todos los campos obligatorios del pedido.");
    return;
  }
  if (!products.length || products.some(product => !product.productId || !product.name || !Number.isInteger(product.quantity) ||
      product.quantity < 1 || !Number.isFinite(product.unitPrice) || product.unitPrice <= 0)) {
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
  orders.unshift({
    id: globalThis.crypto?.randomUUID?.() || "PED-" + Date.now(),
    customerId: customer.id, customer: customer.businessName, customerRuc: customer.ruc,
    destination, reference, orderDate, notes: elements.notes.value.trim(), products,
    subtotal: totals.subtotal, igv: totals.igv, total: totals.total,
    status: "Pendiente", createdAt: new Date().toISOString()
  });
  if (!saveCollection(STORAGE_KEY, orders, "No fue posible guardar el pedido. Verifica el espacio disponible del navegador.")) return;
  elements.form.reset();
  elements.productsBody.innerHTML = "";
  elements.orderDate.value = localDateValue();
  showForm(false);
  render();
  alert("El pedido se registró correctamente.");
});
renderCustomers();
renderCatalog();
render();
renderDispatches();
