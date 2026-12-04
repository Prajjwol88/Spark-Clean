const test = require('node:test');
const assert = require('node:assert/strict');
const clsClient = require('../classes/clsClient');

// Valid test data used as a starting point
const validClient = {
    fullName: 'Ram Sharma',
    email: 'ram@example.com',
    address: 'Test Street 10',
    postcode: '2300'
};

// Check whether the middle layer accepts or rejects input
function checkField(field, value, expected) {
    const data = { ...validClient, [field]: value };
    const result = clsClient.fromForm(data);

    assert.equal(!result.error, expected);
}

// String boundary tests
const fields = [
    { name: 'fullName', max: 100 },
    { name: 'address', max: 500 },
    { name: 'postcode', max: 20 }
];

for (const field of fields) {
    const cases = [
        ['Extreme Min', null, false],
        ['Min - 1', '', false],
        ['Min', 'A', true],
        ['Min + 1', 'AA', true],
        ['Max - 1', 'A'.repeat(field.max - 1), true],
        ['Max', 'A'.repeat(field.max), true],
        ['Max + 1', 'A'.repeat(field.max + 1), false],
        ['Mid', 'A'.repeat(field.max / 2), true],
        ['Extreme Max', 'A'.repeat(1000), false],
        ['Invalid Data Type', 123, false],
        ['Whitespace Only', '   ', false]
    ];

    for (const [label, value, expected] of cases) {
        test(`${field.name}: ${label}`, () => {
            checkField(field.name, value, expected);
        });
    }
}

// Email boundary and format tests
const emailCases = [
    ['Extreme Min', null, false],
    ['Min - 1', 'a@bc', false],
    ['Min', 'a@b.c', true],
    ['Min + 1', 'ab@b.c', true],
    ['Max - 1', 'a'.repeat(244) + '@b.co', true],
    ['Max', 'a'.repeat(245) + '@b.co', true],
    ['Max + 1', 'a'.repeat(246) + '@b.co', false],
    ['Mid', 'a'.repeat(120) + '@b.co', true],
    ['Extreme Max', 'a'.repeat(995) + '@b.co', false],
    ['Invalid Data Type', 123, false],
    ['Missing @', 'ram123', false],
    ['Empty Email', '', false],
    ['Contains Spaces', 'ram @example.com', false]
];

for (const [label, value, expected] of emailCases) {
    test(`Email: ${label}`, () => {
        checkField('email', value, expected);
    });
}

// Verify client property mapping
test('Client properties are mapped correctly', () => {
    const client = new clsClient();

    client.loadFromRow({
        ClientNo: 1,
        FullName: 'Ram Sharma',
        Email: 'ram@example.com',
        Address: 'Test Street 10',
        Postcode: '2300',
        DateRegistered: '2026-12-04',
        Active: 1
    });

    assert.equal(client.ClientNo, 1);
    assert.equal(client.FullName, 'Ram Sharma');
    assert.equal(client.Email, 'ram@example.com');
    assert.equal(client.Address, 'Test Street 10');
    assert.equal(client.Postcode, '2300');
    assert.equal(client.DateRegistered, '2026-12-04');
    assert.equal(client.Active, true);
});

test('Inactive status is mapped correctly', () => {
    const client = new clsClient();
    client.loadFromRow({ Active: 0 });
    assert.equal(client.Active, false);
});