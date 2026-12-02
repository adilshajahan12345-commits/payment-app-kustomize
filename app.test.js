const assert = require('assert');
const calculatePayment = require('./app');

assert.strictEqual(calculatePayment(100, 10), 110);
assert.strictEqual(calculatePayment(200, 20), 220);
assert.strictEqual(calculatePayment(50, 0), 50);

console.log('All tests passed!');
