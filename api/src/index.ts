import dotenv from 'dotenv';
dotenv.config();

// BigInt JSON serialization (Prisma returns BigInt for fileSizeBytes)
(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function () {
  return this.toString();
};

import app from './app.js';

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`\n  🟢 Vidyapath API running on http://localhost:${PORT}`);
  console.log(`  📦 Environment: ${process.env.NODE_ENV || 'development'}\n`);
});
