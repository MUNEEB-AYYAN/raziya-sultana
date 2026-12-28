import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;
try {
  await connectDB();
  app.listen(PORT, () => console.log(`raziya-sultana Academy API listening on ${PORT}`));
} catch (error) {
  console.error('Unable to start server:', error.message);
  process.exit(1);
}
