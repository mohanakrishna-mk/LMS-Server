import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/database/connection';

interface CategoryAttributes {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  parentId?: number;
  sortOrder: number;
}

interface CategoryCreationAttributes extends Optional<CategoryAttributes, 'id' | 'sortOrder'> {}

class Category extends Model<CategoryAttributes, CategoryCreationAttributes> implements CategoryAttributes {
  declare id: number;
  declare name: string;
  declare slug: string;
  declare description?: string;
  declare icon?: string;
  declare parentId?: number;
  declare sortOrder: number;
}

Category.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT },
    icon: { type: DataTypes.STRING(50) },
    parentId: { type: DataTypes.INTEGER, field: 'parent_id', references: { model: 'categories', key: 'id' } },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0, field: 'sort_order' },
  },
  { sequelize, tableName: 'categories' }
);

// Self-referencing: subcategories
Category.hasMany(Category, { foreignKey: 'parent_id', as: 'subcategories' });
Category.belongsTo(Category, { foreignKey: 'parent_id', as: 'parent' });

export default Category;
