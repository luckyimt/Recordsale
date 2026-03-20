async function loadDashboard(){

    const res = await fetch('/sales');
    const sales = await res.json();

    const empFilter = document.getElementById('filterEmployee').value;
    const dateFilter = document.getElementById('filterDate').value;

    let totalRevenue = 0;
    let html = '';

    sales.forEach(s => {

        if (empFilter && s.employee !== empFilter) return;
        if (dateFilter && s.date !== dateFilter) return;

        totalRevenue += s.total;

        html += `
            <tr>
                <td>${s.date}</td>
                <td>${s.employee}</td>
                <td>$${s.total}</td>
            </tr>
        `;
    });

    document.getElementById('revenue').innerText = totalRevenue.toFixed(2);
    document.getElementById('tableBody').innerHTML = html;
}


let salesData = [];

async function loadCharts(){

const filterEmployee = document.getElementById('filterEmployee').value;

salesData = salesData.filter(s => {
    return !filterEmployee || s.employee === filterEmployee;
});
    const res = await fetch('/sales');

    salesData = await res.json();

    renderRevenueChart();
    renderEmployeeChart();
}

function groupByDate(){

    const map = {};

    salesData.forEach(s => {
        if (!map[s.date]) map[s.date] = 0;
        map[s.date] += s.total;
    });

    return map;
}


function renderRevenueChart(){

    const dataMap = groupByDate();

    const labels = Object.keys(dataMap);
    const values = Object.values(dataMap);

    new Chart(document.getElementById('salesChart'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Daily Revenue',
                data: values,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: true }
            }
        }
    });
}

function groupByEmployee(){

    const map = {};

    salesData.forEach(s => {
        if (!map[s.employee]) map[s.employee] = 0;
        map[s.employee] += s.total;
    });

    return map;
}

async function loadLowStock(){

    const res = await fetch('/low-stock');
    const data = await res.json();

    let html = '';

    data.items.forEach(i => {
        html += `<p style="color:red">Item: ${i.name} (${i.stock})</p>`;
    });

    data.ingredients.forEach(i => {
        html += `<p style="color:orange">Ingredient: ${i.name} (${i.qty})</p>`;
    });

    document.getElementById('alerts').innerHTML = html;
}

loadLowStock();


async function loadProfit(){

    const res = await fetch('/sales');
    const sales = await res.json();

    let totalProfit = 0;

    sales.forEach(s => {
        totalProfit += s.profit || 0;
    });

    document.getElementById('profit').innerText = totalProfit.toFixed(2);
}




function renderEmployeeChart(){

    const dataMap = groupByEmployee();

    const labels = Object.keys(dataMap);
    const values = Object.values(dataMap);

    new Chart(document.getElementById('employeeChart'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Revenue by Employee',
                data: values
            }]
        },
        options: {
            responsive: true
        }
    });
}

loadCharts();




async function loadIngredientChart(){

    const res = await fetch('/ingredient-usage');
    const data = await res.json();

    const labels = Object.keys(data);
    const values = Object.values(data);

    new Chart(document.getElementById('ingredientChart'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ingredient Usage',
                data: values
            }]
        },
        options: {
            responsive: true
        }
    });
}


function groupProfitByDate(sales){

    const map = {};

    sales.forEach(s => {
        if (!map[s.date]) map[s.date] = 0;
        map[s.date] += s.profit || 0;
    });

    return map;
}

function renderProfitChart(sales){

    const map = groupProfitByDate(sales);

    new Chart(document.getElementById('profitChart'), {
        type: 'line',
        data: {
            labels: Object.keys(map),
            datasets: [{
                label: 'Daily Profit',
                data: Object.values(map),
                tension: 0.3
            }]
        }
    });
}



async function loadEmployees(){

    const res = await fetch('/sales');
    const sales = await res.json();

    const employees = [...new Set(sales.map(s => s.employee))];

    let options = `<option value="">All</option>`;
    employees.forEach(e => {
        options += `<option>${e}</option>`;
    });

    document.getElementById('filterEmployee').innerHTML = options;
}

loadEmployees();
loadDashboard();