'use strict';

// Tez bildirishnomasini o'qish — toza mantiq. Ishga tushirish: npm test.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseTezNotification, toQuickEntryText } = require('../dist/ingest/tez-notification');

const BEELINE = '💸 4 000.00 uzs\nBeeline\n+998900000000\nBalans 7 778.00 uzs 🎁 Keshbek 40.00 uzs';
const UMS = '💸 4 000.00 uzs\nUMS\n+998900000000\nBalans 2 838.00 uzs 🎁 Keshbek 40.00 uzs';

test("to'lov: summa, oluvchi, balans, keshbek", () => {
  assert.deepEqual(parseTezNotification(BEELINE), {
    kind: 'expense', amount: 4000, currency: 'UZS', merchant: 'Beeline', balance: 7778, cashback: 40,
  });
  assert.equal(parseTezNotification(UMS).merchant, 'UMS');
  assert.equal(parseTezNotification(UMS).balance, 2838);
});

test("balans va keshbek to'lov summasi deb olinmaydi", () => {
  assert.equal(parseTezNotification('Balans 7 778.00 uzs 🎁 Keshbek 40.00 uzs'), null);
});

test("telefon raqami oluvchi bo'lmaydi; oluvchi yo'q bo'lsa 'Tez'", () => {
  assert.equal(parseTezNotification('💸 12 500.00 uzs\n+998900000000').merchant, 'Tez');
});

test('katta summa va bo\'sh joysiz yozuv', () => {
  assert.equal(parseTezNotification('💸 1 250 000.00 uzs\nKorzinka').amount, 1250000);
  assert.equal(parseTezNotification('💸 15000 uzs\nYandex Go').amount, 15000);
});

test('daromad: + belgisi yoki kirim so\'zi', () => {
  assert.equal(parseTezNotification('+ 200 000.00 uzs\nKartaga\nBalans 210 000.00 uzs').kind, 'income');
  assert.equal(parseTezNotification('Hisob to\'ldirildi\n50 000.00 uzs').kind, 'income');
});

test('tanilmagan matn → null', () => {
  assert.equal(parseTezNotification(''), null);
  assert.equal(parseTezNotification('Yangi aksiya! Keshbek 5%'), null);
});

test('tezkor kiritish matni', () => {
  assert.equal(toQuickEntryText(parseTezNotification(BEELINE)), '4000 Beeline');
  assert.equal(toQuickEntryText(parseTezNotification('+ 200 000.00 uzs\nKartaga')), '+200000 Kartaga');
});
