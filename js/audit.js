(function () {
  const LOG_KEY = "hopeAuditLog";
  const user = JSON.parse(sessionStorage.getItem("hopeUser") || localStorage.getItem("hopeUser") || "null");
  const isSuperadmin = String(user && user.role || "").trim().toLowerCase() === "superadmin";

  function clone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  function clean(value) {
    if (Array.isArray(value)) return value.map(clean);
    if (!value || typeof value !== "object") return value;
    return Object.keys(value).reduce((result, key) => {
      if (!/password|token|secret/i.test(key)) result[key] = clean(value[key]);
      return result;
    }, {});
  }

  function stable(value) {
    if (Array.isArray(value)) return value.map(stable);
    if (!value || typeof value !== "object") return value;
    return Object.keys(value).sort().reduce((result, key) => {
      result[key] = stable(value[key]);
      return result;
    }, {});
  }

  function isDeleted(record) {
    return Boolean(record && (record.isDeleted || record.is_deleted));
  }

  function actionFor(before, after) {
    if (!before) return "ADD";
    if (!after) return "DELETE";
    if (!isDeleted(before) && isDeleted(after)) return "DELETE";
    if (isDeleted(before) && !isDeleted(after)) return "RESTORE";
    return "EDIT";
  }

  function reportFailure(message, error) {
    if (error) console.error(message, error);
    setTimeout(() => {
      const toast = document.querySelector(".toast");
      if (toast) {
        toast.textContent = message;
        toast.classList.add("show");
      }
    }, 0);
  }

  function collectChanges(tableName, before, after, keyOf, project) {
    const projectRow = project || (row => row);
    const oldRows = new Map((before || []).map(row => [String(keyOf(row)), row]));
    const newRows = new Map((after || []).map(row => [String(keyOf(row)), row]));
    const keys = new Set([...oldRows.keys(), ...newRows.keys()]);
    const changes = [];

    keys.forEach(key => {
      const oldRow = oldRows.get(key) || null;
      const newRow = newRows.get(key) || null;
      const oldValues = oldRow ? clean(projectRow(oldRow)) : null;
      const newValues = newRow ? clean(projectRow(newRow)) : null;
      if (JSON.stringify(stable(oldValues)) === JSON.stringify(stable(newValues))) return;
      changes.push({
        tableName,
        action: actionFor(oldRow, newRow),
        recordKey: key,
        oldValues,
        newValues,
      });
    });

    return changes;
  }

  function append(changes) {
    if (!changes.length) return true;
    try {
      const saved = localStorage.getItem(LOG_KEY);
      const entries = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(entries)) throw new Error("The browser audit log is not a valid list.");
      const lastId = entries.reduce((max, entry) => Math.max(max, Number(entry.auditId) || 0), 0);
      const actor = user && (user.email || user.name) || "unknown";
      const timestamp = new Date().toISOString();
      const additions = changes.map((change, index) => ({
        auditId: lastId + index + 1,
        ...change,
        actionBy: actor,
        actionAt: timestamp,
      }));
      localStorage.setItem(LOG_KEY, JSON.stringify([...entries, ...additions]));
      return true;
    } catch (error) {
      reportFailure("The record was saved, but its audit event could not be stored in this browser.", error);
      return false;
    }
  }

  function recordCollectionChanges(tableName, before, after, keyOf, project) {
    return append(collectChanges(tableName, before, after, keyOf, project || (row => row)));
  }

  function flattenNested(rows, nestedKey, keyField, valueField) {
    return (rows || []).flatMap(parent => (Array.isArray(parent[nestedKey]) ? parent[nestedKey] : [])
      .map(value => ({
        parentKey: parent[keyField],
        childKey: value[valueField],
        value,
      })));
  }

  function recordProductChanges(before, after) {
    const productRows = rows => (rows || []).map(product => {
      const result = { ...product };
      delete result.prices;
      return result;
    });
    const priceRows = rows => flattenNested(rows, "prices", "code", "date")
      .map(({ parentKey, childKey, value }) => ({ productCode: parentKey, date: childKey, ...value }));
    return append([
      ...collectChanges("product", productRows(before), productRows(after), product => product.code),
      ...collectChanges("pricehist", priceRows(before), priceRows(after), price => `${price.productCode}|${price.date}`),
    ]);
  }

  function recordEmployeeChanges(before, after) {
    const employeeRows = rows => (rows || []).map(employee => {
      const result = { ...employee };
      delete result.jobHistory;
      return result;
    });
    const historyRows = rows => flattenNested(rows, "jobHistory", "no", "id")
      .map(({ parentKey, childKey, value }) => ({ employeeNo: parentKey, historyId: childKey, ...value }));
    return append([
      ...collectChanges("employee", employeeRows(before), employeeRows(after), employee => employee.no),
      ...collectChanges("jobhistory", historyRows(before), historyRows(after), history => `${history.employeeNo}|${history.historyId}`),
    ]);
  }

  function recordSalesChanges(before, after) {
    const saleRows = rows => (rows || []).map(sale => {
      const result = { ...sale };
      delete result.items;
      return result;
    });
    const detailRows = rows => (rows || []).flatMap(sale =>
      (Array.isArray(sale.items) ? sale.items : []).map(item => ({
        transNo: sale.no,
        productCode: item.productCode || item.prodCode || "",
        ...item,
      })));
    return append([
      ...collectChanges("sales", saleRows(before), saleRows(after), sale => sale.no),
      ...collectChanges("salesdetail", detailRows(before), detailRows(after), item => `${item.transNo}|${item.productCode}`),
    ]);
  }

  function read() {
    const saved = localStorage.getItem(LOG_KEY);
    if (!saved) return [];
    const entries = JSON.parse(saved);
    if (!Array.isArray(entries)) throw new Error("The browser audit log is not a valid list.");
    return entries;
  }

  window.HopeAudit = {
    clone,
    read,
    recordCollectionChanges,
    recordProductChanges,
    recordEmployeeChanges,
    recordSalesChanges,
    reportFailure,
  };

  if (isSuperadmin) {
    const sidebar = document.querySelector(".sidebar");
    if (sidebar && !sidebar.querySelector('a[href="audit-log.html"]')) {
      const link = document.createElement("a");
      link.href = "audit-log.html";
      link.textContent = "Audit Log";
      if (location.pathname.toLowerCase().endsWith("/audit-log.html")) link.className = "on";
      const footer = sidebar.querySelector("em");
      sidebar.insertBefore(link, footer || null);
    }
  }
})();
