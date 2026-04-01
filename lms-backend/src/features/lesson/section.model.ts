import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/database/connection';

interface SectionAttributes {
  id: number;
  courseId: number;
  title: string;
  description?: string;
  sortOrder: number;
}

interface SectionCreationAttributes extends Optional<SectionAttributes, 'id' | 'sortOrder'> {}

class Section extends Model<SectionAttributes, SectionCreationAttributes> implements SectionAttributes {
  declare id: number;
  declare courseId: number;
  declare title: string;
  declare description?: string;
  declare sortOrder: number;
}

Section.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
    title: { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0, field: 'sort_order' },
  },
  { sequelize, tableName: 'sections' }
);

export default Section;
