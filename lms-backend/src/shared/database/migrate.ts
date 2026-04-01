import sequelize from '@shared/database/connection';
import { setupAssociations } from '@shared/database/associations';

async function migrate() {
  try {
    setupAssociations();
    await sequelize.authenticate();
    console.log('✅ Connected to database');

    // alter: true will add new columns and modify existing ones
    // It will NOT drop columns — safe for production incremental migrations
    await sequelize.sync({ alter: true });
    console.log('✅ Migration complete — all models synced');

    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
}

migrate();
