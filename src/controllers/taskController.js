import Task from "../models/task.js";
import Label from "../models/label.js";

export const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, due_date, labels } = req.body;
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      due_date,
      userId: req.user.id
    });

    if (labels && labels.length > 0) {
      const labelRecords = await Promise.all(
        labels.map(name => Label.findOrCreate({ where: { name } }))
      );
      await task.setLabels(labelRecords.map(([l]) => l));
    }

    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getTasks = async (req, res) => {
  try {
    const { status, priority, page = 1 } = req.query;
    const filter = { where: { userId: req.user.id } };
    if (status) filter.where.status = status;
    if (priority) filter.where.priority = priority;

    const tasks = await Task.findAll({
      ...filter,
      include: Label,
      order: [["due_date", "ASC"]],
      limit: 25,
      offset: (page - 1) * 25
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!task) return res.status(404).json({ message: "Task not found" });

    await task.update(req.body);
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const deleted = await Task.destroy({ where: { id: req.params.id, userId: req.user.id } });
    if (!deleted) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
