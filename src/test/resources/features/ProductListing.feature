Feature: Product Listing Functionality

  @sanity @regression
  Scenario: Add and Remove Item from Cart
    Given user is logged in and on the inventory page
    When user adds the first item to the cart
    Then the cart count should be 1
    When user removes the first item from the cart
    Then the cart count should be 0
