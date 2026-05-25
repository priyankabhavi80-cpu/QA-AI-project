package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class CheckoutOverviewPage {
    private WebDriver driver;

    private By finishButton = By.id("finish");
    private By successMessage = By.className("complete-header");
    private By subtotalLabel = By.className("summary_subtotal_label");

    public CheckoutOverviewPage(WebDriver driver) {
        this.driver = driver;
    }

    public void clickFinish() {
        driver.findElement(finishButton).click();
    }

    public String getSuccessMessage() {
        return driver.findElement(successMessage).getText();
    }

    public boolean isOverviewDisplayed() {
        return driver.findElements(subtotalLabel).size() > 0;
    }
}
