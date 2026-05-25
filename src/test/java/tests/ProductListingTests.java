package tests;

import base.BaseTest;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;
import pages.InventoryPage;
import pages.LoginPage;

public class ProductListingTests extends BaseTest {
    
    private InventoryPage inventoryPage;

    @BeforeMethod
    public void loginBeforeTest() {
        LoginPage loginPage = new LoginPage(getDriver());
        loginPage.login("standard_user", "secret_sauce");
        inventoryPage = new InventoryPage(getDriver());
    }

    @Test(priority = 1, groups = {"regression"})
    public void testAddAndRemoveFromCart() {
        // Add
        inventoryPage.addFirstItemToCart();
        Assert.assertEquals(inventoryPage.getCartCount(), "1", "Cart count should be 1 after adding item.");

        // Remove
        inventoryPage.removeFirstItemFromCart();
        Assert.assertEquals(inventoryPage.getCartCount(), "0", "Cart count should be 0 after removing item.");
    }

    @Test(priority = 2, groups = {"regression"})
    public void testProductSortingAZ() {
        inventoryPage.sortProducts("az");
        String firstItem = inventoryPage.getFirstItemName();
        Assert.assertEquals(firstItem, "Sauce Labs Backpack", "Sorting A-Z failed.");
    }

    @Test(priority = 3, groups = {"regression"})
    public void testProductSortingZA() {
        inventoryPage.sortProducts("za");
        String firstItem = inventoryPage.getFirstItemName();
        Assert.assertEquals(firstItem, "Test.allTheThings() T-Shirt (Red)", "Sorting Z-A failed.");
    }

    @Test(priority = 4, groups = {"regression"})
    public void testProductSortingLoHi() {
        inventoryPage.sortProducts("lohi");
        String firstPrice = inventoryPage.getFirstItemPrice();
        Assert.assertEquals(firstPrice, "$7.99", "Sorting Price Low to High failed.");
    }

    @Test(priority = 5, groups = {"regression"})
    public void testProductSortingHiLo() {
        inventoryPage.sortProducts("hilo");
        String firstPrice = inventoryPage.getFirstItemPrice();
        Assert.assertEquals(firstPrice, "$49.99", "Sorting Price High to Low failed.");
    }
}
