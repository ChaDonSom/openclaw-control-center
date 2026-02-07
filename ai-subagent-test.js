function TestAI() { this.x = 1; }
TestAI.prototype.test = function() { return 42; };
module.exports = TestAI;

const AI = require('./test-ai.js');
const ai = new AI();
console.log('✅ Works:', ai.test());
