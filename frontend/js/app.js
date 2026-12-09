const STORAGE_KEY = "gloria_pedidos_mayoristas";

const elements = {
  date: document.querySelector("#current-date"),
  ordersCount: document.querySelector("#orders-count"),
  pendingCount: document.querySelector("#pending-count"),
  dispatchCount: document.querySelector("#dispatch-count"),
  table: document.querySelector("#orders-table"),
  form: document.querySelector("#order-form"),
  newButton: document.querySelector("#new-order-button"),
  closeButton: document.querySelector("#close-form-button"),
  cancelButton: document.querySelector("#cancel-button"),
  customer: document.querySelector("#customer-name"),
  reference: document.querySelector("#order-reference"),
  notes: document.querySelector("#order-notes")
};

function loadOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function formatDate(value) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit", month: "2-digit", year: "numeric"
  }).format(new Date(value));
}

function render() {
  const orders = loadOrders();
  elements.ordersCount.textContent = orders.length;
  elements.pendingCount.textContent = orders.filter(order => order.status === "Pendiente").length;
  elements.dispatchCount.textContent = orders.filter(order => order.status === "En despacho").length;

  if (!orders.length) {
    elements.table.innerHTML = '<tr class="empty-row"><td colspan="4">Todavía no hay pedidos registrados.</td></tr>';
    return;
  }

  elements.table.innerHTML = orders.map(order => `
    <tr>
      <td><strong>${escapeHtml(order.reference)}</strong></td>
      <td>${escapeHtml(order.customer)}</td>
      <td>${formatDate(order.createdAt)}</td>
      <td><span class="status">${escapeHtml(order.status)}</span></td>
    </tr>
  `).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function showForm(visible) {
  elements.form.classList.toggle("hidden", !visible);
  if (visible) elements.customer.focus();
}

elements.date.textContent = new Intl.DateTimeFormat("es-PE", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
}).format(new Date());

elements.newButton.addEventListener("click", () => showForm(true));
elements.closeButton.addEventListener("click", () => showForm(false));
elements.cancelButton.addEventListener("click", () => showForm(false));

elements.form.addEventListener("submit", event => {
  event.preventDefault();
  const orders = loadOrders();
  const reference = elements.reference.value.trim();

  if (orders.some(order => order.reference.toLowerCase() === reference.toLowerCase())) {
    alert("Ya existe un pedido con ese número.");
    elements.reference.focus();
    return;
  }

  orders.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    reference,
    customer: elements.customer.value.trim(),
    notes: elements.notes.value.trim(),
    status: "Pendiente",
    createdAt: new Date().toISOString()
  });

  saveOrders(orders);
  elements.form.reset();
  showForm(false);
  render();
});

render();
