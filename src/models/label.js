import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Task from "./task.js";

const Label = sequelize.define("Label", {
  name: { type: DataTypes.STRING, allowNull: false }
});

// Many-to-many relationship
Task.belongsToMany(Label, { through: "TaskLabels" });
Label.belongsToMany(Task, { through: "TaskLabels" });

export default Label;
