const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { readCsv } = require('../utils/csvUtils');

const checkoutRecords = readCsv('checkoutData.csv');

test.describe('Checkout Module @smoke @regression', () => {
    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        const inventoryPage = new InventoryPage(page);

        await loginPage.navigate();
        await loginPage.login('standard_user', 'secret_sauce');
        
        // Add item to cart and go to cart to start checkout
        await inventoryPage.addProductToCart('Sauce Labs Backpack');
        await inventoryPage.goToCart();
    });

    test('Complete checkout process successfully', async ({ page }) => {
        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);

        await cartPage.proceedToCheckout();

        const user = checkoutRecords[0];
        await checkoutPage.fillUserInfo(user.firstName, user.lastName, user.zipCode);
        await checkoutPage.continueCheckout();
        
        // Checkout Overview -> Finish Order
        await checkoutPage.finishOrder();

        const confirmationMsg = await checkoutPage.getConfirmationMessage();
        expect(confirmationMsg).toBe('Thank you for your order!');
    });
});
