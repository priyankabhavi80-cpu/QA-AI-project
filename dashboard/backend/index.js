const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// Serve React frontend (static files)
// We will serve from dashboard/frontend/build for a standard React app
const PROJECT_ROOT = path.resolve(__dirname, '../../'); // project base directory
app.use(express.static(path.join(PROJECT_ROOT, 'dashboard', 'frontend', 'build')));

// Configuration
const MAVEN_CMD = process.env.MAVEN_HOME ? path.join(process.env.MAVEN_HOME, 'bin', 'mvn.cmd') : 'mvn';
const RUN_ROOT = path.join(PROJECT_ROOT, '.runs');

// Utility to ensure run directory exists
function ensureRunRoot() {
  if (!fs.existsSync(RUN_ROOT)) {
    fs.mkdirSync(RUN_ROOT, { recursive: true });
  }
}

// 1️⃣ List available test cases (placeholder – in real use, parse testng.xml or source files)
app.get('/api/tests', (req, res) => {
  // Simple static list for demonstration
  const tests = [
    { id: 'LoginTest', description: 'Verify login with valid credentials' },
    { id: 'CheckoutTest', description: 'Complete purchase flow' },
    { id: 'InventoryTest', description: 'Validate product listing and sorting' },
  ];
  res.json(tests);
});

// 2️⃣ Trigger a test run
app.post('/api/run', (req, res) => {
  const { tags = [], suite = null, testClasses = [] } = req.body;

  // Build Maven command similar to ExecutionManager.launchRun
  const runId = `run-${Date.now()}`;
  const runDir = path.join(RUN_ROOT, runId);
  ensureRunRoot();
  fs.mkdirSync(runDir, { recursive: true });

  let cmd = `${MAVEN_CMD} clean test`;
  if (tags.length) {
      // Map frontend tags to Cucumber filter tags
      const cucumberTags = tags.map(t => t.startsWith('@') ? t : `@${t}`).join(' or ');
      cmd += ` "-Dcucumber.filter.tags=${cucumberTags}"`;
  }
  if (suite) cmd += ` "-Dsuite=${suite}"`;
  if (testClasses.length) cmd += ` "-Dtest=${testClasses.join(',')}"`;

  const logFile = path.join(runDir, 'console.log');
  const child = exec(cmd, { cwd: PROJECT_ROOT }, (error, stdout, stderr) => {
    // This callback runs after process ends – write status file
    const exitCode = error ? error.code : 0;
    const status = {
      runId,
      exitCode,
      startTime: new Date().toISOString(),
      endTime: new Date().toISOString(),
      status: exitCode === 0 ? 'PASSED' : 'FAILED',
    };
    fs.writeFileSync(path.join(runDir, 'status.json'), JSON.stringify(status, null, 2));
  });

  // Pipe stdout+stderr to log file
  const logStream = fs.createWriteStream(logFile, { flags: 'a' });
  child.stdout && child.stdout.pipe(logStream);
  child.stderr && child.stderr.pipe(logStream);

  res.json({ runId, message: 'Test execution started' });
});

// 3️⃣ Get run status and logs
app.get('/api/run/:runId/status', (req, res) => {
  const { runId } = req.params;
  const statusPath = path.join(RUN_ROOT, runId, 'status.json');
  if (!fs.existsSync(statusPath)) {
    return res.status(404).json({ error: 'Run not found' });
  }
  const status = JSON.parse(fs.readFileSync(statusPath, 'utf8'));
  res.json(status);
});

app.get('/api/run/:runId/log', (req, res) => {
  const { runId } = req.params;
  const logPath = path.join(RUN_ROOT, runId, 'console.log');
  if (!fs.existsSync(logPath)) {
    return res.status(404).json({ error: 'Log not found' });
  }
  const logContent = fs.readFileSync(logPath, 'utf8');
  res.type('text/plain').send(logContent);
});

// Serve Extent report files
app.use('/reports', express.static(path.join(PROJECT_ROOT, 'reports')));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Automation dashboard backend listening on port ${PORT}`);
});
