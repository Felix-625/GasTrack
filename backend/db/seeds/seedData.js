/**
 * Seed data definitions for GasTrack.
 * Real store accounts and LPG product catalog.
 */
module.exports = {
  users: [
    {
      username: 'Fernando',
      plainPassword: 'fernando@owner',
      role: 'owner',
      fullName: 'Fernando Dela Cruz',
    },
    {
      username: 'Liezel',
      plainPassword: 'liezel@staff',
      role: 'staff',
      fullName: 'Liezel Pinoy',
    },
    {
      username: 'Carlo',
      plainPassword: 'carlo@rider',
      role: 'rider',
      fullName: 'Carlo Santos',
    },
    {
      username: 'juan',
      plainPassword: 'juan@customer',
      role: 'customer',
      fullName: 'Juan Dela Cruz',
      customerDetails: {
        contactNumber: '09171234567',
        address: '123 Rizal St, Barangay Poblacion',
      },
    },
  ],
  walkInCustomer: {
    fullName: 'Walk-in Store Customer',
    contactNumber: '09181112222',
    address: 'Store Walk-in / Over-the-counter',
  },
  products: [
    {
      brand: 'TOWNGAZ',
      size: '11kg',
      price: 1335.00,
      depositPrice: 1400.00,
      minStock: 5,
      fullQty: 20,
      emptyQty: 10,
    },
    {
      brand: 'M - GAZ',
      size: '11kg',
      price: 1320.00,
      depositPrice: 1350.00,
      minStock: 5,
      fullQty: 20,
      emptyQty: 10,
    },
    {
      brand: 'ISLAND',
      size: '11kg',
      price: 1390.00,
      depositPrice: 1450.00,
      minStock: 5,
      fullQty: 15,
      emptyQty: 8,
    },
    {
      brand: 'GASUL',
      size: '11kg',
      price: 1455.00,
      depositPrice: 1700.00,
      minStock: 5,
      fullQty: 25,
      emptyQty: 12,
    },
    {
      brand: 'SALES',
      size: '11kg',
      price: 1350.00,
      depositPrice: 1300.00,
      minStock: 5,
      fullQty: 15,
      emptyQty: 5,
    },
    {
      brand: 'PETRON GASUL (Gasulet)',
      size: '2.5kg',
      price: 480.00,
      depositPrice: 800.00,
      minStock: 5,
      fullQty: 15,
      emptyQty: 5,
    },
  ],
};
