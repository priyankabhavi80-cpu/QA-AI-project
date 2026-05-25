package steps;

import base.BaseTest;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.testng.Assert;
import pages.InventoryPage;
import pages.LoginPage;

public class LoginSteps extends BaseTest {
    private LoginPage loginPage = new LoginPage(getDriver());
    private InventoryPage inventoryPage = new InventoryPage(getDriver());

    @Given("user is on the login page")
    public void user_is_on_the_login_page() {
        getDriver().get("https://www.saucedemo.com/");
    }

    @When("user enters valid credentials")
    public void user_enters_valid_credentials() {
        loginPage.login("standard_user", "secret_sauce");
    }

    @Then("user should be redirected to the inventory page")
    public void user_should_be_redirected_to_the_inventory_page() {
        Assert.assertTrue(inventoryPage.isInventoryDisplayed(), "Inventory page should be displayed.");
    }

    @When("user enters invalid credentials")
    public void user_enters_invalid_credentials() {
        loginPage.login("invalid_user", "invalid_pass");
    }

    @Then("user should see an error message")
    public void user_should_see_an_error_message() {
        Assert.assertTrue(loginPage.getErrorMessage().contains("Epic sadface"), "Error message not displayed.");
    }
}
