const assert = require('assert');
const fs = require('fs');
const ts = require('typescript');

const source = fs.readFileSync('./src/lib/parser.ts', 'utf8');
const result = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });

const mockExports = {};
const mockModule = { exports: mockExports };
const wrap = new Function('exports', 'module', result.outputText);
wrap(mockExports, mockModule);

const { parseEmail } = mockExports;

const emailText = `
Buyer Name: Rohit Sharma
Email: rohit@example.in
Mobile: 9876543210
Location: Bangalore
Requirement: Need 100 laptops for my office team.
`;

const parsed = parseEmail(emailText, new Date().toISOString());

assert.strictEqual(parsed.buyerName, 'Rohit Sharma');
assert.strictEqual(parsed.email, 'rohit@example.in');
assert.strictEqual(parsed.phone, '9876543210');
assert.strictEqual(parsed.location, 'Bangalore');
assert.strictEqual(parsed.requirement, 'Need 100 laptops for my office team.');

console.log("Parser test passed! ✅");
