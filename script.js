let config = {};

// Load config from backend
fetch('/config')
.then(res => res.json())
.then(data => {
    config = data;

    loadIngredients();
    loadBakeries();
    addItem(); // first row
});

// Add item row
// Replace addItem()
function addItem(){

    const container = document.getElementById('itemsContainer');

    const div = document.createElement('div');
    div.classList.add('item-row');

    let options = config.items.map(i =>
        `<option value="${i.name}" data-price="${i.price}">
            ${i.name} ($${i.price})
        </option>`
    ).join('');

    div.innerHTML = `
        <select class="itemName">${options}</select>
        <input type="number" class="qty" value="1" min="1">
        <span class="subtotal">0</span>
    `;

    container.appendChild(div);

    attachEvents(div);
    calculateTotal();
}


function attachEvents(row){

    const select = row.querySelector('.itemName');
    const qty = row.querySelector('.qty');

    select.addEventListener('change', calculateTotal);
    qty.addEventListener('input', calculateTotal);
}

function calculateTotal(){

    let total = 0;

    document.querySelectorAll('.item-row').forEach(row => {

        const select = row.querySelector('.itemName');
        const price = parseFloat(select.selectedOptions[0].dataset.price);
        const qty = parseInt(row.querySelector('.qty').value) || 0;

        const subtotal = price * qty;
        row.querySelector('.subtotal').innerText = subtotal.toFixed(2);

        total += subtotal;
    });

    document.getElementById('total').innerText = total.toFixed(2);
}



// Load ingredients
function loadIngredients(){
    const el = document.getElementById('ingredients');

    config.ingredients.forEach(i => {
        el.innerHTML += `
            <label>
                <input type="checkbox" value="${i.name}">
                ${i.name}
            </label>
        `;
    });
}

// Load bakeries
function loadBakeries(){
    const el = document.getElementById('bakeries');

    config.bakeries.forEach(b => {
        el.innerHTML += `
            <label>
                <input type="checkbox" value="${b.name}">
                ${b.name}
            </label>
        `;
    });
}

// Submit
function submitSale(){

    const items = [];

    document.querySelectorAll('.item-row').forEach(row => {
        items.push({
            name: row.querySelector('.itemName').value,
            qty: row.querySelector('.qty').value
        });
    });

    const ingredients = [...document.querySelectorAll('#ingredients input:checked')]
        .map(i => i.value);

    const bakeries = [...document.querySelectorAll('#bakeries input:checked')]
        .map(b => b.value);

    const data = {
        date: document.getElementById('date').value,
        shift: document.getElementById('shift').value,
        employee: document.getElementById('employee').value,
        openTime: document.getElementById('openTime').value,
        closeTime: document.getElementById('closeTime').value,
        items,
        ingredients,
        bakeries
    };

    fetch('/save-sale', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(() => alert("Saved"));
}


