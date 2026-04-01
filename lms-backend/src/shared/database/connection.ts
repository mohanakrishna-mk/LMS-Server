import { Sequelize } from 'sequelize';
import { env } from '@shared/config/env';

const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: 'postgres',
  logging: env.isDev ? console.log : false,
  pool: { max: 20, min: 5, acquire: 60000, idle: 10000 },
  define: { timestamps: true, underscored: true, freezeTableName: true },
  dialectOptions: env.isProd
    ? { ssl: { require: true, rejectUnauthorized: false } }
    : {},
});

export default sequelize;
