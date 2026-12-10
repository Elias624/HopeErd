const sessionUser = sessionStorage.getItem("hopeUser");
const user = JSON.parse(sessionUser || localStorage.getItem("hopeUser") || "null");
if (!user) location.href = "index.html#signin";
const role = String(user && user.role || "").trim().toLowerCase();
const isSuperadmin = role === "superadmin";
const rightFields = ["rights", "permissions", "permission", "permissionCodes", "permission_codes", "rightCodes", "right_codes", "userPermissions", "user_permissions"];
function hasRight(rightCode) {
  return rightFields.some(field => {
    const source = user && user[field];
    if (typeof source === "string") return source === rightCode;
    if (Array.isArray(source)) {
      return source.some(right => typeof right === "string"
        ? right === rightCode
        : right && !right.isDeleted && !right.is_deleted && [right.code, right.rightCode, right.right_code].includes(rightCode));
    }
    return Boolean(source && typeof source === "object" && (source[rightCode] === true || source[rightCode] === 1));
  });
}
const allows = rightCode => isSuperadmin || hasRight(rightCode);
const canSaleAdd = allows("SALE_ADD");
const canSaleEdit = allows("SALE_EDIT");
const canSaleDelete = allows("SALE_DELETE");
const canSaleDetailView = allows("SALEDET_VIEW");
const canSaleDetailAdd = allows("SALEDET_ADD");
const canSaleDetailEdit = allows("SALEDET_EDIT");
const canSaleDetailDelete = allows("SALEDET_DELETE");

document.getElementById("role").textContent = user ? user.role : "";
document.getElementById("uname").textContent = user ? user.name : "";
document.getElementById("out").onclick = () =>
  HopeSupabase.signOutAndRedirect("index.html#signin", document.getElementById("out"));
const CUSTOMER_SEED = [
  { no: "C-001", name: "Acme Corporation", status: "Active" },
  { no: "C-002", name: "Globex Industries", status: "Active" },
  { no: "C-003", name: "Initech LLC", status: "Active" },
  { no: "C-004", name: "Umbrella Trading", status: "Inactive" },
  { no: "C-005", name: "Stark Enterprises", status: "Active" },
];
const EMPLOYEE_SEED = [
  { no: "E-001", firstName: "John", lastName: "Smith", separationDate: "" },
  { no: "E-002", firstName: "Jane", lastName: "Smith", separationDate: "" },
  { no: "E-003", firstName: "Don", lastName: "King", separationDate: "" },
  { no: "E-004", firstName: "Floyd", lastName: "Jenskin", separationDate: "" },
  { no: "E-005", firstName: "Maggie", lastName: "Zulueta", separationDate: "2011-03-30" },
];
const PRODUCT_SEED = [
  { code: "P-001", name: "Industrial Widget A", sku: "IW-A100", unit: "pcs", status: "Active",
    prices: [{ date: "2025-03-01", price: 12.5 }, { date: "2026-01-01", price: 13.75 }] },
  { code: "P-002", name: "Steel Bracket Heavy", sku: "SB-H200", unit: "pcs", status: "Active",
    prices: [{ date: "2025-05-01", price: 48.5 }] },
  { code: "P-003", name: "Lubricant Oil 5L", sku: "LO-5L300", unit: "can", status: "Active",
    prices: [{ date: "2024-09-01", price: 24 }, { date: "2025-06-01", price: 26.5 },
      { date: "2026-02-01", price: 28 }, { date: "2026-12-01", price: 30 }] },
  { code: "P-005", name: "Copper Wire 2.5mm", sku: "CW-25500", unit: "meter", status: "Active",
    prices: [{ date: "2025-08-01", price: 2.35 }] },
];
const SALES_SEED = [
  { no: "TR000001", date: "2026-10-01", customerNo: "C-001", employeeNo: "E-002", items: [{ productCode: "P-001", quantity: 2 }] },
  { no: "TR000002", date: "2026-10-02", customerNo: "C-003", employeeNo: "E-001", items: [{ productCode: "P-003", quantity: 1 }] },
  { no: "TR000003", date: "2026-10-03", customerNo: "C-002", employeeNo: "E-003", items: [{ productCode: "P-002", quantity: 3 }] },
];

function storedArray(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

function isDeleted(record) {
  return Boolean(record && (record.isDeleted || record.is_deleted));
}

function makeStamp(action) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(new Date());
  const part = type => parts.find(item => item.type === type).value;
  const actor = user.email || user.name || "user";
  return `${action} ${actor} ${part("year")}-${part("month")}-${part("day")} ${part("hour")}:${part("minute")} ${part("dayPeriod")}`;
}

const recordStamp = record => record.stamp || "—";
const allCustomers = storedArray("hopeCustomers", CUSTOMER_SEED).filter(customer => !isDeleted(customer));
const customers = allCustomers.filter(customer => customer.status !== "Inactive");
const employees = storedArray("hopeEmployees", EMPLOYEE_SEED).filter(employee => !employee.separationDate && !employee.isDeleted);
const allProducts = storedArray("hopeProducts", PRODUCT_SEED).filter(product => !isDeleted(product));
const products = allProducts.filter(product => product.status === "Active");
let sales = storedArray("hopeSales", SALES_SEED);
let payments = storedArray("hopePayments", []);
let auditSalesSnapshot = HopeAudit.clone(sales);
let auditPaymentsSnapshot = HopeAudit.clone(payments);
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
const customerName = no => allCustomers.find(customer => customer.no === no)?.name || "Unknown customer";
const employeeName = no => {
  const employee = employees.find(item => item.no === no);
  return employee ? `${employee.firstName} ${employee.lastName}` : "Unknown salesperson";
};
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
let editingSale = null;
let paymentSale = null;
let formItems = [];
let salesListMode = "transactions";
let expandedCustomer = null;
const toast = message => {
  $("toast").textContent = message;
  $("toast").classList.add("show");
};
const productFor = code => allProducts.find(product => product.code === code || product.prodCode === code);
const productPriceAsOf = (code, date) => {
  const product = productFor(code);
  if (!product || !date || !Array.isArray(product.prices)) return null;
  const price = product.prices
    .map(item => ({ date: item.date || item.effdate, value: item.price ?? item.unitprice, isDeleted: item.isDeleted || item.is_deleted }))
    .filter(item => item.date && item.date <= date && !item.isDeleted && item.value !== null && item.value !== undefined && Number.isFinite(Number(item.value)))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  return price ? Number(price.value) : null;
};
const money = amount => `$${Number(amount).toFixed(2)}`;
const cents = amount => Math.round(Number(amount) * 100);

function itemValues(item) {
  return {
    productCode: item.productCode || item.prodCode || "",
    quantity: item.quantity ?? 1,
    isDeleted: isDeleted(item),
    stamp: item.stamp || "",
    source: item,
    isNew: false,
    originalProductCode: item.productCode || item.prodCode || "",
    originalQuantity: item.quantity ?? 1,
    originalIsDeleted: isDeleted(item),
  };
}

function nextTransactionNo() {
  const maxNo = Math.max(0, ...sales.map(sale => Number(String(sale.no).match(/^TR(\d{6})$/)?.[1]) || 0));
  return `TR${String(maxNo + 1).padStart(6, "0")}`;
}

function nextReceiptNo() {
  const maxNo = Math.max(0, ...payments.map(payment => Number(String(payment.orNo).match(/^OR(\d{6})$/)?.[1]) || 0));
  return `OR${String(maxNo + 1).padStart(6, "0")}`;
}

function saleTotalCents(sale) {
  return itemsTotalCents(sale.items, sale.date);
}

function itemsTotalCents(items, date) {
  if (!Array.isArray(items) || !items.length) return null;
  let total = 0;
  const activeItems = items.filter(item => !isDeleted(item));
  if (!activeItems.length) return 0;
  for (const item of activeItems) {
    const price = productPriceAsOf(item.productCode || item.prodCode, date);
    const quantity = Number(item.quantity);
    if (price === null || !Number.isFinite(quantity) || quantity <= 0) return null;
    total += cents(price * quantity);
  }
  return total;
}

function paidCents(saleNo) {
  return payments
    .filter(payment => (payment.transNo || payment.transno) === saleNo && !isDeleted(payment))
    .reduce((total, payment) => {
      const amount = Number(payment.amount);
      return Number.isFinite(amount) && amount > 0 ? total + cents(amount) : total;
    }, 0);
}

function route() {
  const [page, id] = (location.hash.replace("#", "") || "list").split("/");
  $("listView").hidden = page === "add" || page === "edit" || page === "payment";
  $("formView").hidden = page !== "add" && page !== "edit";
  $("paymentView").hidden = page !== "payment";
  if (page === "add" && (!canSaleAdd || !canSaleDetailAdd)) {
    location.hash = "#list";
    toast("Sale Add and Sale Detail Add rights are required to create a sale.");
    return;
  }
  if (page === "edit" && !canSaleEdit && !canSaleDetailView) {
    location.hash = "#list";
    toast("Sale Edit or Sale Detail View right is required.");
    return;
  }
  if (page === "payment" && !canSaleEdit) {
    location.hash = "#list";
    toast("Sale Edit right is required to record payments.");
    return;
  }
  if (page === "add") showForm(null);
  else if (page === "edit") {
    const sale = sales.find(item => item.no === decodeURIComponent(id || ""));
    if (sale) showForm(sale);
    else {
      location.hash = "#list";
      toast("Sale not found.");
    }
  }
  else if (page === "payment") {
    const sale = sales.find(item => item.no === decodeURIComponent(id || ""));
    if (sale && !isDeleted(sale)) showPayments(sale);
    else {
      location.hash = "#list";
      toast(sale ? "Payments cannot be recorded on a deleted sale." : "Sale not found.");
    }
  }
  else showList();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

function showList() {
  showSalesList(salesListMode);
}

function showSalesList(mode) {
  salesListMode = mode;
  $("crumb").textContent = "Sales";
  $("pageTitle").textContent = "Sales";
  $("newSaleLink").hidden = !canSaleAdd || !canSaleDetailAdd;
  $("fSaleStatus").querySelector('option[value="Deleted"]').hidden = !canSaleDelete;
  $("fSaleStatus").querySelector('option[value="All"]').hidden = !canSaleDelete;
  if (!canSaleDelete && $("fSaleStatus").value !== "Active") $("fSaleStatus").value = "Active";
  $("transactionList").hidden = mode !== "transactions";
  $("customerBalancesView").hidden = mode !== "customer-balances";
  $("transactionsTab").classList.toggle("active", mode === "transactions");
  $("customerBalancesTab").classList.toggle("active", mode === "customer-balances");

  if (mode === "customer-balances") {
    renderCustomerBalances();
    return;
  }

  const query = $("q").value.trim().toLowerCase();
  const status = $("fSaleStatus").value;
  const list = sales.filter(sale => {
    const deleted = isDeleted(sale);
    return (canSaleDelete ? status === "All" || status === (deleted ? "Deleted" : "Active") : !deleted) &&
      [sale.no, sale.date, customerName(sale.customerNo), employeeName(sale.employeeNo)]
        .some(value => String(value).toLowerCase().includes(query));
  });

  $("rows").innerHTML = list.map(sale => {
    const deleted = isDeleted(sale);
    const statusTag = deleted ? "Deleted" : "Active";
    const total = saleTotalCents(sale);
    const paid = paidCents(sale.no);
    const balance = total === null ? null : Math.max(0, total - paid);
    const paymentAction = balance === null ? "Payments" : balance === 0 ? "View payments" : "Record payment";
    const canManageDetails = canSaleDetailView;
    const detailAction = canSaleDetailEdit || canSaleDetailAdd || canSaleDetailDelete ? "Edit items" : "View items";
    const editAction = deleted
      ? canManageDetails ? `<a class="btn btn-light sm" href="#edit/${encodeURIComponent(sale.no)}">View / restore items</a>` : ""
      : canSaleEdit
        ? `<a class="btn btn-light sm" href="#edit/${encodeURIComponent(sale.no)}">${canManageDetails ? "Edit sale / items" : "Edit sale"}</a>`
        : canManageDetails ? `<a class="btn btn-light sm" href="#edit/${encodeURIComponent(sale.no)}">${detailAction}</a>` : "";
    const deleteAction = canSaleDelete
      ? deleted
        ? `<button class="btn btn-light sm" type="button" data-restore-sale="${esc(sale.no)}">Restore</button>`
        : `<button class="btn btn-light sm" type="button" data-delete-sale="${esc(sale.no)}">Delete</button>`
      : "";
    const paymentLink = !deleted && canSaleEdit
      ? `<a class="btn btn-light sm" href="#payment/${encodeURIComponent(sale.no)}">${paymentAction}</a>` : "";
    return `<tr>
      <td><b>${esc(sale.no)}</b></td>
      <td>${esc(sale.date)}</td>
      <td>${esc(customerName(sale.customerNo))}</td>
      <td>${esc(employeeName(sale.employeeNo))}</td>
      <td><span class="tag ${statusTag}">${statusTag}</span></td>
      <td class="num">${total === null ? "—" : money(total / 100)}</td>
      <td class="num">${money(paid / 100)}</td>
      <td class="num">${balance === null ? "—" : money(balance / 100)}</td>
      <td><small class="stamp">${esc(recordStamp(sale))}</small></td>
      <td>${editAction} ${paymentLink} ${deleteAction}</td>
    </tr>`;
  }).join("");
  $("totalCount").textContent = String(sales.length);
  $("countText").textContent = `Showing ${list.length} of ${sales.length} sale${sales.length === 1 ? "" : "s"}`;
  $("clear").hidden = !(query || status !== "Active");
  $("empty").hidden = list.length > 0;
  $("saleConfirm").innerHTML = "";
}

function confirmSaleStatusChange(saleNo, shouldDelete) {
  const sale = sales.find(item => item.no === saleNo);
  if (!sale || !canSaleDelete) {
    toast("Sale Delete right is required.");
    return;
  }
  if (shouldDelete) {
    const activeDetails = Array.isArray(sale.items) ? sale.items.filter(item => !isDeleted(item)).length : 0;
    const activePayments = payments.filter(payment =>
      (payment.transNo || payment.transno) === sale.no && !isDeleted(payment)).length;
    if (activeDetails || activePayments) {
      const detailsMessage = activeDetails
        ? canSaleDetailView && canSaleDetailDelete
          ? `${activeDetails} active sale detail${activeDetails === 1 ? "" : "s"} remain. <a href="#edit/${encodeURIComponent(sale.no)}">Open details</a> and delete them first.`
          : `${activeDetails} active sale detail${activeDetails === 1 ? "" : "s"} remain; Sale Detail View and Delete rights are needed to remove them first.`
        : "";
      const paymentMessage = activePayments
        ? `${activePayments} active payment${activePayments === 1 ? "" : "s"} remain. A sale with payments cannot be deleted.`
        : "";
      $("saleConfirm").innerHTML = `<div class="confirm"><b>Sale cannot be deleted yet.</b><p>${detailsMessage} ${paymentMessage}</p>
        <button class="btn btn-light sm" type="button" data-cancel-sale-action>Close</button></div>`;
      return;
    }
    $("saleConfirm").innerHTML = `<div class="confirm"><b>Delete sale ${esc(sale.no)}?</b>
      <p>The transaction will be soft-deleted. It can be restored later.</p>
      <button class="btn btn-dark sm" type="button" data-confirm-delete-sale="${esc(sale.no)}">Confirm delete</button>
      <button class="btn btn-light sm" type="button" data-cancel-sale-action>Cancel</button></div>`;
    return;
  }
  $("saleConfirm").innerHTML = `<div class="confirm"><b>Restore sale ${esc(sale.no)}?</b>
    <p>Deleted detail lines remain deleted and can be restored separately.</p>
    <button class="btn btn-dark sm" type="button" data-confirm-restore-sale="${esc(sale.no)}">Confirm restore</button>
    <button class="btn btn-light sm" type="button" data-cancel-sale-action>Cancel</button></div>`;
}

function updateSaleStatus(saleNo, shouldDelete) {
  const sale = sales.find(item => item.no === saleNo);
  if (!sale || !canSaleDelete) {
    toast("Sale Delete right is required.");
    return;
  }
  if (isDeleted(sale) === shouldDelete) {
    toast(shouldDelete ? "Sale is already deleted." : "Sale is already active.");
    return;
  }
  if (shouldDelete && (
      (Array.isArray(sale.items) && sale.items.some(item => !isDeleted(item))) ||
      payments.some(payment => (payment.transNo || payment.transno) === sale.no && !isDeleted(payment)))) {
    toast("Delete active sale details and payments before deleting the sale.");
    return;
  }
  const updatedSale = { ...sale, isDeleted: shouldDelete, stamp: makeStamp(shouldDelete ? "DELETE" : "RESTORE") };
  if (Object.prototype.hasOwnProperty.call(sale, "is_deleted")) updatedSale.is_deleted = shouldDelete;
  const nextSales = sales.map(item => item.no === sale.no ? updatedSale : item);
  try {
    localStorage.setItem("hopeSales", JSON.stringify(nextSales));
  } catch {
    toast("Unable to update the sale in this browser. Check available storage and try again.");
    return;
  }
  HopeAudit.recordSalesChanges(auditSalesSnapshot, nextSales);
  auditSalesSnapshot = HopeAudit.clone(nextSales);
  sales = nextSales;
  $("saleConfirm").innerHTML = "";
  showList();
  toast(shouldDelete ? "Sale deleted." : "Sale restored.");
}

function customerFinancials(transactions) {
  let total = 0;
  let balance = 0;
  let allTotalsAvailable = true;
  let paid = 0;
  transactions.forEach(sale => {
    const saleTotal = saleTotalCents(sale);
    const salePaid = paidCents(sale.no);
    paid += salePaid;
    if (saleTotal === null) {
      allTotalsAvailable = false;
      return;
    }
    total += saleTotal;
    balance += Math.max(0, saleTotal - salePaid);
  });
  return {
    total: allTotalsAvailable ? total : null,
    paid,
    balance: allTotalsAvailable ? balance : null,
  };
}

function renderCustomerBalances() {
  const query = $("customerBalanceQ").value.trim().toLowerCase();
  const customersWithSales = allCustomers
    .filter(customer => sales.some(sale => sale.customerNo === customer.no && !isDeleted(sale)))
    .filter(customer => !query || [customer.no, customer.name].some(value => String(value).toLowerCase().includes(query)))
    .sort((a, b) => a.name.localeCompare(b.name));

  $("customerBalanceRows").innerHTML = customersWithSales.map(customer => {
    const transactions = sales
      .filter(sale => sale.customerNo === customer.no && !isDeleted(sale))
      .sort((a, b) => a.date.localeCompare(b.date) || a.no.localeCompare(b.no));
    const financials = customerFinancials(transactions);
    const expanded = expandedCustomer === customer.no;
    const transactionRows = transactions.map(sale => {
      const total = saleTotalCents(sale);
      const paid = paidCents(sale.no);
      const balance = total === null ? null : Math.max(0, total - paid);
      return `<tr>
        <td>${esc(sale.no)}</td><td>${esc(sale.date)}</td>
        <td class="num">${total === null ? "—" : money(total / 100)}</td>
        <td class="num">${money(paid / 100)}</td>
        <td class="num">${balance === null ? "—" : money(balance / 100)}</td>
        <td>${canSaleEdit ? `<a class="btn btn-light sm" href="#payment/${encodeURIComponent(sale.no)}">${balance === null ? "Payments" : balance === 0 ? "View payments" : "Record payment"}</a>` : "—"}</td>
      </tr>`;
    }).join("");
    return `<tr>
      <td><b>${esc(customer.name)}</b><small>${esc(customer.no)}</small></td>
      <td>${transactions.length}</td>
      <td class="num">${financials.total === null ? "—" : money(financials.total / 100)}</td>
      <td class="num">${money(financials.paid / 100)}</td>
      <td class="num">${financials.balance === null ? "—" : money(financials.balance / 100)}</td>
      <td><button class="link-btn" type="button" data-customer="${esc(customer.no)}" aria-expanded="${expanded}">${expanded ? "Hide transactions" : "View transactions"}</button></td>
    </tr>${expanded ? `<tr class="customer-transactions-row"><td colspan="6"><div class="customer-transactions">
      <b>Transaction balances</b>
      <div class="table-wrap"><table><thead><tr><th>Transaction</th><th>Date</th><th class="num">Total</th><th class="num">Paid</th><th class="num">Balance</th><th>Action</th></tr></thead><tbody>${transactionRows}</tbody></table></div>
    </div></td></tr>` : ""}`;
  }).join("");

  $("customerBalanceCount").textContent = String(customersWithSales.length);
  $("customerBalanceCountText").textContent = `Showing ${customersWithSales.length} customer${customersWithSales.length === 1 ? "" : "s"}`;
  $("clearCustomerBalance").hidden = !query;
  $("customerBalanceEmpty").hidden = customersWithSales.length > 0;
}

function showPayments(sale) {
  paymentSale = sale;
  const total = saleTotalCents(sale);
  const paid = paidCents(sale.no);
  const balance = total === null ? null : Math.max(0, total - paid);
  $("crumb").textContent = `Sales › ${sale.no} › Payments`;
  $("pageTitle").textContent = "Payments";
  $("paymentTitle").textContent = `Payments · ${sale.no}`;
  $("paymentSub").textContent = `${customerName(sale.customerNo)} · Sale date ${sale.date}`;
  $("paymentTotal").textContent = total === null ? "—" : money(total / 100);
  $("paymentPaid").textContent = money(paid / 100);
  $("paymentBalance").textContent = balance === null ? "—" : money(balance / 100);

  const salePayments = payments
    .filter(payment => (payment.transNo || payment.transno) === sale.no && !isDeleted(payment))
    .sort((a, b) => String(b.payDate).localeCompare(String(a.payDate)) || String(b.orNo).localeCompare(String(a.orNo)));
  $("paymentRows").innerHTML = salePayments.map(payment => `<tr>
    <td><b>${esc(payment.orNo)}</b></td><td>${esc(payment.payDate)}</td><td class="num">${money(payment.amount)}</td>
  </tr>`).join("");
  $("paymentEmpty").hidden = salePayments.length > 0;
  $("fReceipt").value = nextReceiptNo();
  $("fPaymentDate").value = today;
  $("fAmount").value = "";
  $("fAmount").max = balance === null ? "" : (balance / 100).toFixed(2);
  $("amountHint").textContent = balance === null
    ? "Add sale items with valid prices before recording a payment."
    : `Outstanding balance: ${money(balance / 100)}`;
  $("paymentDateErr").textContent = "";
  $("amountErr").textContent = "";
  $("savePayment").disabled = balance === null || balance <= 0;
}

function showForm(sale) {
  editingSale = sale;
  formItems = sale && Array.isArray(sale.items) ? sale.items.map(itemValues) : [];
  if (!sale) formItems.push({ productCode: "", quantity: 1, isDeleted: false, stamp: "", isNew: true });
  const isEditing = Boolean(sale);
  const deleted = isDeleted(sale);
  const canEditHeader = !isEditing || (!deleted && canSaleEdit);
  const canEditDetails = !isEditing || (!deleted && canSaleDetailView);
  $("crumb").textContent = isEditing ? `Sales › ${sale.no} › ${deleted ? "Deleted sale" : "Edit"}` : "Sales › New Sale";
  $("pageTitle").textContent = isEditing ? "Edit Sale Details" : "New Sale";
  $("formTitle").textContent = isEditing ? `${deleted ? "Deleted Sale" : "Sale"} · ${sale.no}` : "New Sale";
  $("formSub").textContent = isEditing
    ? deleted
      ? "This sale is deleted. Restore it from the sales list before making changes."
      : "Update sale information and manage detail lines according to your assigned rights."
    : "Enter the transaction header and line items.";
  $("fNo").value = isEditing ? sale.no : nextTransactionNo();
  $("fDate").value = isEditing ? sale.date : today;
  $("fCustomer").innerHTML = `<option value="">Select a customer</option>${customers.map(customer =>
    `<option value="${esc(customer.no)}">${esc(customer.name)} (${esc(customer.no)})</option>`).join("")}`;
  $("fEmployee").innerHTML = `<option value="">Select a salesperson</option>${employees.map(employee =>
    `<option value="${esc(employee.no)}">${esc(employee.firstName)} ${esc(employee.lastName)} (${esc(employee.no)})</option>`).join("")}`;
  $("fCustomer").value = isEditing ? sale.customerNo : "";
  $("fEmployee").value = isEditing ? sale.employeeNo : "";
  ["fDate", "fCustomer", "fEmployee"].forEach(id => { $(id).disabled = !canEditHeader; });
  $("saleDetailsSection").hidden = !canEditDetails;
  $("addLine").hidden = isEditing ? deleted || !canSaleDetailAdd : false;
  $("saveSale").hidden = isEditing
    ? deleted ? !canSaleDetailDelete : !(canSaleEdit || canSaleDetailAdd || canSaleDetailEdit || canSaleDetailDelete)
    : false;
  $("saveSale").textContent = isEditing ? deleted ? "Save detail restores" : "Save changes" : "Save sale";
  $("dateErr").textContent = $("customerErr").textContent = $("employeeErr").textContent = "";
  $("lineSummary").textContent = "";
  renderLineItems();
}

function renderLineItems() {
  $("lineRows").innerHTML = formItems.map((item, index) => {
    const selectedProduct = productFor(item.productCode);
    const deleted = isDeleted(item);
    const parentDeleted = isDeleted(editingSale);
    const canEditLine = !deleted && !parentDeleted && (item.isNew ? canSaleDetailAdd : canSaleDetailEdit);
    const unavailableOption = item.productCode && !selectedProduct
      ? `<option value="${esc(item.productCode)}" selected>${esc(item.productCode)} (unavailable)</option>` : "";
    return `<tr data-line="${index}">
      <td>
        <select data-product aria-label="Product for line ${index + 1}" ${canEditLine ? "" : "disabled"}>
          <option value="">Select a product</option>${unavailableOption}${products.map(product =>
            `<option value="${esc(product.code)}" ${product.code === item.productCode ? "selected" : ""}>${esc(product.name)} (${esc(product.code)})</option>`).join("")}
        </select>
        <small class="line-error" data-product-error></small>
      </td>
      <td>
        <input data-quantity type="number" min="0.01" max="99999999.99" step="0.01" value="${esc(item.quantity)}" aria-label="Quantity for line ${index + 1}" ${canEditLine ? "" : "disabled"}>
        <small class="line-error" data-quantity-error></small>
      </td>
      <td><span data-unit>${esc(selectedProduct?.unit || "—")}</span></td>
      <td><span data-unit-price>—</span><small class="line-hint" data-price-error></small></td>
      <td class="sale-line-total"><span data-line-total>—</span></td>
      <td><span class="tag ${deleted ? "Deleted" : "Active"}">${deleted ? "Deleted" : "Active"}</span></td>
      <td><small class="stamp">${esc(item.stamp || "—")}</small></td>
      <td>${item.isNew
        ? `<button class="btn btn-light sm" type="button" data-remove-line aria-label="Remove item ${index + 1}">Remove</button>`
        : canSaleDetailDelete && (!parentDeleted || deleted)
          ? `<button class="btn btn-light sm" type="button" data-toggle-line>${deleted ? "Restore" : "Delete"}</button>`
          : ""}</td>
    </tr>`;
  }).join("");
  formItems.forEach((item, index) => updateLineRow(index));
}

function updateLineRow(index) {
  const row = $("lineRows").querySelector(`[data-line="${index}"]`);
  const item = formItems[index];
  if (!row || !item) return;
  const product = productFor(item.productCode);
  const price = productPriceAsOf(item.productCode, $("fDate").value);
  const quantity = Number(item.quantity);
  row.querySelector("[data-unit]").textContent = product?.unit || "—";
  row.querySelector("[data-unit-price]").textContent = price === null ? "—" : money(price);
  row.querySelector("[data-line-total]").textContent = price === null || !Number.isFinite(quantity) ? "—" : money(price * quantity);
  row.querySelector("[data-price-error]").textContent = item.productCode && price === null
    ? `No price effective on ${$("fDate").value || "the sale date"}.` : "";
}

$("q").addEventListener("input", showList);
$("fSaleStatus").addEventListener("change", showList);
$("clear").addEventListener("click", () => {
  $("q").value = "";
  $("fSaleStatus").value = "Active";
  showList();
});
$("rows").addEventListener("click", event => {
  const deleteButton = event.target.closest("[data-delete-sale]");
  const restoreButton = event.target.closest("[data-restore-sale]");
  if (deleteButton) confirmSaleStatusChange(deleteButton.dataset.deleteSale, true);
  else if (restoreButton) confirmSaleStatusChange(restoreButton.dataset.restoreSale, false);
});
$("saleConfirm").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.hasAttribute("data-cancel-sale-action")) $("saleConfirm").innerHTML = "";
  else if (button.hasAttribute("data-confirm-delete-sale")) updateSaleStatus(button.dataset.confirmDeleteSale, true);
  else if (button.hasAttribute("data-confirm-restore-sale")) updateSaleStatus(button.dataset.confirmRestoreSale, false);
});
$("transactionsTab").addEventListener("click", () => showSalesList("transactions"));
$("customerBalancesTab").addEventListener("click", () => showSalesList("customer-balances"));
$("customerBalanceQ").addEventListener("input", () => {
  expandedCustomer = null;
  showSalesList("customer-balances");
});
$("clearCustomerBalance").addEventListener("click", () => {
  $("customerBalanceQ").value = "";
  expandedCustomer = null;
  showSalesList("customer-balances");
});
$("customerBalanceRows").addEventListener("click", event => {
  const button = event.target.closest("[data-customer]");
  if (!button) return;
  const customerNo = button.dataset.customer;
  expandedCustomer = expandedCustomer === customerNo ? null : customerNo;
  showSalesList("customer-balances");
});
$("addLine").addEventListener("click", () => {
  if (!canSaleDetailAdd || isDeleted(editingSale)) {
    toast("Sale Detail Add right is required.");
    return;
  }
  formItems.push({ productCode: "", quantity: 1, isDeleted: false, stamp: "", isNew: true });
  renderLineItems();
});
$("fDate").addEventListener("change", () => formItems.forEach((item, index) => updateLineRow(index)));
$("lineRows").addEventListener("change", event => {
  const row = event.target.closest("[data-line]");
  if (!row) return;
  const index = Number(row.dataset.line);
  if (event.target.matches("[data-product]")) {
    formItems[index].productCode = event.target.value;
    renderLineItems();
  }
});
$("lineRows").addEventListener("input", event => {
  if (!event.target.matches("[data-quantity]")) return;
  const row = event.target.closest("[data-line]");
  if (!row) return;
  const index = Number(row.dataset.line);
  formItems[index].quantity = event.target.value;
  updateLineRow(index);
});
$("lineRows").addEventListener("click", event => {
  const toggleButton = event.target.closest("[data-toggle-line]");
  if (toggleButton) {
    if (!canSaleDetailDelete) {
      toast("Sale Detail Delete right is required.");
      return;
    }
    const row = toggleButton.closest("[data-line]");
    const item = formItems[Number(row.dataset.line)];
    if (!item || (isDeleted(editingSale) && !isDeleted(item))) return;
    item.isDeleted = !isDeleted(item);
    item.stamp = makeStamp(item.isDeleted ? "DELETE" : "RESTORE");
    renderLineItems();
    return;
  }
  const button = event.target.closest("[data-remove-line]");
  if (!button) return;
  if (!canSaleDetailAdd) {
    toast("Sale Detail Add right is required.");
    return;
  }
  const row = button.closest("[data-line]");
  const item = formItems[Number(row.dataset.line)];
  if (!item || !item.isNew) return;
  formItems.splice(Number(row.dataset.line), 1);
  renderLineItems();
});

$("saleForm").addEventListener("submit", event => {
  event.preventDefault();
  const date = $("fDate").value;
  const customerNo = $("fCustomer").value;
  const employeeNo = $("fEmployee").value;
  const isEditing = Boolean(editingSale);
  const parentDeleted = isDeleted(editingSale);
  const headerChanged = isEditing && (
    date !== editingSale.date ||
    customerNo !== editingSale.customerNo ||
    employeeNo !== editingSale.employeeNo
  );
  const itemChanges = formItems.map(item => ({
    item,
    statusChanged: !item.isNew && isDeleted(item) !== item.originalIsDeleted,
    valuesChanged: !item.isNew && (
      item.productCode !== item.originalProductCode ||
      Number(item.quantity) !== Number(item.originalQuantity)
    ),
  }));
  if ((!isEditing && (!canSaleAdd || !canSaleDetailAdd)) ||
      (headerChanged && !canSaleEdit) ||
      itemChanges.some(({ item, statusChanged, valuesChanged }) =>
        (item.isNew && !canSaleDetailAdd) ||
        (statusChanged && !canSaleDetailDelete) ||
        (valuesChanged && !canSaleDetailEdit))) {
    toast("You do not have the rights required for these sale changes.");
    return;
  }
  if (parentDeleted && (
    headerChanged ||
    itemChanges.some(({ item, statusChanged, valuesChanged }) =>
      item.isNew || valuesChanged || (statusChanged && isDeleted(item)))
  )) {
    toast("Only restoring deleted sale details is allowed while the sale is deleted.");
    return;
  }

  $("dateErr").textContent = !date ? "Sale date is required." : "";
  $("customerErr").textContent = !customerNo ? "Select a customer." : "";
  $("employeeErr").textContent = !employeeNo ? "Select a salesperson." : "";
  const activeItems = formItems.filter(item => !isDeleted(item));
  $("lineSummary").textContent = activeItems.length || isEditing ? "" : "Add at least one sale item.";
  let validItems = activeItems.length > 0 || isEditing;
  const seenProducts = new Set();
  $("lineRows").querySelectorAll("[data-line]").forEach((row, index) => {
    const item = formItems[index];
    if (isDeleted(item)) return;
    const quantity = Number(item.quantity);
    const productErr = !item.productCode ? "Select a product." : "";
    const quantityErr = !Number.isFinite(quantity) || quantity <= 0 || quantity > 99999999.99
      ? "Enter a quantity greater than 0 (up to 99,999,999.99)." : "";
    const duplicateErr = item.productCode && seenProducts.has(item.productCode) ? "A product can only appear once per sale." : "";
    if (item.productCode) seenProducts.add(item.productCode);
    const priceErr = item.productCode && productPriceAsOf(item.productCode, date) === null
      ? "No unit price is available for this product on the sale date." : "";
    row.querySelector("[data-product-error]").textContent = productErr || duplicateErr;
    row.querySelector("[data-quantity-error]").textContent = quantityErr;
    row.querySelector("[data-price-error]").classList.toggle("line-error", Boolean(priceErr));
    if (priceErr) row.querySelector("[data-price-error]").textContent = priceErr;
    if (productErr || quantityErr || duplicateErr || priceErr) validItems = false;
  });
  if (!date || !customerNo || !employeeNo || !validItems) return;

  const updatedItems = formItems.map(item => {
    const source = item.source && typeof item.source === "object" ? item.source : {};
    const statusChanged = !item.isNew && isDeleted(item) !== item.originalIsDeleted;
    const valuesChanged = !item.isNew && (
      item.productCode !== item.originalProductCode ||
      Number(item.quantity) !== Number(item.originalQuantity)
    );
    const stamp = item.isNew
      ? makeStamp("ADD")
      : statusChanged
        ? item.stamp || makeStamp(isDeleted(item) ? "DELETE" : "RESTORE")
        : valuesChanged ? makeStamp("EDIT") : item.stamp;
    const savedItem = {
      ...source,
      productCode: item.productCode,
      quantity: Number(item.quantity),
      isDeleted: isDeleted(item),
      stamp,
    };
    if (Object.prototype.hasOwnProperty.call(source, "prodCode")) savedItem.prodCode = item.productCode;
    if (Object.prototype.hasOwnProperty.call(source, "is_deleted")) savedItem.is_deleted = isDeleted(item);
    delete savedItem.source;
    delete savedItem.isNew;
    delete savedItem.originalProductCode;
    delete savedItem.originalQuantity;
    delete savedItem.originalIsDeleted;
    return savedItem;
  });
  const updatedSale = {
    ...(editingSale || {}),
    no: $("fNo").value,
    date,
    customerNo,
    employeeNo,
    items: updatedItems,
    stamp: isEditing ? (headerChanged ? makeStamp("EDIT") : editingSale.stamp) : makeStamp("ADD"),
  };
  if (!isEditing) updatedSale.isDeleted = false;
  if (isEditing && Object.prototype.hasOwnProperty.call(editingSale, "is_deleted")) {
    updatedSale.is_deleted = isDeleted(editingSale);
  }
  const updatedTotal = itemsTotalCents(updatedSale.items, updatedSale.date);
  if (editingSale && updatedTotal !== null && paidCents(editingSale.no) > updatedTotal) {
    $("lineSummary").textContent = "Sale total cannot be less than payments already recorded.";
    return;
  }
  const nextSales = editingSale
    ? sales.map(sale => sale.no === editingSale.no ? updatedSale : sale)
    : [...sales, updatedSale];
  try {
    localStorage.setItem("hopeSales", JSON.stringify(nextSales));
  } catch {
    toast("Unable to save the sale in this browser. Check available storage and try again.");
    return;
  }
  HopeAudit.recordSalesChanges(auditSalesSnapshot, nextSales);
  auditSalesSnapshot = HopeAudit.clone(nextSales);
  sales = nextSales;
  location.hash = "#list";
  toast(editingSale ? "Sale details saved." : "Sale saved.");
  showList();
});

$("paymentForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!canSaleEdit) {
    toast("Sale Edit right is required to record payments.");
    return;
  }
  if (!paymentSale) return;
  const date = $("fPaymentDate").value;
  const amount = Number($("fAmount").value);
  const amountCents = cents(amount);
  const total = saleTotalCents(paymentSale);
  const balance = total === null ? null : Math.max(0, total - paidCents(paymentSale.no));
  $("paymentDateErr").textContent = date ? "" : "Payment date is required.";
  let amountError = "";
  if (!Number.isFinite(amount) || amountCents <= 0 || Math.abs(amount - amountCents / 100) > 0.000001) {
    amountError = "Enter a valid payment amount greater than 0 with up to 2 decimal places.";
  } else if (balance === null) {
    amountError = "The sale total is unavailable. Check the sale items and prices.";
  } else if (amountCents > balance) {
    amountError = `Payment cannot exceed the outstanding balance of ${money(balance / 100)}.`;
  }
  $("amountErr").textContent = amountError;
  if (!date || amountError) return;

  const nextPayments = [...payments, {
    orNo: $("fReceipt").value,
    payDate: date,
    amount: amountCents / 100,
    transNo: paymentSale.no,
  }];
  try {
    localStorage.setItem("hopePayments", JSON.stringify(nextPayments));
  } catch {
    toast("Unable to save the payment in this browser. Check available storage and try again.");
    return;
  }
  HopeAudit.recordCollectionChanges("payment", auditPaymentsSnapshot, nextPayments, payment => payment.orNo);
  auditPaymentsSnapshot = HopeAudit.clone(nextPayments);
  payments = nextPayments;
  toast("Payment recorded.");
  showPayments(paymentSale);
});

route();
