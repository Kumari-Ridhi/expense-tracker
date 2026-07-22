const expenseName = document.getElementById("expense-name");
const expenseAmount = document.getElementById("expense-amount");
const expenseCategory = document.getElementById("expense-category");
const expenseDate = document.getElementById("expense-date");
const addButton = document.getElementById("add-button");
const expenseList = document.getElementById("expense-list");
const totalExpense = document.getElementById("total-expense");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const filterCategory = document.getElementById("filter-category");
const exportButton = document.getElementById("export-button");
const totalExpenseCard = document.getElementById("total-expense-card");
const totalTransactions = document.getElementById("total-transactions");
const highestExpense = document.getElementById("highest-expense");
const averageExpense = document.getElementById("average-expense");

let expenses = [];
let editingIndex = -1;

addButton.addEventListener("click", function() {
  const name = expenseName.value;
  const amount = expenseAmount.value;
  const category = expenseCategory.value;
  const date = expenseDate.value;

  if (
    name.trim() === "" || amount === "" || category === "" || date === ""
  ){
    alert("Please fill all the fields.");
    return;
  }

  const expense = {
    name: name,
    amount: Number(amount),
    category: category,
    date: date
  };
  if(editingIndex === -1){
     expenses.push(expense);
  } else {
    expenses[editingIndex] = expense;
    editingIndex = -1;
  addButton.textContent = "Add Expense";
  }
  displayExpenses();
  updateTotalExpense();
  updateSummaryCards();
  
  saveExpenses();

  console.log(expenses);

  expenseName.value = "";
  expenseAmount.value = "";
  expenseCategory.value = "";
  expenseDate.value = "";
});

function displayExpenses() {

  expenseList.innerHTML = "";

  expenses.forEach(function(expense, index){
    const row = document.createElement("tr");
    row.innerHTML = `
          <td>${expense.name}</td>
          <td>rs ${expense.amount}</td>
          <td>${expense.category}</td>
          <td>${expense.date}</td>
          <td>
            <button onclick="editExpense(${index})">Edit</button>
             <button onclick="deleteExpense(${index})">Delete</button>
          </td>
          `;
          expenseList.appendChild(row);
           });
}
function deleteExpense(index) {

  const confirmDelete = confirm("Are you sure you want to delete this expense?");
  if(confirmDelete){
    expenses.splice(index, 1);
    displayExpenses();
    updateTotalExpense();
    updateSummaryCards();
    saveExpenses();
  }
}
function editExpense(index){

  const expense = expenses[index];
  expenseName.value = expense.name;
  expenseAmount.value = expense.amount;
  expenseCategory.value = expense.category;
  expenseDate.value = expense.date;

  editingIndex = index;

  addButton.textContent = "Update Expense";
}
function updateTotalExpense() {

  const total = expenses.reduce(function(sum, expense){
    return sum + expense.amount;
  },0);
  totalExpense.textContent = `Total Expense: rs ${total}`;
}

function updateSummaryCards(){

  const total = expenses.reduce(function(sum,expense){
    return sum + expense.amount;
  },0);
  totalExpenseCard.textContent = `rs ${total}`;
  totalTransactions.textContent = expenses.length;

  if(expenses.length === 0){
    highestExpense.textContent = "rs 0";
    averageExpense.textContent  = "rs 0";
    return;
  }
  const highest = Math.max(...expenses.map(function(expense){
    return expense.amount;
  }));
  highestExpense.textContent = `rs ${highest}`;
  const average = (total/expenses.length).toFixed(2);

  averageExpense.textContent = `rs ${average}`;
}
function saveExpenses() {

  localStorage.setItem("expenses",JSON.stringify(expenses));
}
function loadExpenses(){
  const saveExpenses = localStorage.getItem("expenses");
  if(saveExpenses){
    expenses = JSON.parse(saveExpenses);

    displayExpenses();
    updateTotalExpense();
  }
}
loadExpenses();

searchInput.addEventListener("input", function() {

  const searchText = searchInput.value.toLowerCase();
  const rows = expenseList.getElementsByTagName("tr");
  expenses.forEach(function(expense, index){

    if(expense.name.toLowerCase().includes(searchText)){
      rows[index].style.display = "";
    } else{
      rows[index].style.display = "none";
    }
  });
});

sortSelect.addEventListener("change", function(){

  const sortValue = sortSelect.value;
  if(sortValue === "amount-asc"){
    expenses.sort(function(a, b){
      return a.amount - b.amount;
    });
  } else if(sortValue === "amount-desc"){
       expenses.sort(function(a, b){
        return b.amount - a.amount;
       });
  } else if(sortValue === "date-new"){
       expenses.sort(function(a, b){
        return new Date(b.date) - new Date(a.date);
       });
} else if(sortValue === "date-old"){
       expenses.sort(function(a, b){
        return new Date(a.date) - new Date(b.date);
       });
      }
      displayExpenses();
      saveExpenses();
});

filterCategory.addEventListener("change",function(){

  const selectedCategory = filterCategory.value;
  expenseList.innerHTML = "";
  expenses.forEach(function(expense, index){

    if(selectedCategory === "All" || expense.category === selectedCategory){
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${expense.name}</td>
        <td>${expense.amount}</td>
        <td>${expense.category}</td>
        <td>${expense.date}</td>
        <td>
          <button onclick="editExpense(${index})">Edit</button>
          <button onclick="deleteExpense(${index})">Delete</button>
        </td>
      `;
      expenseList.appendChild(row);
    }
  });
});

exportButton.addEventListener("click", function(){

  let csv = "Name,Amount,Category,Date\n";

  expenses.forEach(function(expense){
    csv += `${expense.name},${expense.amount},${expense.category},${expense.date}\n`;
  });
  const blob = new Blob([csv],{ type: "text/csv"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "expense.cv";

  a.click();
  URL.revokeObjectURL(url);
});