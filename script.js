// DOM Elements
const categoryInput = document.getElementById("categoryInput");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const categoryList = document.getElementById("categoryList");
const transactionCategory = document.getElementById("transactionCategory");

const transactionDesc = document.getElementById("transactionDesc");
const transactionAmount = document.getElementById("transactionAmount");
const transactionType = document.getElementById("transactionType");
const addTransactionBtn = document.getElementById("addTransactionBtn");
const transactionTable = document.getElementById("transactionTable");

const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const totalBalanceEl = document.getElementById("totalBalance");

// Load from localStorage
let categories = JSON.parse(localStorage.getItem("categories")) || [];
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Save to localStorage
function saveData() {
  localStorage.setItem("categories", JSON.stringify(categories));
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Add Category
addCategoryBtn.addEventListener("click", () => {
  const category = categoryInput.value.trim();
  if (category && !categories.includes(category)) {
    categories.push(category);
    saveData();
    renderCategories();
    categoryInput.value = "";
  }
});

// Render Categories
function renderCategories() {
  categoryList.innerHTML = "";
  transactionCategory.innerHTML = `<option value="">Select Category</option>`;
  categories.forEach(cat => {
    let li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML = `
      ${cat}
      <button class="btn btn-sm btn-danger delete-category" data-cat="${cat}">
        <i class="bi bi-trash"></i>
      </button>
    `;
    categoryList.appendChild(li);

    let option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    transactionCategory.appendChild(option);
  });

  // Delete category
  document.querySelectorAll(".delete-category").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const catToDelete = e.target.closest("button").dataset.cat;
      categories = categories.filter(c => c !== catToDelete);
      transactions = transactions.filter(tx => tx.category !== catToDelete); // remove related transactions
      saveData();
      renderCategories();
      renderTransactions();
    });
  });
}

// Add Transaction
addTransactionBtn.addEventListener("click", () => {
  const desc = transactionDesc.value.trim();
  const amount = parseFloat(transactionAmount.value);
  const category = transactionCategory.value;
  const type = transactionType.value;

  if (desc && amount && category && type) {
    const transaction = {
      id: Date.now(),
      desc,
      amount,
      category,
      type,
      date: new Date().toLocaleString()
    };
    transactions.push(transaction);
    saveData();
    renderTransactions();
    updateSummary();

    transactionDesc.value = "";
    transactionAmount.value = "";
    transactionCategory.value = "";
    transactionType.value = "income";
  }
});

// Render Transactions
function renderTransactions() {
  transactionTable.innerHTML = "";
  transactions.forEach(tx => {
    let row = `
      <tr>
        <td>${tx.desc}</td>
        <td class="${tx.type === "expense" ? "text-danger" : "text-success"}">
          ${tx.type === "expense" ? "-" : "+"}$${tx.amount.toFixed(2)}
        </td>
        <td>${tx.category}</td>
        <td><span class="badge ${tx.type === "expense" ? "bg-danger" : "bg-success"}">${tx.type}</span></td>
        <td>${tx.date}</td>
        <td>
          <button class="btn btn-sm btn-danger delete-transaction" data-id="${tx.id}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>`;
    transactionTable.innerHTML += row;
  });

  // Delete transaction
  document.querySelectorAll(".delete-transaction").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = parseInt(e.target.closest("button").dataset.id);
      transactions = transactions.filter(tx => tx.id !== id);
      saveData();
      renderTransactions();
      updateSummary();
    });
  });
}

// Update Summary Cards
function updateSummary() {
  let income = transactions.filter(tx => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);
  let expense = transactions.filter(tx => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);
  let balance = income - expense;

  totalIncomeEl.textContent = `$${income.toFixed(2)}`;
  totalExpenseEl.textContent = `$${expense.toFixed(2)}`;
  totalBalanceEl.textContent = `$${balance.toFixed(2)}`;
}

// Initial render
renderCategories();
renderTransactions();
updateSummary();
