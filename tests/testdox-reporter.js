// Test reporter: writes my Stock Management test results to tests/logs/testdox.txt (testdox style)
// [x] = passed, [ ] = failed. Used by "npm test" (see the test script in package.json).
const path = require('path');

// tstStock.test.js -> clsStock
function groupName(file) {
  const base = path.basename(file || '').replace('.test.js', '');
  return base.startsWith('tst') ? 'cls' + base.slice(3) : base;
}

// ProductNameMinLessOne -> Product name min less one
function readable(name) {
  return String(name)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .toLowerCase()
    .replace(/\bok\b/g, 'OK')
    .replace(/\bsql\b/g, 'SQL')
    .replace(/^./, (c) => c.toUpperCase());
}

// only my Stock Management test files go into the log
const MY_FILES = ['tstStock.test.js', 'tstStockCollection.test.js', 'tstStockLog.test.js', 'tstStaffLogin.test.js'];

module.exports = async function* testdoxReporter(source) {
  const groups = new Map();
  let pass = 0;
  let fail = 0;
  for await (const event of source) {
    if (event.type !== 'test:pass' && event.type !== 'test:fail') continue;
    const data = event.data;
    if (data.details && data.details.type === 'suite') continue;
    if (!MY_FILES.includes(path.basename(data.file || ''))) continue;
    const group = groupName(data.file);
    if (!group || data.name === data.file) continue;
    if (!groups.has(group)) groups.set(group, []);
    const ok = event.type === 'test:pass';
    if (ok) pass++; else fail++;
    groups.get(group).push(` [${ok ? 'x' : ' '}] ${readable(data.name)}`);
  }
  let out = `SparkClean - Stock Management test results (Bibek) (${new Date().toLocaleString('en-GB')})\n\n`;
  for (const [group, lines] of groups) out += `${group}\n${lines.join('\n')}\n\n`;
  out += `Total: ${pass + fail} tests, ${pass} passed, ${fail} failed\n`;
  yield out;
};
