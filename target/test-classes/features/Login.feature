Feature: Login Functionality

  @smoke @regression
  Scenario: Valid Login
    Given user is on the login page
    When user enters valid credentials
    Then user should be redirected to the inventory page

  @regression
  Scenario: Invalid Login
    Given user is on the login page
    When user enters invalid credentials
    Then user should see an error message
