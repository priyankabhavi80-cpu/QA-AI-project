package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;
import java.time.Duration;
import java.util.List;

public class InventoryPage {
    private WebDriver driver;
    private WebDriverWait wait;

    // Locators
    private By inventoryList = By.className("inventory_list");
    private By inventoryItems = By.className("inventory_item");
    private By addToCartButtons = By.xpath("//button[text()='Add to cart']");
    private By removeButtons = By.xpath("//button[text()='Remove']");
    private By cartIcon = By.className("shopping_cart_link");
    private By cartBadge = By.className("shopping_cart_badge");
    private By sortDropdown = By.className("product_sort_container");
    private By itemPrices = By.className("inventory_item_price");
    private By itemNames = By.className("inventory_item_name");

    public InventoryPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public boolean isInventoryDisplayed() {
        return driver.findElements(inventoryList).size() > 0;
    }

    public void addFirstItemToCart() {
        driver.findElements(addToCartButtons).get(0).click();
    }

    public void removeFirstItemFromCart() {
        driver.findElements(removeButtons).get(0).click();
        // Wait for the cart badge to disappear from the DOM after removal
        wait.until(ExpectedConditions.invisibilityOfElementLocated(cartBadge));
    }

    public String getCartCount() {
        List<WebElement> badges = driver.findElements(cartBadge);
        if (badges.size() > 0) {
            return badges.get(0).getText();
        }
        return "0";
    }

    public void goToCart() {
        driver.findElement(cartIcon).click();
    }

    public void sortProducts(String sortValue) {
        // lohi, hilo, az, za
        Select select = new Select(driver.findElement(sortDropdown));
        select.selectByValue(sortValue);
    }
    
    public String getFirstItemName() {
        return driver.findElements(itemNames).get(0).getText();
    }

    public String getFirstItemPrice() {
        return driver.findElements(itemPrices).get(0).getText();
    }
}
