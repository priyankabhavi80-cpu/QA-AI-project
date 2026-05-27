package utils;

import org.testng.IReporter;
import org.testng.ISuite;
import org.testng.ISuiteResult;
import org.testng.ITestContext;
import org.testng.ITestResult;
import org.testng.xml.XmlSuite;

import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;
import java.util.Map;

public class HtmlReporter implements IReporter {

    @Override
    public void generateReport(List<XmlSuite> xmlSuites, List<ISuite> suites, String outputDirectory) {
        int totalTests = 0;
        int passedTests = 0;
        int failedTests = 0;

        StringBuilder tableRows = new StringBuilder();

        for (ISuite suite : suites) {
            Map<String, ISuiteResult> suiteResults = suite.getResults();
            for (ISuiteResult sr : suiteResults.values()) {
                ITestContext tc = sr.getTestContext();

                totalTests += tc.getAllTestMethods().length;
                passedTests += tc.getPassedTests().size();
                failedTests += tc.getFailedTests().size();

                // Add Passed Tests
                for (ITestResult tr : tc.getPassedTests().getAllResults()) {
                    tableRows.append(createRow(tr, "PASS", "pass"));
                }
                
                // Add Failed Tests
                for (ITestResult tr : tc.getFailedTests().getAllResults()) {
                    tableRows.append(createRow(tr, "FAIL", "fail"));
                }

                // Add Skipped Tests
                for (ITestResult tr : tc.getSkippedTests().getAllResults()) {
                    tableRows.append(createRow(tr, "SKIP", "fail"));
                }
            }
        }

        writeHtmlReport(totalTests, passedTests, failedTests, tableRows.toString());
    }

    private String createRow(ITestResult tr, String status, String statusClass) {
        String className = tr.getTestClass().getName();
        String methodName = tr.getMethod().getMethodName();
        String description = tr.getMethod().getDescription() != null ? tr.getMethod().getDescription() : "No description provided";
        
        return "                    <tr>\n" +
                "                        <td>" + className + "</td>\n" +
                "                        <td class=\"method-name\">" + methodName + "</td>\n" +
                "                        <td>" + description + "</td>\n" +
                "                        <td><span class=\"badge " + statusClass + "\">" + status + "</span></td>\n" +
                "                    </tr>\n";
    }

    private void writeHtmlReport(int total, int passed, int failed, String rows) {
        File reportDir = new File("Report");
        if (!reportDir.exists()) {
            reportDir.mkdirs();
        }

        File reportFile = new File(reportDir, "TestReport.html");

        try (PrintWriter writer = new PrintWriter(new FileWriter(reportFile))) {
            writer.println("<!DOCTYPE html>\n" +
                    "<html lang=\"en\">\n" +
                    "<head>\n" +
                    "    <meta charset=\"UTF-8\">\n" +
                    "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n" +
                    "    <title>API Test Execution Report</title>\n" +
                    "    <style>\n" +
                    "        :root {\n" +
                    "            --bg-color: #0f172a;\n" +
                    "            --card-bg: #1e293b;\n" +
                    "            --text-main: #f8fafc;\n" +
                    "            --text-muted: #94a3b8;\n" +
                    "            --success: #10b981;\n" +
                    "            --danger: #ef4444;\n" +
                    "            --info: #3b82f6;\n" +
                    "            --border-color: #334155;\n" +
                    "        }\n" +
                    "        body {\n" +
                    "            font-family: 'Outfit', 'Inter', -apple-system, sans-serif;\n" +
                    "            background-color: var(--bg-color);\n" +
                    "            color: var(--text-main);\n" +
                    "            margin: 0;\n" +
                    "            padding: 40px 20px;\n" +
                    "        }\n" +
                    "        .container {\n" +
                    "            max-width: 1000px;\n" +
                    "            margin: 0 auto;\n" +
                    "        }\n" +
                    "        header {\n" +
                    "            margin-bottom: 30px;\n" +
                    "            border-bottom: 1px solid var(--border-color);\n" +
                    "            padding-bottom: 20px;\n" +
                    "        }\n" +
                    "        header h1 {\n" +
                    "            margin: 0;\n" +
                    "            font-size: 28px;\n" +
                    "            background: linear-gradient(to right, #60a5fa, #a78bfa);\n" +
                    "            -webkit-background-clip: text;\n" +
                    "            -webkit-text-fill-color: transparent;\n" +
                    "        }\n" +
                    "        header p {\n" +
                    "            color: var(--text-muted);\n" +
                    "            margin: 5px 0 0 0;\n" +
                    "        }\n" +
                    "        .summary-dashboard {\n" +
                    "            display: grid;\n" +
                    "            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));\n" +
                    "            gap: 20px;\n" +
                    "            margin-bottom: 40px;\n" +
                    "        }\n" +
                    "        .card {\n" +
                    "            background-color: var(--card-bg);\n" +
                    "            border: 1px solid var(--border-color);\n" +
                    "            border-radius: 12px;\n" +
                    "            padding: 20px;\n" +
                    "            text-align: center;\n" +
                    "            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);\n" +
                    "        }\n" +
                    "        .card h3 {\n" +
                    "            margin: 0 0 10px 0;\n" +
                    "            font-size: 14px;\n" +
                    "            color: var(--text-muted);\n" +
                    "            text-transform: uppercase;\n" +
                    "            letter-spacing: 0.05em;\n" +
                    "        }\n" +
                    "        .card p {\n" +
                    "            margin: 0;\n" +
                    "            font-size: 36px;\n" +
                    "            font-weight: 700;\n" +
                    "        }\n" +
                    "        .card.total p { color: var(--info); }\n" +
                    "        .card.passed p { color: var(--success); }\n" +
                    "        .card.failed p { color: var(--danger); }\n" +
                    "        .table-container {\n" +
                    "            background-color: var(--card-bg);\n" +
                    "            border: 1px solid var(--border-color);\n" +
                    "            border-radius: 12px;\n" +
                    "            overflow: hidden;\n" +
                    "        }\n" +
                    "        table {\n" +
                    "            width: 100%;\n" +
                    "            border-collapse: collapse;\n" +
                    "            text-align: left;\n" +
                    "        }\n" +
                    "        th {\n" +
                    "            background-color: #1e293b;\n" +
                    "            color: var(--text-muted);\n" +
                    "            font-weight: 600;\n" +
                    "            text-transform: uppercase;\n" +
                    "            font-size: 12px;\n" +
                    "            letter-spacing: 0.05em;\n" +
                    "            padding: 16px 24px;\n" +
                    "            border-bottom: 1px solid var(--border-color);\n" +
                    "        }\n" +
                    "        td {\n" +
                    "            padding: 16px 24px;\n" +
                    "            border-bottom: 1px solid var(--border-color);\n" +
                    "            font-size: 14px;\n" +
                    "        }\n" +
                    "        tr:last-child td {\n" +
                    "            border-bottom: none;\n" +
                    "        }\n" +
                    "        .badge {\n" +
                    "            display: inline-block;\n" +
                    "            padding: 4px 8px;\n" +
                    "            border-radius: 9999px;\n" +
                    "            font-size: 11px;\n" +
                    "            font-weight: 700;\n" +
                    "            text-transform: uppercase;\n" +
                    "        }\n" +
                    "        .badge.pass {\n" +
                    "            background-color: rgba(16, 185, 129, 0.1);\n" +
                    "            color: var(--success);\n" +
                    "            border: 1px solid rgba(16, 185, 129, 0.2);\n" +
                    "        }\n" +
                    "        .badge.fail {\n" +
                    "            background-color: rgba(239, 68, 68, 0.1);\n" +
                    "            color: var(--danger);\n" +
                    "            border: 1px solid rgba(239, 68, 68, 0.2);\n" +
                    "        }\n" +
                    "        .method-name {\n" +
                    "            font-family: monospace;\n" +
                    "            font-weight: bold;\n" +
                    "            color: #60a5fa;\n" +
                    "        }\n" +
                    "    </style>\n" +
                    "</head>\n" +
                    "<body>\n" +
                    "    <div class=\"container\">\n" +
                    "        <header>\n" +
                    "            <h1>API Test Execution Report</h1>\n" +
                    "            <p>ReqRes.in API Automation Run Results</p>\n" +
                    "        </header>\n" +
                    "        <div class=\"summary-dashboard\">\n" +
                    "            <div class=\"card total\">\n" +
                    "                <h3>Total Tests</h3>\n" +
                    "                <p>" + total + "</p>\n" +
                    "            </div>\n" +
                    "            <div class=\"card passed\">\n" +
                    "                <h3>Passed</h3>\n" +
                    "                <p>" + passed + "</p>\n" +
                    "            </div>\n" +
                    "            <div class=\"card failed\">\n" +
                    "                <h3>Failed</h3>\n" +
                    "                <p>" + failed + "</p>\n" +
                    "            </div>\n" +
                    "        </div>\n" +
                    "        <div class=\"table-container\">\n" +
                    "            <table>\n" +
                    "                <thead>\n" +
                    "                    <tr>\n" +
                    "                        <th>Class</th>\n" +
                    "                        <th>Method</th>\n" +
                    "                        <th>Description</th>\n" +
                    "                        <th>Status</th>\n" +
                    "                    </tr>\n" +
                    "                </thead>\n" +
                    "                <tbody>\n" +
                    rows +
                    "                </tbody>\n" +
                    "            </table>\n" +
                    "        </div>\n" +
                    "    </div>\n" +
                    "</body>\n" +
                    "</html>");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
