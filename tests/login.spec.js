const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { readCsv } = require('../utils/csvUtils');

const loginRecords = readCsv('loginData.csv');

test.describe('Login Module @smoke @regression', () => {
    for (const record of loginRecords) {
        test(`Login test for user: ${record.username || 'empty'} - expected: ${record.expected}`, async ({ page }) => {
            const loginPage = new LoginPage(page);
            const inventoryPage = new InventoryPage(page);

            await loginPage.navigate();
            await loginPage.login(record.username, record.password);

            if (record.expected === 'success') {
                const title = await inventoryPage.getTitle();
                expect(title).toBe('Products');
            } else {
                const errorMessage = await loginPage.getErrorMessage();
                expect(errorMessage).toContain(record.expected);
            }
        });
    }
});
