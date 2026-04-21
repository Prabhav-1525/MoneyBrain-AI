// ============================================================
// server.js – Entry point for MoneyBrain AI Backend
// ============================================================
require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║     MoneyBrain AI Backend Server Running      ║');
  console.log(`║     Port : ${PORT}                          ║`);
  console.log(`║     Env  : ${(process.env.NODE_ENV || 'development').padEnd(28)}║`);
  console.log('╚════════════════════════════════════════╝\n');
});
