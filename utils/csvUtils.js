const fs = require('fs');
const { parse } = require('csv-parse/sync');
const path = require('path');

/**
 * Reads a CSV file and returns its content as an array of objects
 * @param {string} fileName - Name of the CSV file inside testdata folder
 * @returns {Array<Object>} - Array of parsed objects
 */
function readCsv(fileName) {
  const filePath = path.join(__dirname, '..', 'testdata', fileName);
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  
  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true
  });
  
  return records;
}

module.exports = { readCsv };
