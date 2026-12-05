
/* =========================================
   QUICKBITE POS SYSTEM
   GBAI WALLET PAYMENT INTEGRATION

   CASH + GBAI WALLET
   GBAI uses SIMULATED MONEY ONLY
========================================= */


/* =========================================
   GBAI API
========================================= */

const GBAI_API_URL = "http://localhost:3000/api";


/* =========================================
   GLOBAL VARIABLES
========================================= */

let transactionId = 100;
let orders = [];
let total = 0;
let salesHistory = [];
let selectedTransactionIndex = null;


/* =========================================
   PRODUCT EMOJIS
========================================= */

const productIcons = {

    Burger: "🍔",
    Fries: "🍟",
    Coke: "🥤",
    Pizza: "🍕",
    Hotdog: "🌭",
    Chicken: "🍗"

};


/* =========================================
   FORMAT MONEY
========================================= */

function formatMoney(amount) {

    return Number(amount).toLocaleString(
        "en-PH",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );

}


/* =========================================
   ADD ITEM
========================================= */

function addItem(name, price) {

    let existingItem = orders.find(
        item => item.name === name
    );


    if (existingItem) {

        existingItem.quantity++;

    } else {

        orders.push({

            name: name,
            price: Number(price),
            quantity: 1

        });

    }


    displayOrders();

    saveOrders();

}


/* =========================================
   INCREASE QUANTITY
========================================= */

function increaseQuantity(index) {

    if (!orders[index]) {
        return;
    }


    orders[index].quantity++;


    displayOrders();

    saveOrders();

}


/* =========================================
   DECREASE QUANTITY
========================================= */

function decreaseQuantity(index) {

    if (!orders[index]) {
        return;
    }


    if (orders[index].quantity > 1) {

        orders[index].quantity--;

    } else {

        orders.splice(index, 1);

    }


    displayOrders();

    saveOrders();

}


/* =========================================
   CLEAR ORDERS
========================================= */

function clearOrders() {

    if (orders.length === 0) {
        return;
    }


    let answer = confirm(
        "Are you sure you want to clear the current order?"
    );


    if (answer) {

        orders = [];

        total = 0;


        const paymentInput =
            document.getElementById("paymentInput");

        if (paymentInput) {
            paymentInput.value = "";
        }


        const changeElement =
            document.getElementById("change");

        if (changeElement) {
            changeElement.textContent = "0";
        }


        displayOrders();

        saveOrders();

    }

}


/* =========================================
   DISPLAY ORDERS
========================================= */

function displayOrders() {

    const orderList =
        document.getElementById("orderList");


    if (!orderList) {
        return;
    }


    orderList.innerHTML = "";

    total = 0;


    /* EMPTY ORDER */

    if (orders.length === 0) {

        orderList.innerHTML = `

            <div class="empty-order">

                <span>🛒</span>

                <p>Your order is empty</p>

                <small>
                    Select a product to start
                </small>

            </div>

        `;

    }


    /* DISPLAY ITEMS */

    for (let i = 0; i < orders.length; i++) {

        let item =
            document.createElement("li");

        item.className = "order-item";


        let subtotal =
            Number(orders[i].price) *
            Number(orders[i].quantity);


        let icon =
            productIcons[orders[i].name] ||
            "🍽️";


        item.innerHTML = `

            <div class="order-item-left">

                <div class="order-item-icon">
                    ${icon}
                </div>

                <div>

                    <div class="order-item-name">
                        ${escapeHTML(orders[i].name)}
                    </div>

                    <div class="order-item-price">

                        ₱${formatMoney(
                            orders[i].price
                        )}

                        each

                    </div>

                </div>

            </div>


            <div class="order-item-right">

                <div class="order-subtotal">

                    ₱${formatMoney(subtotal)}

                </div>


                <div class="quantity-controls">

                    <button
                        onclick="decreaseQuantity(${i})">
                        −
                    </button>


                    <span>
                        ${orders[i].quantity}
                    </span>


                    <button
                        onclick="increaseQuantity(${i})">
                        +
                    </button>

                </div>

            </div>

        `;


        orderList.appendChild(item);


        total += subtotal;

    }


    /* TOTAL */

    const totalElement =
        document.getElementById("total");

    if (totalElement) {

        totalElement.textContent =
            formatMoney(total);

    }


    const orderTotalElement =
        document.getElementById("orderTotal");

    if (orderTotalElement) {

        orderTotalElement.textContent =
            formatMoney(total);

    }


    generateReceipt();

}


/* =========================================
   GENERATE RECEIPT
========================================= */

function generateReceipt() {

    const receipt =
        document.getElementById("receiptText");


    if (!receipt) {
        return;
    }


    if (orders.length === 0) {

        receipt.textContent =
            "No orders yet.";

        return;

    }


    let text =
        "        QUICKBITE POS\n";

    text +=
        "============================\n";


    let now = new Date();


    text +=
        `Date: ${now.toLocaleDateString()}\n`;

    text +=
        `Time: ${now.toLocaleTimeString()}\n`;


    text +=
        "----------------------------\n";


    for (let i = 0; i < orders.length; i++) {

        let subtotal =
            Number(orders[i].price) *
            Number(orders[i].quantity);


        text +=
            `${orders[i].name} x${orders[i].quantity}`;

        text +=
            `       ₱${formatMoney(subtotal)}\n`;

    }


    text +=
        "----------------------------\n";


    text +=
        `TOTAL          ₱${formatMoney(total)}\n`;


    text +=
        "============================\n";


    text +=
        "      Thank you! ❤️\n";


    receipt.textContent = text;

}


/* =========================================
   SAVE ORDERS
========================================= */

function saveOrders() {

    localStorage.setItem(
        "orders",
        JSON.stringify(orders)
    );

}


/* =========================================
   SAVE SALES HISTORY
========================================= */

function saveSalesHistory() {

    localStorage.setItem(
        "salesHistory",
        JSON.stringify(salesHistory)
    );

}


/* =========================================
   SAVE TRANSACTION ID
========================================= */

function saveTransactionId() {

    localStorage.setItem(
        "transactionId",
        transactionId
    );

}


/* =========================================
   PAGE LOAD
========================================= */

window.onload = function () {


    /* LOAD ORDERS */

    let savedOrders =
        localStorage.getItem("orders");


    if (savedOrders) {

        try {

            orders =
                JSON.parse(savedOrders);

        } catch (error) {

            orders = [];

        }

    }


    /* LOAD HISTORY */

    let savedHistory =
        localStorage.getItem("salesHistory");


    if (savedHistory) {

        try {

            salesHistory =
                JSON.parse(savedHistory);

        } catch (error) {

            salesHistory = [];

        }

    }


    /* LOAD TRANSACTION ID */

    transactionId =
        Number(
            localStorage.getItem(
                "transactionId"
            )
        ) || 100;


    saveTransactionId();


    /* DISPLAY */

    displayOrders();

    displayHistory();

    updateDashboard();

    updateCurrentDate();


    /* OPTIONAL:
       Automatically create payment
       method selector if it does not exist.
    */

    setupPaymentMethod();

};


/* =========================================
   PAYMENT METHOD SETUP
========================================= */

function setupPaymentMethod() {

    /*
       If your HTML already contains:

       <input type="radio"
              name="paymentMethod"
              value="cash">

       and

       <input type="radio"
              name="paymentMethod"
              value="gbai">

       this function will leave them alone.
    */


    const existing =
        document.querySelector(
            'input[name="paymentMethod"]'
        );


    if (existing) {
        return;
    }


    const paymentInput =
        document.getElementById(
            "paymentInput"
        );


    if (!paymentInput) {
        return;
    }


    /*
       Automatically create a payment method
       selector above the payment input.
    */

    const wrapper =
        document.createElement("div");


    wrapper.id =
        "quickbitePaymentMethod";


    wrapper.style.marginBottom =
        "12px";


    wrapper.innerHTML = `

        <div style="
            font-weight: 600;
            margin-bottom: 8px;
        ">
            PAYMENT METHOD
        </div>


        <div style="
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        ">

            <label style="
                cursor: pointer;
                padding: 8px 12px;
                border: 1px solid #ccc;
                border-radius: 8px;
            ">

                <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked
                >

                💵 Cash

            </label>


            <label style="
                cursor: pointer;
                padding: 8px 12px;
                border: 1px solid #ccc;
                border-radius: 8px;
            ">

                <input
                    type="radio"
                    name="paymentMethod"
                    value="gbai"
                >

                💳 GBAI Wallet

            </label>

        </div>

    `;


    paymentInput.parentNode.insertBefore(
        wrapper,
        paymentInput
    );

}


/* =========================================
   GET PAYMENT METHOD
========================================= */

function getPaymentMethod() {

    const selected =
        document.querySelector(
            'input[name="paymentMethod"]:checked'
        );


    if (!selected) {

        return "cash";

    }


    return selected.value;

}


/* =========================================
   CHECKOUT
========================================= */

async function checkOut() {


    /* =====================================
       NO ORDER
    ===================================== */

    if (orders.length === 0) {

        alert(
            "Please add a product before checkout."
        );

        return;

    }


    /* =====================================
       PAYMENT METHOD
    ===================================== */

    const paymentMethod =
        getPaymentMethod();


    /* =====================================
       GBAI PAYMENT
    ===================================== */

    if (paymentMethod === "gbai") {

        await processGBAIPayment();

        return;

    }


    /* =====================================
       CASH PAYMENT
    ===================================== */

    processCashPayment();

}


/* =========================================
   CASH PAYMENT
========================================= */

function processCashPayment() {

    const paymentInput =
        document.getElementById(
            "paymentInput"
        );


    const payment =
        Number(
            paymentInput
                ? paymentInput.value
                : 0
        );


    /* INVALID PAYMENT */

    if (
        !Number.isFinite(payment) ||
        payment <= 0
    ) {

        alert(
            "Please enter a valid payment amount."
        );

        return;

    }


    /* INSUFFICIENT */

    if (payment < total) {

        alert(
            "Insufficient payment."
        );

        return;

    }


    /* CHANGE */

    const change =
        payment - total;


    const changeElement =
        document.getElementById(
            "change"
        );


    if (changeElement) {

        changeElement.textContent =
            formatMoney(change);

    }


    /* DATE */

    let now = new Date();


    let dateText =
        `${now.getMonth() + 1}/` +
        `${now.getDate()}/` +
        `${now.getFullYear()}`;


    let timeText =
        `${String(
            now.getHours()
        ).padStart(2, "0")}:` +

        `${String(
            now.getMinutes()
        ).padStart(2, "0")}`;


    /* NEW TRANSACTION */

    transactionId++;


    saveTransactionId();


    /* TRANSACTION */

    let transaction = {

        id: transactionId,

        items:
            JSON.parse(
                JSON.stringify(orders)
            ),

        total: total,

        payment: payment,

        change: change,

        paymentMethod: "Cash",

        gbaiTransactionId: null,

        date: dateText,

        time: timeText

    };


    /* SAVE */

    salesHistory.push(
        transaction
    );


    saveSalesHistory();


    /* DISPLAY HISTORY */

    displayHistory();


    /* UPDATE DASHBOARD */

    updateDashboard();


    /* SHOW SUCCESS */

    alert(

        `SUCCESSFUL!\n\n` +

        `Transaction #${transactionId}\n` +

        `Payment Method: Cash\n` +

        `Total: ₱${formatMoney(total)}\n` +

        `Payment: ₱${formatMoney(payment)}\n` +

        `Change: ₱${formatMoney(change)}`

    );


    /* CLEAR CURRENT ORDER */

    orders = [];


    if (paymentInput) {

        paymentInput.value = "";

    }


    saveOrders();


    /* RESET ORDER */

    displayOrders();


    if (changeElement) {

        changeElement.textContent = "0";

    }


    /* SHOW TRANSACTION */

    selectedTransactionIndex =
        salesHistory.length - 1;


    showTransaction(
        selectedTransactionIndex
    );

}


/* =========================================
   GBAI PAYMENT
========================================= */

async function processGBAIPayment() {


    /*
       GBAI payment does NOT use the cash
       payment amount.

       The exact POS total is sent to
       the GBAI API.
    */


    if (total <= 0) {

        alert(
            "Invalid order total."
        );

        return;

    }


    /* CONFIRM PAYMENT */

    const confirmation =
        confirm(

            `Pay using GBAI Wallet?\n\n` +

            `QuickBite Total:\n` +

            `₱${formatMoney(total)}\n\n` +

            `This will deduct the amount from ` +

            `your GBAI demo wallet.`

        );


    if (!confirmation) {

        return;

    }


    /* DISABLE CHECKOUT BUTTONS WHILE PROCESSING */

    const checkoutButtons =
        document.querySelectorAll(
            '[onclick*="checkOut"]'
        );


    checkoutButtons.forEach(
        button => {

            button.disabled = true;

        }
    );


    try {


        /* =================================
           CALL GBAI API
        ================================= */

        const response =
            await fetch(

                `${GBAI_API_URL}/payment/pay`,

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            amount:
                                Number(total),

                            merchant:
                                "QuickBite POS"

                        })

                }

            );


        /* RESPONSE */

        const data =
            await response.json();


        /* =================================
           PAYMENT FAILED
        ================================= */

        if (!response.ok || !data.success) {

            alert(

                `GBAI PAYMENT FAILED\n\n` +

                `${data.message || "Unable to process GBAI payment."}`

            );

            return;

        }


        /* =================================
           SUCCESS
        ================================= */

        const gbaiTransactionId =
            data.transactionId;


        const remainingBalance =
            Number(
                data.remainingBalance
            );


        /* CHANGE = 0 */

        const change = 0;


        const changeElement =
            document.getElementById(
                "change"
            );


        if (changeElement) {

            changeElement.textContent =
                formatMoney(change);

        }


        /* DATE */

        let now = new Date();


        let dateText =
            `${now.getMonth() + 1}/` +
            `${now.getDate()}/` +
            `${now.getFullYear()}`;


        let timeText =
            `${String(
                now.getHours()
            ).padStart(2, "0")}:` +

            `${String(
                now.getMinutes()
            ).padStart(2, "0")}`;


        /* =================================
           NEW POS TRANSACTION
        ================================= */

        transactionId++;


        saveTransactionId();


        let transaction = {

            id: transactionId,

            items:
                JSON.parse(
                    JSON.stringify(orders)
                ),

            total: total,

            payment: total,

            change: 0,

            paymentMethod:
                "GBAI Wallet",

            gbaiTransactionId:
                gbaiTransactionId,

            date: dateText,

            time: timeText

        };


        /* =================================
           SAVE POS SALES HISTORY
        ================================= */

        salesHistory.push(
            transaction
        );


        saveSalesHistory();


        /* =================================
           DISPLAY HISTORY
        ================================= */

        displayHistory();


        /* =================================
           UPDATE DASHBOARD
        ================================= */

        updateDashboard();


        /* =================================
           SUCCESS MESSAGE
        ================================= */

        alert(

            `GBAI PAYMENT SUCCESSFUL!\n\n` +

            `QuickBite Transaction #${transactionId}\n` +

            `GBAI Transaction #${gbaiTransactionId}\n\n` +

            `Total: ₱${formatMoney(total)}\n` +

            `Payment: GBAI Wallet\n` +

            `Change: ₱0.00\n\n` +

            `Remaining GBAI Balance: ` +

            `₱${formatMoney(remainingBalance)}`

        );


        /* =================================
           CLEAR ORDER
        ================================= */

        orders = [];


        const paymentInput =
            document.getElementById(
                "paymentInput"
            );


        if (paymentInput) {

            paymentInput.value = "";

        }


        saveOrders();


        /* RESET ORDER */

        displayOrders();


        if (changeElement) {

            changeElement.textContent =
                "0";

        }


        /* =================================
           SHOW TRANSACTION
        ================================= */

        selectedTransactionIndex =
            salesHistory.length - 1;


        showTransaction(
            selectedTransactionIndex
        );


    } catch (error) {

        console.error(
            "GBAI payment error:",
            error
        );


        alert(

            "GBAI PAYMENT ERROR\n\n" +

            "Unable to connect to the GBAI API.\n\n" +

            "Make sure your GBAI API is running at:\n" +

            "http://localhost:3000"

        );


    } finally {


        /* ENABLE BUTTONS AGAIN */

        checkoutButtons.forEach(
            button => {

                button.disabled = false;

            }
        );

    }

}


/* =========================================
   DISPLAY HISTORY
========================================= */

function displayHistory(
    filteredHistory = null
) {

    let historyList =
        document.getElementById(
            "historyList"
        );


    if (!historyList) {
        return;
    }


    historyList.innerHTML = "";


    let data =
        filteredHistory ||
        salesHistory;


    /* EMPTY */

    if (data.length === 0) {

        historyList.innerHTML = `

            <li class="history-empty">

                No transactions found.

            </li>

        `;

        return;

    }


    for (
        let i = 0;
        i < data.length;
        i++
    ) {

        let transaction =
            data[i];


        let originalIndex =
            salesHistory.indexOf(
                transaction
            );


        let item =
            document.createElement("li");


        item.className =
            "history-item";


        let paymentIcon =
            transaction.paymentMethod ===
            "GBAI Wallet"
                ? "💳"
                : "🧾";


        item.innerHTML = `

            <div class="history-main">

                <div class="history-icon">

                    ${paymentIcon}

                </div>


                <div>

                    <div class="history-id">

                        Transaction
                        #${transaction.id}

                    </div>


                    <div class="history-date">

                        ${transaction.date}

                        •

                        ${transaction.time}

                    </div>

                </div>

            </div>


            <div>

                <span class="history-total">

                    ₱${formatMoney(
                        transaction.total
                    )}

                </span>


                <span class="history-arrow">

                    →

                </span>

            </div>

        `;


        item.onclick =
            function () {

                showTransaction(
                    originalIndex
                );

            };


        historyList.appendChild(
            item
        );

    }

}


/* =========================================
   SEARCH HISTORY
========================================= */

function searchHistory() {

    let searchInput =
        document.getElementById(
            "historySearch"
        );


    if (!searchInput) {
        return;
    }


    let search =
        searchInput.value
            .toLowerCase()
            .trim();


    if (search === "") {

        displayHistory();

        return;

    }


    let filtered =
        salesHistory.filter(
            transaction => {

                return (

                    String(
                        transaction.id
                    )
                    .includes(search)

                    ||

                    String(
                        transaction.paymentMethod ||
                        ""
                    )
                    .toLowerCase()
                    .includes(search)

                    ||

                    String(
                        transaction.date
                    )
                    .toLowerCase()
                    .includes(search)

                    ||

                    String(
                        transaction.time
                    )
                    .toLowerCase()
                    .includes(search)

                );

            }
        );


    displayHistory(
        filtered
    );

}


/* =========================================
   SHOW TRANSACTION
========================================= */

function showTransaction(index) {

    if (!salesHistory[index]) {

        return;

    }


    selectedTransactionIndex =
        index;


    let transaction =
        salesHistory[index];


    let details = "";


    details +=
        `Transaction #${transaction.id}\n\n`;


    details +=
        "ITEMS\n";


    details +=
        "----------------------------\n";


    for (
        let i = 0;
        i < transaction.items.length;
        i++
    ) {

        let item =
            transaction.items[i];


        let subtotal =
            Number(item.price) *
            Number(item.quantity);


        details +=
            `${item.name} x${item.quantity}`;


        details +=
            `       ₱${formatMoney(subtotal)}\n`;

    }


    details +=
        "\n----------------------------\n";


    details +=
        `Total:   ₱${formatMoney(
            transaction.total
        )}\n`;


    details +=
        `Payment Method: ${
            transaction.paymentMethod ||
            "Cash"
        }\n`;


    if (
        transaction.paymentMethod ===
        "GBAI Wallet"
    ) {

        details +=
            `GBAI Transaction: #${
                transaction.gbaiTransactionId ||
                "N/A"
            }\n`;

    }


    details +=
        `Payment: ₱${formatMoney(
            transaction.payment
        )}\n`;


    details +=
        `Change:  ₱${formatMoney(
            transaction.change
        )}\n`;


    details +=
        `\nDate: ${transaction.date}`;


    details +=
        `\nTime: ${transaction.time}`;


    const detailsElement =
        document.getElementById(
            "transactionDetails"
        );


    if (detailsElement) {

        detailsElement.textContent =
            details;

    }


    /* =====================================
       ADD DELETE BUTTON
    ===================================== */

    let container =
        document.querySelector(
            ".transaction-content"
        );


    if (!container) {
        return;
    }


    let existing =
        document.getElementById(
            "deleteTransactionBtn"
        );


    if (existing) {

        existing.remove();

    }


    let deleteButton =
        document.createElement(
            "button"
        );


    deleteButton.id =
        "deleteTransactionBtn";


    deleteButton.className =
        "delete-transaction-btn";


    deleteButton.textContent =
        "🗑 Delete Transaction";


    deleteButton.onclick =
        function () {

            deleteTransaction(
                index
            );

        };


    container.appendChild(
        deleteButton
    );

}


/* =========================================
   DELETE TRANSACTION
========================================= */

function deleteTransaction(index) {

    if (!salesHistory[index]) {

        return;

    }


    let answer =
        confirm(

            `Delete transaction #` +

            `${salesHistory[index].id}?`

        );


    if (!answer) {

        return;

    }


    salesHistory.splice(
        index,
        1
    );


    saveSalesHistory();


    selectedTransactionIndex =
        null;


    const detailsElement =
        document.getElementById(
            "transactionDetails"
        );


    if (detailsElement) {

        detailsElement.textContent =
            "Select a transaction from the sales history.";

    }


    let button =
        document.getElementById(
            "deleteTransactionBtn"
        );


    if (button) {

        button.remove();

    }


    displayHistory();


    updateDashboard();

}


/* =========================================
   DAILY SALES
========================================= */

function updateDailySales() {

    let today =
        new Date();


    let todayText =
        `${today.getMonth() + 1}/` +

        `${today.getDate()}/` +

        `${today.getFullYear()}`;


    let totalSales = 0;


    for (
        let i = 0;
        i < salesHistory.length;
        i++
    ) {

        if (
            salesHistory[i].date ===
            todayText
        ) {

            totalSales +=
                Number(
                    salesHistory[i].total
                );

        }

    }


    const element =
        document.getElementById(
            "dailySales"
        );


    if (element) {

        element.textContent =
            formatMoney(totalSales);

    }

}


/* =========================================
   TRANSACTION COUNT
========================================= */

function updateTransactionCount() {

    const element =
        document.getElementById(
            "totalTransactions"
        );


    if (element) {

        element.textContent =
            salesHistory.length;

    }

}


/* =========================================
   PRODUCTS SOLD
========================================= */

function updateProductsSold() {

    let products = 0;


    for (
        let i = 0;
        i < salesHistory.length;
        i++
    ) {

        let transaction =
            salesHistory[i];


        for (
            let j = 0;
            j < transaction.items.length;
            j++
        ) {

            products +=
                Number(
                    transaction.items[j]
                        .quantity
                );

        }

    }


    const element =
        document.getElementById(
            "productsSold"
        );


    if (element) {

        element.textContent =
            products;

    }

}


/* =========================================
   TOP PRODUCT
========================================= */

function updateTopProduct() {

    let productCount = {};


    for (
        let i = 0;
        i < salesHistory.length;
        i++
    ) {

        let transaction =
            salesHistory[i];


        for (
            let j = 0;
            j < transaction.items.length;
            j++
        ) {

            let item =
                transaction.items[j];


            if (
                productCount[item.name]
            ) {

                productCount[item.name]
                    += Number(
                        item.quantity
                    );

            } else {

                productCount[item.name]
                    = Number(
                        item.quantity
                    );

            }

        }

    }


    let topProduct = "—";

    let highestSold = 0;


    for (
        let product in productCount
    ) {

        if (
            productCount[product]
            > highestSold
        ) {

            highestSold =
                productCount[product];


            topProduct =
                product;

        }

    }


    const element =
        document.getElementById(
            "topProduct"
        );


    if (element) {

        element.textContent =
            topProduct;

    }

}


/* =========================================
   DASHBOARD
========================================= */

function updateDashboard() {

    updateDailySales();

    updateTransactionCount();

    updateProductsSold();

    updateTopProduct();

}


/* =========================================
   PRINT CURRENT RECEIPT
========================================= */

function printReceipt() {

    let receiptElement =
        document.getElementById(
            "receiptText"
        );


    if (!receiptElement) {

        alert(
            "Receipt area not found."
        );

        return;

    }


    let receipt =
        receiptElement.textContent;


    if (
        !receipt ||
        receipt === "No orders yet."
    ) {

        alert(
            "There is no receipt to print."
        );

        return;

    }


    let printWindow =
        window.open(
            "",
            "_blank",
            "width=400,height=600"
        );


    if (!printWindow) {

        alert(
            "Please allow pop-ups to print the receipt."
        );

        return;

    }


    printWindow.document.write(`

        <!DOCTYPE html>

        <html>

        <head>

            <title>
                QuickBite Receipt
            </title>


            <style>

                body {

                    font-family:
                        "Courier New",
                        monospace;

                    padding: 30px;

                    text-align: center;

                }


                pre {

                    text-align: left;

                    white-space:
                        pre-wrap;

                    line-height: 1.6;

                }


                h2 {

                    letter-spacing:
                        3px;

                }


                @media print {

                    body {

                        padding: 10px;

                    }

                }

            </style>

        </head>


        <body>

            <h2>
                🍔 QUICKBITE
            </h2>

            <p>
                POINT OF SALE
            </p>

            <hr>

            <pre>
${escapeHTML(receipt)}
            </pre>

        </body>

        </html>

    `);


    printWindow.document.close();


    printWindow.focus();


    setTimeout(
        function () {

            printWindow.print();

            printWindow.close();

        },
        300
    );

}


/* =========================================
   PRINT SELECTED TRANSACTION
========================================= */

function printTransaction() {

    if (
        selectedTransactionIndex === null
    ) {

        alert(
            "Please select a transaction first."
        );

        return;

    }


    let transaction =
        salesHistory[
            selectedTransactionIndex
        ];


    if (!transaction) {

        return;

    }


    let text =
        "        QUICKBITE\n";


    text +=
        "============================\n";


    text +=
        `Transaction #${transaction.id}\n`;


    text +=
        `${transaction.date} ${transaction.time}\n`;


    text +=
        "----------------------------\n";


    for (
        let i = 0;
        i < transaction.items.length;
        i++
    ) {

        let item =
            transaction.items[i];


        let subtotal =
            Number(item.price) *
            Number(item.quantity);


        text +=
            `${item.name} x${item.quantity}`;


        text +=
            `       ₱${formatMoney(subtotal)}\n`;

    }


    text +=
        "----------------------------\n";


    text +=
        `TOTAL     ₱${formatMoney(
            transaction.total
        )}\n`;


    text +=
        `PAYMENT METHOD: ${
            transaction.paymentMethod ||
            "Cash"
        }\n`;


    if (
        transaction.paymentMethod ===
        "GBAI Wallet"
    ) {

        text +=
            `GBAI TXN #${
                transaction.gbaiTransactionId ||
                "N/A"
            }\n`;

    }


    text +=
        `PAYMENT   ₱${formatMoney(
            transaction.payment
        )}\n`;


    text +=
        `CHANGE    ₱${formatMoney(
            transaction.change
        )}\n`;


    text +=
        "============================\n";


    text +=
        "       Thank you! ❤️\n";


    let printWindow =
        window.open(
            "",
            "_blank",
            "width=400,height=600"
        );


    if (!printWindow) {

        alert(
            "Please allow pop-ups to print the receipt."
        );

        return;

    }


    printWindow.document.write(`

        <html>

        <head>

            <title>
                Transaction #${transaction.id}
            </title>


            <style>

                body {

                    font-family:
                        "Courier New",
                        monospace;

                    padding: 30px;

                }


                pre {

                    white-space:
                        pre-wrap;

                    line-height: 1.6;

                }

            </style>

        </head>


        <body>

            <pre>
${escapeHTML(text)}
            </pre>

        </body>

        </html>

    `);


    printWindow.document.close();


    printWindow.focus();


    setTimeout(
        function () {

            printWindow.print();

            printWindow.close();

        },
        300
    );

}


/* =========================================
   CURRENT DATE
========================================= */

function updateCurrentDate() {

    let date =
        new Date();


    const element =
        document.getElementById(
            "currentDate"
        );


    if (!element) {
        return;
    }


    element.textContent =
        date.toLocaleDateString(
            "en-PH",
            {

                weekday: "short",

                month: "short",

                day: "numeric",

                year: "numeric"

            }
        );

}


/* =========================================
   MOBILE SIDEBAR
========================================= */

function toggleSidebar() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );


    if (sidebar) {

        sidebar.classList.toggle(
            "show"
        );

    }

}


/* =========================================
   SECURITY HELPER
========================================= */

function escapeHTML(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}

