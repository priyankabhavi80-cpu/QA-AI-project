package steps;

import base.BaseTest;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.testng.Assert;
import pages.InventoryPage;
import pages.LoginPage;

public class ProductListingSteps extends BaseTest {
    private LoginPage loginPage = new LoginPage(getDriver());
    private InventoryPage inventoryPage = new InventoryPage(getDriver());

    @Given("user is logged in and on the inventory page")
    public void user_is_logged_in_and_on_the_inventory_page() {
        getDriver().get("https://www.saucedemo.com/");
        loginPage.login("standard_user", "secret_sauce");
    }

    @When("user adds the first item to the cart")
    public void user_adds_the_first_item_to_the_cart() {
        inventoryPage.addFirstItemToCart();
    }

    @Then("the cart count should be {int}")
    public void the_cart_count_should_be(Integer count) {
        Assert.assertEquals(inventoryPage.getCartCount(), String.valueOf(count));
    }

    @When("user removes the first item from the cart")
    public void user_removes_the_first_item_from_the_cart() {
        inventoryPage.removeFirstItemFromCart();
    }
}
