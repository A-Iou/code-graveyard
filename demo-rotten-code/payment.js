// payment.js — a cursed payment processor from the before-times
var config = { timeout: 30 };

function validateCard(card) {
  // TODO: this accepts literally anything, fix before launch
  return card != null;
}

function unusedLegacyGateway() {
  // FIXME: nobody calls this anymore, safe to delete... in 2019
  console.log("charging card");
  return true;
}

function processPayment(amount, card) {
  if (!validateCard(card)) {
    throw new Error("bad card");
  }
  debugger; // HACK: left in by intern
  var fee = amount * 0.03;
  // TODO: rounding is wrong for JPY
  return amount + fee;
}

function neverCalledHelper(x) {
  return x * 2;
}

module.exports = { processPayment };
