const express = require('express');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Load config
app.get('/config', (req, res) => {
    const data = fs.readFileSync('config.json');
    res.json(JSON.parse(data));
});

app.post('/save-config', (req, res) => {
    fs.writeFileSync('config.json', JSON.stringify(req.body, null, 2));
    res.json({status:"updated"});
});


app.get('/sales', (req, res) => {
    if (!fs.existsSync('sales.json')) return res.json([]);
    const data = JSON.parse(fs.readFileSync('sales.json'));
    res.json(data);
});


app.get('/ingredient-usage', (req, res) => {

    const sales = JSON.parse(fs.readFileSync('sales.json'));
    const config = JSON.parse(fs.readFileSync('config.json'));

    let usage = {};

    sales.forEach(sale => {

        sale.items.forEach(itemSold => {

            const item = config.items.find(i => i.name === itemSold.name);
            if (!item) return;

            const qty = parseInt(itemSold.qty);

            for (let ing in item.ingredients) {
                if (!usage[ing]) usage[ing] = 0;
                usage[ing] += item.ingredients[ing] * qty;
            }
        });
    });

    res.json(usage);
});


app.get('/low-stock', (req, res) => {

    const config = JSON.parse(fs.readFileSync('config.json'));

    const lowItems = config.items.filter(i => i.stock < 10);

    const lowIngredients = Object.entries(config.ingredients)
        .filter(([name, qty]) => qty < 20)
        .map(([name, qty]) => ({name, qty}));

    res.json({
        items: lowItems,
        ingredients: lowIngredients
    });
});


// Save sale
app.post('/save-sale', (req, res) => {

    const sale = req.body;

    let config = JSON.parse(fs.readFileSync('config.json'));

    let totalRevenue = 0;
    let totalCost = 0;

    sale.items.forEach(itemSold => {

        const item = config.items.find(i => i.name === itemSold.name);
        if (!item) return;

        const qty = parseInt(itemSold.qty);

        totalRevenue += item.price * qty;
        totalCost += item.cost * qty;

        // stock deduction
        item.stock -= qty;

        for (let ing in item.ingredients) {
            config.ingredients[ing] -= item.ingredients[ing] * qty;
        }
    });

    sale.total = totalRevenue;
    sale.cost = totalCost;
    sale.profit = totalRevenue - totalCost;

    // Save config + sales
    fs.writeFileSync('config.json', JSON.stringify(config, null, 2));

    let sales = fs.existsSync('sales.json')
        ? JSON.parse(fs.readFileSync('sales.json'))
        : [];

    sales.push(sale);

    fs.writeFileSync('sales.json', JSON.stringify(sales, null, 2));

    res.json({status:"saved"});
});
app.listen(3000, () => console.log("Server running"));



app.post('/save-sale', (req, res) => {

    const sale = req.body;

    let config = JSON.parse(fs.readFileSync('config.json'));

    // Deduct stock
    sale.items.forEach(itemSold => {

        const item = config.items.find(i => i.name === itemSold.name);

        if (!item) return;

        const qty = parseInt(itemSold.qty);

        // Deduct item stock
        item.stock -= qty;

        // Deduct ingredients
        for (let ing in item.ingredients) {
            const usage = item.ingredients[ing] * qty;
            config.ingredients[ing] -= usage;
        }
    });

    // Save updated config
    fs.writeFileSync('config.json', JSON.stringify(config, null, 2));

    // Save sale
    let sales = [];
    if (fs.existsSync('sales.json')) {
        sales = JSON.parse(fs.readFileSync('sales.json'));
    }

    sales.push(sale);

    fs.writeFileSync('sales.json', JSON.stringify(sales, null, 2));

    res.json({status:"saved"});
});