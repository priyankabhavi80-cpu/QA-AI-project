package tests;

import base.BaseTest;
import io.restassured.RestAssured;
import io.restassured.response.Response;
import org.testng.Assert;
import org.testng.annotations.Test;
import utils.JsonUtils;

public class UserTests extends BaseTest {

    @Test(priority = 1, description = "A. GET Users API - Validate status code 200 and response not empty")
    public void testGetUsers() {
        Response response = RestAssured.given()
                .spec(requestSpec)
                .header("x-api-key", "free_user_3DqGIgJThEB3oUkvnMmLXm2UJT9")
                .when()
                .get("/api/users");

        // Validate Status Code = 200
        Assert.assertEquals(response.getStatusCode(), 200, "Status code should be 200");

        // Validate Response not empty
        String responseBody = response.getBody().asString();
        Assert.assertNotNull(responseBody, "Response body should not be null");
        Assert.assertFalse(responseBody.isEmpty(), "Response body should not be empty");

        // Simple validation using JsonUtils helper method
        String totalUsers = JsonUtils.getJsonValue(response, "total");
        Assert.assertNotNull(totalUsers, "Total users field should be present in response");
    }

    @Test(priority = 2, description = "B. POST Login API - Validate login success and token generation")
    public void testPostLoginSuccessful() {
        String requestBody = "{\n" +
                "  \"email\": \"eve.holt@reqres.in\",\n" +
                "  \"password\": \"cityslicka\"\n" +
                "}";

        Response response = RestAssured.given()
                .spec(requestSpec)
                .body(requestBody)
                .when()
                .post("/api/login");

        // Validate Status Code = 200
        Assert.assertEquals(response.getStatusCode(), 200, "Status code should be 200");

        // Validate token exists in response
        String token = JsonUtils.getJsonValue(response, "token");
        Assert.assertNotNull(token, "Token should not be null");
        Assert.assertFalse(token.isEmpty(), "Token should not be empty");
    }

    @Test(priority = 3, description = "C. Negative Test - POST Login with missing password - Validate status code 400")
    public void testPostLoginUnsuccessful() {
        String requestBody = "{\n" +
                "  \"email\": \"eve.holt@reqres.in\"\n" +
                "}";

        Response response = RestAssured.given()
                .spec(requestSpec)
                .body(requestBody)
                .when()
                .post("/api/login");

        // Validate Status Code = 400
        Assert.assertEquals(response.getStatusCode(), 400, "Status code should be 400");

        // Validate error message
        String errorMsg = JsonUtils.getJsonValue(response, "error");
        Assert.assertEquals(errorMsg, "Missing password", "Error message matches expected");
    }
}
