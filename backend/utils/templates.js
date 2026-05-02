const templates = {
  chat: "{user_input}",
  qa: "Answer the following question clearly:\n\n{user_input}",
  test_case: "Generate detailed test cases for the following requirement:\n\n{user_input}",
  defect_report: "Generate a structured defect report including summary, steps, expected vs actual:\n\n{user_input}"
};

module.exports = templates;
