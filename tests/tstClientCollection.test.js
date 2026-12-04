const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const clsClient = require('../classes/clsClient');
const clsClientCollection = require('../classes/clsClientCollection');

// Create a unique temporary client for testing
async function withTestClient(action) {
    const collection = new clsClientCollection();
    const client = new clsClient();

    client.FullName = 'Test Client ' + randomUUID();
    client.Email = randomUUID() + '@example.com';
    client.Address = 'Test Street 10';
    client.Postcode = '2300';

    collection.ThisClient = client;
    const id = await collection.Add();

    try {
        await action(collection, id, client);
    } finally {
        // Remove only the temporary test record
        collection.ThisClient.ClientNo = id;
        await collection.DeletePermanently();
    }
}

// Test 1: Create collection instance
test('Collection Instance', () => {
    assert.ok(new clsClientCollection());
});

// Test 2: Count property
test('Count Property', () => {
    const collection = new clsClientCollection();
    collection.ClientList = [new clsClient()];
    assert.equal(collection.Count, 1);
});

// Test 3: List clients
test('List Clients', async () => {
    const collection = new clsClientCollection();
    await collection.LoadAll();

    assert.ok(Array.isArray(collection.ClientList));
    assert.equal(collection.Count, collection.ClientList.length);
});

// Test 4: Add client
test('Add Client', async () => {
    await withTestClient(async (collection, id, client) => {
        assert.ok(id > 0);

        await collection.LoadAll();

        const found = collection.ClientList.find(
            c => c.ClientNo === id
        );

        assert.ok(found);
        assert.equal(found.Email, client.Email);
        assert.equal(found.Active, true);
    });
});

// Test 5: Filter by name
test('Filter Client by Name', async () => {
    await withTestClient(async (collection, id, client) => {
        await collection.FilterByName(client.FullName);

        assert.equal(collection.Count, 1);
        assert.equal(collection.ClientList[0].ClientNo, id);
    });
});

// Test 6: Filter with no matching results
test('Filter No Results', async () => {
    const collection = new clsClientCollection();

    await collection.FilterByName(randomUUID());

    assert.equal(collection.Count, 0);
});

// Test 7: Update client
test('Update Client', async () => {
    await withTestClient(async (collection, id) => {
        collection.ThisClient.FullName = 'Updated Client';

        assert.equal(await collection.Update(), true);

        await collection.LoadAll();

        const found = collection.ClientList.find(
            c => c.ClientNo === id
        );

        assert.equal(found.FullName, 'Updated Client');
    });
});

// Test 8: Deactivate client
test('Deactivate Client', async () => {
    await withTestClient(async (collection, id) => {
        assert.equal(await collection.Delete(), true);

        await collection.LoadAll();

        const found = collection.ClientList.find(
            c => c.ClientNo === id
        );

        assert.equal(found.Active, false);
    });
});

// Test 9: Reactivate client
test('Reactivate Client', async () => {
    await withTestClient(async (collection, id) => {
        await collection.SetActive(false);
        assert.equal(await collection.SetActive(true), true);

        await collection.LoadAll();

        const found = collection.ClientList.find(
            c => c.ClientNo === id
        );

        assert.equal(found.Active, true);
    });
});

// Test 10: Permanently delete client
test('Permanently Delete Client', async () => {
    await withTestClient(async (collection, id) => {
        assert.equal(
            await collection.DeletePermanently(), true
        );

        await collection.LoadAll();

        assert.equal(
            collection.ClientList.some(c => c.ClientNo === id),
            false
        );
    });
});