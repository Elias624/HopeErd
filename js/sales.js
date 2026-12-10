const sessionUser = sessionStorage.getItem("hopeUser");
const user = JSON.parse(sessionUser || localStorage.getItem("hopeUser") || "null");
if (!user) location.href = "index.html#signin";
const isAdmin = user && (user.role === "Admin" || user.role === "Superadmin");

document.getElementById("role").textContent = user ? user.role : "";
document.getElementById("uname").textContent = user ? user.name : "";
document.getElementById("out").onclick = () => {
  sessionStorage.removeItem("hopeUser");
  localStorage.removeItem("hopeUser");
  location.href = "index.html#signin";
};
if (!isAdmin) document.querySelectorAll(".admin-only").forEach(element => element.hidden = true);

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
const SALES_SEED = [
  { no: "TR000001", date: "2026-10-01", customerNo: "C-001", employeeNo: "E-002" },
  { no: "TR000002", date: "2026-10-02", customerNo: "C-003", employeeNo: "E-001" },
  { no: "TR000003", date: "2026-10-03", customerNo: "C-002", employeeNo: "E-003" },
];

function storedArray(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

const customers = storedArray("hopeCustomers", CUSTOMER_SEED).filter(customer => customer.status !== "Inactive" && !customer.isDeleted);
const employees = storedArray("hopeEmployees", EMPLOYEE_SEED).filter(employee => !employee.separationDate && !employee.isDeleted);
let sales = storedArray("hopeSales", SALES_SEED);
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
const customerName = no => customers.find(customer => customer.no === no)?.name || "Unknown customer";
const employeeName = no => {
  const employee = employees.find(item => item.no === no);
  return employee ? `${employee.firstName} ${employee.lastName}` : "Unknown salesperson";
};
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
const toast = message => {
  $("toast").textContent = message;
  $("toast").classList.add("show");
};

function nextTransactionNo() {
  const maxNo = Math.max(0, ...sales.map(sale => Number(String(sale.no).match(/^TR(\d{6})$/)?.[1]) || 0));
  return `TR${String(maxNo + 1).padStart(6, "0")}`;
}

function route() {
  const page = location.hash.replace("#", "") || "list";
  $("listView").hidden = page === "add";
  $("formView").hidden = page !== "add";
  if (page === "add" && !isAdmin) {
    location.hash = "#list";
    toast("Only Admin or Superadmin can create sales.");
    return;
  }
  if (page === "add") showForm();
  else showList();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

function showList() {
  $("crumb").textContent = "Sales";
  $("pageTitle").textContent = "Sales";
  const query = $("q").value.trim().toLowerCase();
  const list = sales.filter(sale =>
    [sale.no, sale.date, customerName(sale.customerNo), employeeName(sale.employeeNo)]
      .some(value => String(value).toLowerCase().includes(query)));

  $("rows").innerHTML = list.map(sale => `<tr>
    <td><b>${esc(sale.no)}</b></td>
    <td>${esc(sale.date)}</td>
    <td>${esc(customerName(sale.customerNo))}</td>
    <td>${esc(employeeName(sale.employeeNo))}</td>
  </tr>`).join("");
  $("totalCount").textContent = String(sales.length);
  $("countText").textContent = `Showing ${list.length} sale${list.length === 1 ? "" : "s"}`;
  $("clear").hidden = !query;
  $("empty").hidden = list.length > 0;
}

function showForm() {
  $("crumb").textContent = "Sales › New Sale";
  $("pageTitle").textContent = "New Sale";
  $("fNo").value = nextTransactionNo();
  $("fDate").value = today;
  $("fCustomer").innerHTML = `<option value="">Select a customer</option>${customers.map(customer =>
    `<option value="${esc(customer.no)}">${esc(customer.name)} (${esc(customer.no)})</option>`).join("")}`;
  $("fEmployee").innerHTML = `<option value="">Select a salesperson</option>${employees.map(employee =>
    `<option value="${esc(employee.no)}">${esc(employee.firstName)} ${esc(employee.lastName)} (${esc(employee.no)})</option>`).join("")}`;
  $("dateErr").textContent = $("customerErr").textContent = $("employeeErr").textContent = "";
}

$("q").addEventListener("input", showList);
$("clear").addEventListener("click", () => {
  $("q").value = "";
  showList();
});

$("saleForm").addEventListener("submit", event => {
  event.preventDefault();
  const date = $("fDate").value;
  const customerNo = $("fCustomer").value;
  const employeeNo = $("fEmployee").value;
  $("dateErr").textContent = date ? "" : "Sale date is required.";
  $("customerErr").textContent = customerNo ? "" : "Select a customer.";
  $("employeeErr").textContent = employeeNo ? "" : "Select a salesperson.";
  if (!date || !customerNo || !employeeNo) return;

  sales.push({ no: $("fNo").value, date, customerNo, employeeNo });
  try {
    localStorage.setItem("hopeSales", JSON.stringify(sales));
  } catch {
    sales.pop();
    toast("Unable to save the sale in this browser. Check available storage and try again.");
    return;
  }
  location.hash = "#list";
  toast("Sale saved.");
  showList();
});

route();
