class CartPage {
    /**
     * @param {import('@playwright/test').Page} page
     */
    constructor(page) {
        this.page = page;
        this.checkoutButton = page.locator('[data-test="checkout"]');
        this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
        this.cartItems = page.locator('.cart_item');
    }

    async isProductInCart(productName) {
        const item = this.page.locator(`.inventory_item_name:has-text("${productName}")`);
        return await item.isVisible();
    }

    async proceedToCheckout() {
        await this.checkoutButton.click();
    }
}

module.exports = { CartPage };
