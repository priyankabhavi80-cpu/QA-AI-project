package tests;

import base.BaseTest;
import org.testng.Assert;
import org.testng.annotations.Test;
import pages.InventoryPage;
import pages.LoginPage;

public class LoginTests extends BaseTest {

    @Test(priority = 1, groups = {"smoke", "regression"})
    public void testValidLogin() {
        LoginPage loginPage = new LoginPage(getDriver());
        loginPage.login("standard_user", "secret_sauce");

        InventoryPage inventoryPage = new InventoryPage(getDriver());
        Assert.assertTrue(inventoryPage.isInventoryDisplayed(), "Inventory page should be displayed after valid login.");
    }

    @Test(priority = 2, groups = {"regression"})
    public void testLockedOutUser() {
        LoginPage loginPage = new LoginPage(getDriver());
        loginPage.login("locked_out_user", "secret_sauce");

        String expectedError = "Epic sadface: Sorry, this user has been locked out.";
        Assert.assertTrue(loginPage.getErrorMessage().contains(expectedError), "Locked out error message mismatch.");
    }

    @Test(priority = 3, groups = {"regression"})
    public void testInvalidLogin() {
        LoginPage loginPage = new LoginPage(getDriver());
        loginPage.login("invalid_user", "invalid_pass");

        String expectedError = "Epic sadface: Username and password do not match any user in this service";
        Assert.assertTrue(loginPage.getErrorMessage().contains(expectedError), "Invalid login error message mismatch.");
    }

    @Test(priority = 4, groups = {"regression"})
    public void testEmptyCredentials() {
        LoginPage loginPage = new LoginPage(getDriver());
        loginPage.login("", "");

        String expectedError = "Epic sadface: Username is required";
        Assert.assertTrue(loginPage.getErrorMessage().contains(expectedError), "Empty credentials error message mismatch.");
    }
}
