// ---------- Signed-in user (set by the sign-in screen) ----------
const user = JSON.parse(sessionStorage.getItem("hopeUser") || localStorage.getItem("hopeUser") || "null");
if (!user) location.href = "index.html#signin";
const isAdmin = user && (user.role === "Admin" || user.role === "Superadmin");
document.getElementById("role").textContent = user ? user.role : "";
document.getElementById("uname").textContent = user ? user.name : "";
document.getElementById("out").onclick = () =>
  HopeSupabase.signOutAndRedirect("index.html#signin", document.getElementById("out"));
if (!isAdmin) document.querySelectorAll(".admin-only").forEach(el => el.hidden = true);

const PRODUCT_COLUMNS = "prodcode,description,unit,is_deleted,stamp";
const PRICE_COLUMNS = "effdate,prodcode,unitprice,is_deleted,stamp";
const UNIT_VALUES = ["pc", "ea", "mtr", "pkg", "ltr"];
let products = [];
let dataReady = false;
let loadError = "";

function fromPriceRow(row) {
  return {
    date: String(row.effdate),
    price: Number(row.unitprice),
    is_deleted: Boolean(row.is_deleted),
    stamp: row.stamp || "",
  };
}

function fromProductRow(row, prices) {
  return {
    code: row.prodcode,
    name: row.description || "",
    unit: row.unit || "",
    is_deleted: Boolean(row.is_deleted),
    stamp: row.stamp || "",
    prices: prices || [],
  };
}

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = n => "$" + Number(n).toFixed(2);
const today = new Date().toISOString().slice(0, 10);
const toast = msg => { const t = $("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3500); };

async function loadProducts() {
  dataReady = false;
  loadError = "";
  $("countText").textContent = "Loading products…";
  $("loadError").hidden = true;
  try {
    const client = await HopeSupabase.getClient();
    const [productResult, priceResult] = await Promise.all([
      client.from("product").select(PRODUCT_COLUMNS).order("prodcode"),
      client.from("pricehist").select(PRICE_COLUMNS).order("effdate"),
    ]);
    if (productResult.error) throw new Error(productResult.error.message);
    if (priceResult.error) throw new Error(priceResult.error.message);

    const pricesByProduct = new Map();
    (priceResult.data || []).forEach(row => {
      const prices = pricesByProduct.get(row.prodcode) || [];
      prices.push(fromPriceRow(row));
      pricesByProduct.set(row.prodcode, prices);
    });
    products = (productResult.data || []).map(row =>
      fromProductRow(row, pricesByProduct.get(row.prodcode) || [])
    );
  } catch (error) {
    products = [];
    loadError = `Unable to load products from Supabase: ${error.message || "Unknown error."}`;
  } finally {
    dataReady = true;
    route();
  }
}

// ---------- Price history helpers ----------
const activePrices = p => p.prices.filter(price => !price.is_deleted);
const sorted = p => [...activePrices(p)].sort((a, b) => b.date.localeCompare(a.date));
const current = p => sorted(p).find(x => x.date <= today) || null;
const upcoming = p => activePrices(p).filter(x => x.date > today).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
const priceOf = p => (current(p) ? current(p).price : null);

// ---------- Router: #list, #view/<code>, #add, #edit/<code> ----------
function route() {
  const [page, id] = (location.hash.replace("#", "") || "list").split("/");
  ["listView", "detailView", "formView"].forEach(view => $(view).hidden = true);
  if (!dataReady) {
    showList();
    return;
  }
  const product = products.find(item => item.code === id);
  if ((page === "add" || page === "edit") && !isAdmin) {
    location.hash = "#list";
    return;
  }
  if (page === "view" && product) showDetail(product);
  else if (page === "add") showForm(null);
  else if (page === "edit" && product && !product.is_deleted) showForm(product);
  else showList();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

function showList() {
  $("listView").hidden = false;
  $("crumb").textContent = "Products";
  $("pageTitle").textContent = "Products";
  $("loadError").hidden = !loadError;
  $("loadErrorText").textContent = loadError;
  $("retryProducts").onclick = loadProducts;
  if (loadError || !dataReady) {
    $("rows").innerHTML = "";
    $("empty").hidden = true;
    $("countText").textContent = dataReady ? "Products could not be loaded." : "Loading products…";
    return;
  }

  const query = $("q").value.trim().toLowerCase();
  const unit = $("fUnitFilter").value;
  const deleted = $("fStatus").value;
  const sort = $("fSort").value;
  const list = products.filter(product =>
    (isAdmin ? deleted === "All" || (deleted === "Deleted" ? product.is_deleted : !product.is_deleted) : !product.is_deleted) &&
    (unit === "All" || product.unit === unit) &&
    (!query || [product.name, product.code].some(value => value.toLowerCase().includes(query)))
  );
  const value = product => priceOf(product) ?? -1;
  list.sort((a, b) => sort === "za" ? b.name.localeCompare(a.name)
    : sort === "lo" ? value(a) - value(b)
      : sort === "hi" ? value(b) - value(a)
        : a.name.localeCompare(b.name));

  $("rows").innerHTML = list.map(product => `<tr>
    <td><b>${esc(product.name)}</b></td>
    <td>${esc(product.code)}</td>
    <td>${priceOf(product) === null ? "—" : money(priceOf(product))}</td>
    <td>${esc(product.unit)}</td>
    <td>${product.is_deleted ? "Yes" : "No"}</td>
    <td>${esc(product.stamp || "—")}</td>
    <td>${product.is_deleted
      ? `<button class="btn btn-light sm" data-restore-product="${esc(product.code)}">Restore</button>`
      : `<a class="btn btn-light sm" href="#view/${encodeURIComponent(product.code)}">View</a> ${isAdmin ? `<a class="btn btn-light sm" href="#edit/${encodeURIComponent(product.code)}">Edit</a>` : ""}`}</td>
  </tr>`).join("");
  $("empty").hidden = list.length > 0;
  $("emptyTitle").textContent = query ? `No products match “${query}”` : "No products found";
  $("countText").textContent = `Showing ${list.length} of ${products.length} products`;
  $("clear").hidden = !(query || unit !== "All" || deleted !== "All");
}

["q", "fUnitFilter", "fStatus", "fSort"].forEach(id => $(id).addEventListener("input", showList));
$("clear").onclick = () => {
  $("q").value = "";
  $("fUnitFilter").value = "All";
  $("fStatus").value = "All";
  showList();
};

async function updateRow(table, filters, values, failureMessage) {
  const client = await HopeSupabase.getClient();
  let request = client.from(table).update(values);
  Object.entries(filters).forEach(([column, value]) => { request = request.eq(column, value); });
  const { error } = await request;
  if (error) throw new Error(`${failureMessage}: ${error.message}`);
}

$("rows").addEventListener("click", async event => {
  const button = event.target.closest("[data-restore-product]");
  if (!button) return;
  const product = products.find(item => item.code === button.dataset.restoreProduct);
  if (!product) return;
  button.disabled = true;
  try {
    await updateRow("product", { prodcode: product.code }, { is_deleted: false }, "Unable to restore product");
    await loadProducts();
    toast(`${product.name} was restored.`);
  } catch (error) {
    button.disabled = false;
    toast(error.message);
  }
});

// ---------- Details + price history ----------
function showDetail(product) {
  $("detailView").hidden = false;
  $("crumb").textContent = `Products › ${product.code}`;
  $("pageTitle").textContent = "Product Details";
  const currentPrice = current(product);
  const nextPrice = upcoming(product);
  const history = [...product.prices].sort((a, b) => b.date.localeCompare(a.date));
  const ascending = [...activePrices(product)].sort((a, b) => a.date.localeCompare(b.date));
  const rows = history.map(price => {
    const index = ascending.findIndex(item => item.date === price.date);
    const previous = index > 0 ? ascending[index - 1] : null;
    const difference = previous ? price.price - previous.price : 0;
    const change = !previous ? "Initial price" :
      `${difference >= 0 ? "+" : "−"}${money(Math.abs(difference))} (${(difference / previous.price * 100).toFixed(1)}%)`;
    const status = price.is_deleted ? "Deleted" :
      price.date > today ? "Scheduled" : (currentPrice && price.date === currentPrice.date ? "Current" : "Superseded");
    const actions = isAdmin ? (price.is_deleted
      ? `<button class="btn btn-light sm" data-restore-price="${esc(price.date)}">Restore</button>`
      : `<button class="btn btn-light sm" data-edit-price="${esc(price.date)}">Edit</button>
         <button class="btn btn-light sm" data-delete-price="${esc(price.date)}">Delete</button>`) : "—";
    return `<tr>
      <td>${esc(price.date)}</td><td class="num">${previous ? money(previous.price) : "—"}</td>
      <td class="num"><b>${money(price.price)}</b></td><td>${esc(change)}</td>
      <td><span class="tag ${status}">${status}</span></td><td>${esc(price.stamp || "—")}</td><td>${actions}</td>
    </tr>`;
  }).join("");
  const chartPrices = ascending.filter(price => !price.is_deleted);
  const chartMax = Math.max(...chartPrices.map(price => price.price), 1);

  $("detailView").innerHTML = `
    <a class="back" href="#list">← Back to products</a>
    <div class="head"><div><h2>${esc(product.name)} <span class="tag ${product.is_deleted ? "Deleted" : "Active"}">${product.is_deleted ? "Deleted" : "Active"}</span></h2>
      <p class="sub">${esc(product.code)} · ${esc(product.unit)}</p></div>
      ${isAdmin ? `<div>${!product.is_deleted ? `<a class="btn btn-light" href="#edit/${encodeURIComponent(product.code)}">Edit</a>
        <button class="btn danger" id="deleteProduct">Delete</button>` : `<button class="btn btn-light" id="restoreProduct">Restore</button>`}</div>` : ""}</div>
    <div id="confirmBox"></div><div id="detailError" class="error" role="alert"></div>
    <div class="cols">
      <div class="card2"><small class="hint">Current price</small>
        <div class="price-big">${currentPrice ? money(currentPrice.price) : "—"}</div>
        <small class="hint">${currentPrice ? `per ${esc(product.unit)} · effective since ${esc(currentPrice.date)}` : "No price in effect yet"}</small>
        ${nextPrice ? `<div class="next">Next: ${money(nextPrice.price)} on ${esc(nextPrice.date)}</div>` : ""}</div>
      <div class="card2"><h3>Product information</h3>
        <dl class="kv"><dt>Product code</dt><dd>${esc(product.code)}</dd><dt>Description</dt><dd>${esc(product.name)}</dd>
        <dt>Unit</dt><dd>${esc(product.unit)}</dd><dt>Deleted</dt><dd>${product.is_deleted ? "Yes" : "No"}</dd>
        <dt>Stamp</dt><dd>${esc(product.stamp || "—")}</dd></dl></div>
      <div class="card2"><h3>Price trend</h3>
        ${chartPrices.length ? `<div class="bars">${chartPrices.map(price => `<div class="${price.date > today ? "sched" : ""}"><i style="height:${Math.round(price.price / chartMax * 90)}px"></i>${money(price.price)}</div>`).join("")}</div>
        <small class="hint">${esc(chartPrices[0].date)} → ${esc(chartPrices[chartPrices.length - 1].date)}${nextPrice ? " (scheduled in amber)" : ""}</small>` : `<p class="sub">No prices yet.</p>`}</div>
    </div>
    <div class="card2">
      <div class="history-head"><h3>Price history</h3>${isAdmin && !product.is_deleted ? `<button class="btn btn-dark" id="addPrice">+ Add Price</button>` : ""}</div>
      <div id="priceBox"></div>
      ${history.length ? `<div class="table-wrap"><table><thead><tr><th>Effective date</th><th class="num">Previous</th><th class="num">Unit price</th><th>Change</th><th>Status</th><th>Stamp</th><th>Actions</th></tr></thead><tbody>${rows}</tbody></table></div>`
        : `<p class="sub">No price history yet.</p>`}
    </div>`;

  const setError = message => { $("detailError").textContent = message; };
  const deleteProduct = $("deleteProduct");
  if (deleteProduct) deleteProduct.onclick = () => {
    $("confirmBox").innerHTML = `<div class="confirm"><b>Archive ${esc(product.name)}?</b>
      <p>The product will be soft-deleted. It cannot be archived while active sales details or price-history records exist.</p>
      <button class="btn danger" id="confirmDeleteProduct">Archive product</button>
      <button class="btn btn-light" id="cancelDeleteProduct">Cancel</button></div>`;
    $("cancelDeleteProduct").onclick = () => { $("confirmBox").innerHTML = ""; };
    $("confirmDeleteProduct").onclick = async event => {
      const confirmButton = event.currentTarget;
      confirmButton.disabled = true;
      try {
        await updateRow("product", { prodcode: product.code }, { is_deleted: true }, "Unable to archive product");
        await loadProducts();
        location.hash = "#list";
        toast(`${product.name} was archived.`);
      } catch (error) {
        confirmButton.disabled = false;
        setError(error.message);
      }
    };
  };
  const restoreProduct = $("restoreProduct");
  if (restoreProduct) restoreProduct.onclick = async () => {
    restoreProduct.disabled = true;
    try {
      await updateRow("product", { prodcode: product.code }, { is_deleted: false }, "Unable to restore product");
      await loadProducts();
      toast(`${product.name} was restored.`);
    } catch (error) {
      restoreProduct.disabled = false;
      setError(error.message);
    }
  };
  if (isAdmin && $("addPrice")) $("addPrice").onclick = () => priceForm(product, null);
  $("detailView").querySelectorAll("[data-edit-price]").forEach(button =>
    button.onclick = () => priceForm(product, button.dataset.editPrice));
  $("detailView").querySelectorAll("[data-delete-price]").forEach(button =>
    button.onclick = async () => {
      button.disabled = true;
      try {
        await updateRow("pricehist", { prodcode: product.code, effdate: button.dataset.deletePrice },
          { is_deleted: true }, "Unable to archive price");
        await loadProducts();
        const updated = products.find(item => item.code === product.code);
        if (updated) showDetail(updated);
        toast("Price was archived.");
      } catch (error) {
        button.disabled = false;
        setError(error.message);
      }
    });
  $("detailView").querySelectorAll("[data-restore-price]").forEach(button =>
    button.onclick = async () => {
      button.disabled = true;
      try {
        await updateRow("pricehist", { prodcode: product.code, effdate: button.dataset.restorePrice },
          { is_deleted: false }, "Unable to restore price");
        await loadProducts();
        const updated = products.find(item => item.code === product.code);
        if (updated) showDetail(updated);
        toast("Price was restored.");
      } catch (error) {
        button.disabled = false;
        setError(error.message);
      }
    });
}

function priceForm(product, date) {
  const row = date ? product.prices.find(price => price.date === date) : null;
  $("priceBox").innerHTML = `<form class="price-form" id="priceForm" novalidate>
    <b>${row ? "Edit" : "Add"} Price — ${esc(product.code)}</b>
    <p class="error summary" id="priceSummary" role="alert"></p>
    <div class="two"><div><label for="priceDate">Effective date *</label>
      <input id="priceDate" type="date" value="${row ? esc(row.date) : ""}"><p class="error" id="priceDateError"></p></div>
    <div><label for="priceValue">Unit price *</label>
      <input id="priceValue" type="number" min="0.01" step="0.01" value="${row ? row.price : ""}" placeholder="0.00"><p class="error" id="priceValueError"></p></div></div>
    <p class="error" id="priceSaveError" role="alert"></p>
    <div class="actions"><button class="btn btn-dark" type="submit">Save Price</button>
      <button class="btn btn-light" type="button" id="cancelPrice">Cancel</button></div></form>`;
  $("cancelPrice").onclick = () => { $("priceBox").innerHTML = ""; };
  $("priceForm").onsubmit = async event => {
    event.preventDefault();
    const effectiveDate = $("priceDate").value;
    const unitPrice = Number($("priceValue").value);
    const duplicate = product.prices.find(price => price.date === effectiveDate && price !== row);
    const dateError = !effectiveDate ? "Choose an effective date."
      : duplicate ? `A price record already exists for ${effectiveDate}. Edit or restore that record.` : "";
    const valueError = !(unitPrice > 0) ? "Price must be greater than 0." : "";
    $("priceDateError").textContent = dateError;
    $("priceValueError").textContent = valueError;
    const errors = [dateError, valueError].filter(Boolean).length;
    $("priceSummary").textContent = errors ? `Please fix ${errors} field${errors === 1 ? "" : "s"} before saving.` : "";
    if (errors) return;
    const submit = event.currentTarget.querySelector('[type="submit"]');
    submit.disabled = true;
    $("priceSaveError").textContent = "";
    try {
      const client = await HopeSupabase.getClient();
      const result = row
        ? await client.from("pricehist")
          .update({ effdate: effectiveDate, unitprice: unitPrice })
          .eq("prodcode", product.code).eq("effdate", row.date)
        : await client.from("pricehist")
          .insert({ effdate: effectiveDate, prodcode: product.code, unitprice: unitPrice });
      if (result.error) throw new Error(result.error.message);
      await loadProducts();
      const updated = products.find(item => item.code === product.code);
      if (updated) showDetail(updated);
      toast("Price saved.");
    } catch (error) {
      submit.disabled = false;
      $("priceSaveError").textContent = `Unable to save price: ${error.message || "Unknown error."}`;
    }
  };
}

// ---------- Add / Edit product ----------
let editing = null;
function showForm(product) {
  editing = product;
  $("formView").hidden = false;
  $("prodForm").querySelector('[type="submit"]').disabled = false;
  $("crumb").textContent = product ? `Products › Edit ${product.code}` : "Products › Add Product";
  $("pageTitle").textContent = $("formTitle").textContent = product ? "Edit Product" : "Add Product";
  $("formSub").textContent = product
    ? `${product.code} · Update the description or unit.`
    : "Create a catalogue item. Product code is generated automatically.";
  $("fCode").value = product ? product.code : "Generated on save";
  $("fName").value = product ? product.name : "";
  $("fUnit").value = product ? product.unit : "";
  $("fPrice").value = "";
  $("fDate").value = today;
  $("newPrice").hidden = Boolean(product);
  $("editPrice").hidden = !product;
  if (product) {
    $("curPrice").textContent = priceOf(product) === null ? "—" : money(priceOf(product));
    $("manage").href = `#view/${encodeURIComponent(product.code)}`;
  }
  ["nameErr", "unitErr", "priceErr", "summary"].forEach(id => $(id).textContent = "");
  $("saveError").textContent = "";
}

$("prodForm").addEventListener("submit", async event => {
  event.preventDefault();
  const description = $("fName").value.trim();
  const unit = $("fUnit").value;
  const initialPriceRaw = $("fPrice").value;
  const initialPrice = Number(initialPriceRaw);
  const errors = {
    nameErr: !description ? "Enter the product description." : description.length > 30 ? "Description must be 30 characters or fewer." : "",
    unitErr: UNIT_VALUES.includes(unit) ? "" : "Choose a valid unit.",
    priceErr: !editing && initialPriceRaw !== "" && !(initialPrice > 0) ? "Price must be greater than 0." : "",
  };
  Object.entries(errors).forEach(([id, message]) => { $(id).textContent = message; });
  const errorCount = Object.values(errors).filter(Boolean).length;
  $("summary").textContent = errorCount ? `Please fix ${errorCount} field${errorCount === 1 ? "" : "s"} before saving.` : "";
  if (errorCount) return;

  const submit = event.currentTarget.querySelector('[type="submit"]');
  submit.disabled = true;
  $("saveError").textContent = "";
  let createdCode = "";
  try {
    const client = await HopeSupabase.getClient();
    if (editing) {
      const { error } = await client.from("product").update({ description, unit }).eq("prodcode", editing.code);
      if (error) throw new Error(error.message);
    } else {
      const { data, error } = await client.from("product")
        .insert({ description, unit }).select(PRODUCT_COLUMNS).single();
      if (error) throw new Error(error.message);
      if (!data || !data.prodcode) throw new Error("Supabase did not return the generated product code.");
      createdCode = data.prodcode;
      if (initialPriceRaw !== "") {
        const { error: priceError } = await client.from("pricehist").insert({
          effdate: $("fDate").value || today,
          prodcode: data.prodcode,
          unitprice: initialPrice,
        });
        if (priceError) throw new Error(`Product ${data.prodcode} was created, but the initial price could not be saved: ${priceError.message}`);
      }
    }
    await loadProducts();
    location.hash = "#list";
    toast(editing ? `${description} was updated.` : `${description} was added.`);
  } catch (error) {
    if (createdCode) {
      await loadProducts();
      location.hash = "#list";
      toast(`Product ${createdCode} was created, but the save was incomplete: ${error.message || "Unknown error."}`);
    } else {
      submit.disabled = false;
      $("saveError").textContent = `Unable to save product: ${error.message || "Unknown error."}`;
    }
  }
});

loadProducts();
