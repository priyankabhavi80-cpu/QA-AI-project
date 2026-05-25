/**
 * Reusable helper methods for Playwright tests
 */
class Helper {
    constructor(page) {
        this.page = page;
    }

    /**
     * Captures a screenshot with the given name
     * @param {string} name - Screenshot file name
     */
    async takeScreenshot(name) {
        await this.page.screenshot({ path: `screenshots/${name}-${Date.now()}.png` });
    }

    /**
     * Waits for an element to be visible
     * @param {string} locator - Playwright locator string
     */
    async waitForVisible(locator) {
        await this.page.waitForSelector(locator, { state: 'visible' });
    }

    /**
     * Click an element safely
     * @param {string} locator 
     */
    async safeClick(locator) {
        await this.waitForVisible(locator);
        await this.page.locator(locator).click();
    }
}

module.exports = { Helper };
