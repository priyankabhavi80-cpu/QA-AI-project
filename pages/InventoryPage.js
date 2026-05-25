class InventoryPage {
    /**
     * @param {import('@playwright/test').Page} page
     */
    constructor(page) {
        this.page = page;
        this.title = page.locator('.title');
        this.shoppingCartLink = page.locator('.shopping_cart_link');
        this.productSortDropdown = page.locator('[data-test="product_sort_container"]');
        this.inventoryItems = page.locator('.inventory_item');
    }

    async getTitle() {
        return await this.title.textContent();
    }

    async addProductToCart(productName) {
        // Formulate the data-test id based on product name
        // e.g., "Sauce Labs Backpack" -> "add-to-cart-sauce-labs-backpack"
        const formattedName = productName.toLowerCase().replace(/ /g, '-');
        await this.page.locator(`[data-test="add-to-cart-${formattedName}"]`).click();
    }

    async removeProductFromCart(productName) {
        const formattedName = productName.toLowerCase().replace(/ /g, '-');
        await this.page.locator(`[data-test="remove-${formattedName}"]`).click();
    }

    async getCartBadgeCount() {
        const badge = this.page.locator('.shopping_cart_badge');
        if (await badge.isVisible()) {
            return await badge.textContent();
        }
        return '0';
    }

    async sortProducts(option) {
        await this.productSortDropdown.selectOption(option);
    }

    async goToCart() {
        await this.shoppingCartLink.click();
    }

    async getFirstItemName() {
        return await this.inventoryItems.first().locator('.inventory_item_name').textContent();
    }
}

module.exports = { InventoryPage };
