const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Serve the Playwright HTML report statically
app.use('/report', express.static(path.join(__dirname, '..', 'playwright-report')));

app.post('/api/run-tests', (req, res) => {
    const { suite, file } = req.body;
    let command = 'npx playwright test';

    if (suite) {
        command += ` --grep @${suite}`;
    } else if (file) {
        command += ` ${file}`;
    }

    console.log(`Executing command: ${command}`);

    const startTime = new Date();

    exec(command, { cwd: path.join(__dirname, '..') }, (error, stdout, stderr) => {
        const endTime = new Date();
        const outputLog = stdout || stderr;
        
        let status = 'Passed';
        if (error) {
            status = 'Failed';
        }

        res.json({
            status,
            log: outputLog,
            startTime,
            endTime,
            reportUrl: `http://localhost:${PORT}/report/index.html`
        });
    });
});

app.listen(PORT, () => {
    console.log(`Backend API Server running on http://localhost:${PORT}`);
});
