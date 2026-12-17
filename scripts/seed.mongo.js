/**
 * Seed script for resto-api.
 *
 * Usage:
 *   npm run seed
 *
 * Reads MONGO_URI from `.env` (defaults to mongodb://127.0.0.1:27017/resto_db).
 * Idempotent: uses deterministic ObjectIds + upserts, so re-running it will
 * not duplicate records. Does NOT drop any collection.
 *
 * Seeded users (bcryptjs, cost 10, hashes generated at seed time):
 *   admin@resto.local    / admin-pass       (admin)
 *   manager@resto.local  / manager-pass     (manager)
 *   alice@resto.local    / waiter-pass      (waiter)
 *   bob@resto.local      / waiter-pass      (waiter)
 *   chef@resto.local     / chef-pass        (chef)
 *   customer@resto.local / customer-pass    (customer)
 */

/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('path');
try {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
} catch (_) {
  // dotenv is optional for this script
}
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/resto_db';

const { ObjectId } = mongoose.Types;
const now = new Date();
const oid = (hex) => new ObjectId(hex);

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log(`[seed] connected to ${MONGO_URI}`);

  const db = mongoose.connection.db;

  // ----- Users --------------------------------------------------------------

  const userIds = {
    admin:    oid('66aaaaaaaaaaaaaaaaaaaaa1'),
    manager:  oid('66aaaaaaaaaaaaaaaaaaaaa2'),
    alice:    oid('66aaaaaaaaaaaaaaaaaaaaa3'),
    bob:      oid('66aaaaaaaaaaaaaaaaaaaaa4'),
    chef:     oid('66aaaaaaaaaaaaaaaaaaaaa5'),
    customer: oid('66aaaaaaaaaaaaaaaaaaaaa6'),
  };
  const hash = (pwd) => bcrypt.hashSync(pwd, 10);

  const users = [
    { _id: userIds.admin,    email: 'admin@resto.local',    fullName: 'Ada Admin',      passwordHash: hash('admin-pass'),    roleId: 'admin',    active: true },
    { _id: userIds.manager,  email: 'manager@resto.local',  fullName: 'Mustafa Manager', passwordHash: hash('manager-pass'),  roleId: 'manager',  active: true },
    { _id: userIds.alice,    email: 'alice@resto.local',    fullName: 'Alice Waiter',   passwordHash: hash('waiter-pass'),   roleId: 'waiter',   active: true },
    { _id: userIds.bob,      email: 'bob@resto.local',      fullName: 'Bob Waiter',     passwordHash: hash('waiter-pass'),   roleId: 'waiter',   active: true },
    { _id: userIds.chef,     email: 'chef@resto.local',     fullName: 'Chen Chef',      passwordHash: hash('chef-pass'),     roleId: 'chef',     active: true },
    { _id: userIds.customer, email: 'customer@resto.local', fullName: 'Celia Customer', passwordHash: hash('customer-pass'), roleId: 'customer', active: true },
  ];
  for (const u of users) {
    await db.collection('users').updateOne(
      { _id: u._id },
      { $set: { ...u, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  }

  // ----- Categories ---------------------------------------------------------

  const catIds = {
    starters: oid('66bbbbbbbbbbbbbbbbbbbbb1'),
    mains:    oid('66bbbbbbbbbbbbbbbbbbbbb2'),
    desserts: oid('66bbbbbbbbbbbbbbbbbbbbb3'),
    drinks:   oid('66bbbbbbbbbbbbbbbbbbbbb4'),
  };
  const categories = [
    { _id: catIds.starters, name: 'Starters', sortOrder: 1, active: true },
    { _id: catIds.mains,    name: 'Mains',    sortOrder: 2, active: true },
    { _id: catIds.desserts, name: 'Desserts', sortOrder: 3, active: true },
    { _id: catIds.drinks,   name: 'Drinks',   sortOrder: 4, active: true },
  ];
  for (const c of categories) {
    await db.collection('categories').updateOne(
      { _id: c._id },
      { $set: { ...c, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  }

  // ----- Menu items --------------------------------------------------------

  const menuIds = {
    bruschetta:    oid('66ccccccccccccccccccccc1'),
    calamari:      oid('66ccccccccccccccccccccc2'),
    spaghetti:     oid('66ccccccccccccccccccccc3'),
    ribeye:        oid('66ccccccccccccccccccccc4'),
    tiramisu:      oid('66ccccccccccccccccccccc5'),
    gelato:        oid('66ccccccccccccccccccccc6'),
    cola:          oid('66ccccccccccccccccccccc7'),
    wine:          oid('66ccccccccccccccccccccc8'),
    retiredSoup:   oid('66ccccccccccccccccccccc9'),
    priceyDotItem: oid('66ccccccccccccccccccccca'),
  };
  const menuItems = [
    { _id: menuIds.bruschetta,    name: 'Bruschetta',             categoryId: catIds.starters, price: 8.5,  available: true,  allergens: ['gluten'],             prepTimeMinutes: 8,  isDeleted: false },
    { _id: menuIds.calamari,      name: 'Calamari Fritti',        categoryId: catIds.starters, price: 11.0, available: true,  allergens: ['gluten','shellfish'], prepTimeMinutes: 12, isDeleted: false },
    { _id: menuIds.spaghetti,     name: 'Spaghetti Bolognese',    categoryId: catIds.mains,    price: 14.5, available: true,  allergens: ['gluten'],             prepTimeMinutes: 18, isDeleted: false },
    { _id: menuIds.ribeye,        name: 'Ribeye Steak',           categoryId: catIds.mains,    price: 28.0, available: true,  allergens: [],                     prepTimeMinutes: 22, isDeleted: false },
    { _id: menuIds.tiramisu,      name: 'Tiramisu',               categoryId: catIds.desserts, price: 7.5,  available: true,  allergens: ['egg','dairy'],        prepTimeMinutes: 5,  isDeleted: false },
    { _id: menuIds.gelato,        name: 'Gelato (scoop)',         categoryId: catIds.desserts, price: 4.0,  available: true,  allergens: ['dairy'],              prepTimeMinutes: 2,  isDeleted: false },
    { _id: menuIds.cola,          name: 'Cola',                   categoryId: catIds.drinks,   price: 3.5,  available: true,  allergens: [],                     prepTimeMinutes: 1,  isDeleted: false },
    { _id: menuIds.wine,          name: 'House Red Wine',         categoryId: catIds.drinks,   price: 9.0,  available: true,  allergens: ['sulfites'],           prepTimeMinutes: 1,  isDeleted: false },
    // Intentionally soft-deleted — must NOT appear to customers.
    { _id: menuIds.retiredSoup,   name: 'Retired Minestrone',     categoryId: catIds.starters, price: 6.0,  available: false, allergens: ['gluten'],             prepTimeMinutes: 10, isDeleted: true  },
    // Name contains regex metacharacters, lets you demo escapeRegex safety.
    { _id: menuIds.priceyDotItem, name: "Chef's S.p.e.c.i.a.l.", categoryId: catIds.mains,    price: 39.9, available: true,  allergens: [],                     prepTimeMinutes: 20, isDeleted: false },
  ];
  for (const m of menuItems) {
    await db.collection('menu_items').updateOne(
      { _id: m._id },
      { $set: { ...m, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  }

  // ----- Tables -------------------------------------------------------------

  const tableIds = {
    t1: oid('66dddddddddddddddddddddd1'),
    t2: oid('66dddddddddddddddddddddd2'),
    t3: oid('66dddddddddddddddddddddd3'),
    t4: oid('66dddddddddddddddddddddd4'),
    t5: oid('66dddddddddddddddddddddd5'),
  };
  const tables = [
    { _id: tableIds.t1, number: 1, capacity: 2, floor: 'main',    status: 'free' },
    { _id: tableIds.t2, number: 2, capacity: 4, floor: 'main',    status: 'occupied' },
    { _id: tableIds.t3, number: 3, capacity: 4, floor: 'main',    status: 'free' },
    { _id: tableIds.t4, number: 4, capacity: 6, floor: 'terrace', status: 'reserved' },
    { _id: tableIds.t5, number: 5, capacity: 8, floor: 'terrace', status: 'free' },
  ];
  for (const t of tables) {
    await db.collection('tables').updateOne(
      { _id: t._id },
      { $set: { ...t, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  }

  // ----- Reservations ------------------------------------------------------
  // Two back-to-back reservations on table 4 — 19:00-20:00 and 20:00-21:00.
  // With a correct exclusive-end overlap check, inserting a new 20:00-20:30
  // reservation must be rejected, but these two existing ones must coexist.

  const atLocal = (hour, minute) => {
    const d = new Date();
    d.setHours(hour, minute, 0, 0);
    return d;
  };
  const reservationIds = {
    r1: oid('66eeeeeeeeeeeeeeeeeeeeee1'),
    r2: oid('66eeeeeeeeeeeeeeeeeeeeee2'),
    r3: oid('66eeeeeeeeeeeeeeeeeeeeee3'),
  };
  const reservations = [
    { _id: reservationIds.r1, customerId: userIds.customer, tableId: tableIds.t4,
      partySize: 4, startAt: atLocal(19, 0), endAt: atLocal(20, 0),
      status: 'confirmed', note: 'Window seat please' },
    { _id: reservationIds.r2, customerId: userIds.customer, tableId: tableIds.t4,
      partySize: 2, startAt: atLocal(20, 0), endAt: atLocal(21, 0),
      status: 'confirmed', note: 'Back-to-back with r1' },
    { _id: reservationIds.r3, customerId: userIds.customer, tableId: tableIds.t5,
      partySize: 6, startAt: atLocal(21, 30), endAt: atLocal(23, 0),
      status: 'pending', note: null },
  ];
  for (const r of reservations) {
    await db.collection('reservations').updateOne(
      { _id: r._id },
      { $set: { ...r, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  }

  // ----- Orders & bills ----------------------------------------------------

  const orderIds = {
    o1: oid('66ffffffffffffffffffffff1'),
    o2: oid('66ffffffffffffffffffffff2'),
    o3: oid('66ffffffffffffffffffffff3'),
  };
  const orders = [
    {
      _id: orderIds.o1,
      tableId: tableIds.t2, waiterId: userIds.alice,
      items: [
        { menuItemId: menuIds.spaghetti, name: 'Spaghetti Bolognese', unitPrice: 14.5, quantity: 3, note: null },
        { menuItemId: menuIds.cola,      name: 'Cola',                unitPrice: 3.5,  quantity: 2, note: null },
      ],
      discountPercent: 10, taxRate: 0.08, tip: 5,
      subtotal: 50.5, total: 60.09, status: 'closed', closedAt: now,
    },
    {
      _id: orderIds.o2,
      tableId: tableIds.t3, waiterId: userIds.bob,
      items: [
        { menuItemId: menuIds.ribeye, name: 'Ribeye Steak',   unitPrice: 28.0, quantity: 1, note: 'Medium rare' },
        { menuItemId: menuIds.wine,   name: 'House Red Wine', unitPrice: 9.0,  quantity: 2, note: null },
      ],
      discountPercent: 0, taxRate: 0.08, tip: 0,
      subtotal: 46.0, total: 49.68, status: 'served', closedAt: null,
    },
    {
      _id: orderIds.o3,
      tableId: tableIds.t2, waiterId: userIds.alice,
      items: [
        { menuItemId: menuIds.spaghetti, name: 'Spaghetti Bolognese', unitPrice: 14.5, quantity: 5, note: null },
        { menuItemId: menuIds.tiramisu,  name: 'Tiramisu',            unitPrice: 7.5,  quantity: 2, note: null },
      ],
      discountPercent: 0, taxRate: 0.08, tip: 4,
      subtotal: 87.5, total: 98.5, status: 'closed', closedAt: now,
    },
  ];
  for (const o of orders) {
    await db.collection('orders').updateOne(
      { _id: o._id },
      { $set: { ...o, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  }

  const bills = [
    { _id: oid('66aaaabbbbccccddddeeeefff1'), orderId: orderIds.o1, amount: 60.09, tip: 5, method: 'card', paid: true },
    { _id: oid('66aaaabbbbccccddddeeeefff3'), orderId: orderIds.o3, amount: 98.5,  tip: 4, method: 'cash', paid: true },
  ];
  for (const b of bills) {
    await db.collection('bills').updateOne(
      { _id: b._id },
      { $set: { ...b, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  }

  console.log('[seed] done', {
    users: users.length,
    categories: categories.length,
    menu_items: menuItems.length,
    tables: tables.length,
    reservations: reservations.length,
    orders: orders.length,
    bills: bills.length,
  });

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('[seed] failed', err);
  process.exit(1);
});
