package utils;

import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvException;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Utility class to read CSV test data files located under src/main/resources/testdata.
 * Each row is returned as a Map where the key is the column header.
 */
public class CSVDataUtil {

    private static final String TESTDATA_PATH = "/testdata/"; // classpath location

    /**
     * Reads a CSV file from the classpath testdata folder.
     *
     * @param fileName name of the CSV file (e.g., "loginData.csv")
     * @return List of rows, each row is a Map of columnName → value
     * @throws IOException   if the file cannot be read
     * @throws CsvException  if CSV parsing fails
     */
    public static List<Map<String, String>> readCsv(String fileName) throws IOException, CsvException {
        try (InputStreamReader isr = new InputStreamReader(
                CSVDataUtil.class.getResourceAsStream(TESTDATA_PATH + fileName));
             CSVReader reader = new CSVReader(isr)) {
            List<String[]> allRows = reader.readAll();
            if (allRows.isEmpty()) {
                return new ArrayList<>();
            }
            String[] headers = allRows.get(0);
            List<Map<String, String>> records = new ArrayList<>();
            for (int i = 1; i < allRows.size(); i++) {
                String[] values = allRows.get(i);
                Map<String, String> map = new HashMap<>();
                for (int j = 0; j < headers.length && j < values.length; j++) {
                    map.put(headers[j].trim(), values[j].trim());
                }
                records.add(map);
            }
            return records;
        }
    }

    // Convenience methods for specific CSV files
    public static List<Map<String, String>> getLoginData() throws IOException, CsvException {
        return readCsv("loginData.csv");
    }

    public static List<Map<String, String>> getCheckoutData() throws IOException, CsvException {
        return readCsv("checkoutData.csv");
    }

    public static List<Map<String, String>> getProductData() throws IOException, CsvException {
        return readCsv("productData.csv");
    }
}
