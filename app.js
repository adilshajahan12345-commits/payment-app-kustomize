const http = require('http');

function calculatePayment(amount, charge) {
    return amount + charge;
}

if (require.main === module) {
    const server = http.createServer((req, res) => {
        res.end('Welcome to Payment App! Total: ' +
            calculatePayment(100, 10));
    });

    server.listen(3000, '0.0.0.0');
}

module.exports = calculatePayment;
