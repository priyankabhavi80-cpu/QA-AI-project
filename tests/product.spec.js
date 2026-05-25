const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CartPage } = require('../pages/CartPage');
const { readCsv } = require('../utils/csvUtils');

const productRecords = readCsv('productData.csv');

test.describe('Product Module @sanity @regression', () => {
    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
        await loginPage.login('standard_user', 'secret_sauce');
    });

    test('Verify product visibility and sorting', async ({ page }) => {
        const inventoryPage = new InventoryPage(page);
        
        // Sorting validation
        await inventoryPage.sortProducts('za');
        const firstItemDesc = await inventoryPage.getFirstItemName();
        expect(firstItemDesc).toBe('Test.allTheThings() T-Shirt (Red)');
    });

    test('Add and remove product to/from cart', async ({ page }) => {
        const inventoryPage = new InventoryPage(page);
        const cartPage = new CartPage(page);

        const testProduct = productRecords[0].productName; // Sauce Labs Backpack

        // Add to cart
        await inventoryPage.addProductToCart(testProduct);
        let badgeCount = await inventoryPage.getCartBadgeCount();
        expect(badgeCount).toBe('1');

        // Verify in Cart
        await inventoryPage.goToCart();
        const isVisible = await cartPage.isProductInCart(testProduct);
        expect(isVisible).toBeTruthy();

        // Remove from cart (go back and remove)
        await cartPage.continueShoppingButton.click();
        await inventoryPage.removeProductFromCart(testProduct);
        badgeCount = await inventoryPage.getCartBadgeCount();
        expect(badgeCount).toBe('0');
    });
});
