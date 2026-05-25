package tests;

import base.BaseTest;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;
import pages.*;

public class CheckoutTests extends BaseTest {

    @BeforeMethod
    public void setupCart() {
        // Pre-requisite: Login and add item to cart
        LoginPage loginPage = new LoginPage(getDriver());
        loginPage.login("standard_user", "secret_sauce");

        InventoryPage inventoryPage = new InventoryPage(getDriver());
        inventoryPage.addFirstItemToCart();
        inventoryPage.goToCart();

        CartPage cartPage = new CartPage(getDriver());
        cartPage.clickCheckout();
    }

    @Test(priority = 1, groups = {"smoke", "regression"})
    public void testSuccessfulCheckout() {
        CheckoutPage checkoutPage = new CheckoutPage(getDriver());
        checkoutPage.enterCheckoutInfo("John", "Doe", "12345");
        checkoutPage.clickContinue();

        CheckoutOverviewPage overviewPage = new CheckoutOverviewPage(getDriver());
        Assert.assertTrue(overviewPage.isOverviewDisplayed(), "Checkout overview should be displayed.");

        overviewPage.clickFinish();
        Assert.assertEquals(overviewPage.getSuccessMessage(), "Thank you for your order!", "Success message mismatch.");
    }

    @Test(priority = 2, groups = {"regression"})
    public void testCheckoutWithEmptyFields() {
        CheckoutPage checkoutPage = new CheckoutPage(getDriver());
        checkoutPage.enterCheckoutInfo("", "", "");
        checkoutPage.clickContinue();

        String expectedError = "Error: First Name is required";
        Assert.assertTrue(checkoutPage.getErrorMessage().contains(expectedError), "Empty checkout error message mismatch.");
    }
}
