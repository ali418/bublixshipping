'use strict';

require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./modules/index');

const PORT = parseInt(process.env.PORT) || 5000;

async function startServer() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Ensure all database tables exist
    await sequelize.sync({ alter: false });
    console.log('✅ Database models synced successfully.');

    // Auto-seed admin user and default records if database is empty
    try {
      const { User } = require('./modules/index');
      const adminUser = await User.findOne({ where: { email: 'admin@bublixshipping.com' } });
      if (!adminUser) {
        console.log('🌱 No admin user found. Auto-seeding database...');
        const { seed } = require('./database/seed');
        await seed(false);
        console.log('✅ Auto-seed completed successfully.');
      } else {
        console.log('✅ Admin user verified in database.');
      }
    } catch (seedErr) {
      console.error('⚠️ Auto-seed check notice:', seedErr.message);
    }

    app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════════════╗
║          🚀 BUBLIX SHIPPING API              ║
║                                              ║
║  Environment : ${(process.env.NODE_ENV || 'development').padEnd(29)}║
║  Port        : ${String(PORT).padEnd(29)}║
║  API Base    : /api/v1                       ║
║  Health      : http://localhost:${PORT}/health  ║
╚══════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
