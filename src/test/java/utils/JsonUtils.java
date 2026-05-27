package utils;

import io.restassured.path.json.JsonPath;
import io.restassured.response.Response;

public class JsonUtils {

    /**
     * Extracts a value from a JSON response using JSONPath expression.
     * 
     * @param response RestAssured Response object
     * @param path JSONPath expression (e.g., "token", "data[0].id")
     * @return The extracted value as a String
     */
    public static String getJsonValue(Response response, String path) {
        JsonPath jsonPath = response.jsonPath();
        return jsonPath.getString(path);
    }
}
