const reminderModel = require("../models/Reminder");
const userModel = require("../models/user");

exports.createReminder = async (req, res) => {
  try {
    const newReminder = await reminderModel.create({
      priority: req.body.priority,
      remindAt: req.body.remindAt,
      message: req.body.message,
      title: req.body.title,
      channel: req.body.channel,
      contact: req.body.contact,
      user: req.user._id,
      fullName: req.body.fullName,
    });

    res.status(200).json({ data: newReminder, message: "successful" });
  } catch (error) {
    res.status(401).json({ data: error, message: "failed" });
  }
};

exports.getReminders = async (req, res) => {
  try {
    const user = req.user._id;
    const reminders = await reminderModel.find({ user });

    res.status(200).json({
      reminders,
      message: "Contact reminder",
    });
  } catch (error) {
    res.status(400).json({ message: "failed", error });
  }
};
exports.editReminder = async (req, res) => {
  try {
    const user = req.user._id;

    const reminders = await reminderModel.findByIdAndUpdate(
      user,
      {
        priority: req.body.priority,
        remindAt: req.body.remindAt,
        message: req.body.message,
        title: req.body.title,
        channel: req.body.channel,
        contact: req.body.contact,
      },
      { new: true }
    );

    res.status(200).json({
      reminders,
      message: "Contact reminder",
    });
  } catch (error) {
    res.status(400).json({ message: "failed", error });
  }
};

exports.updateReminder = async (req, res) => {
  try {
    console.log(req);
    const reminder = await reminderModel.findOne({
      _id: req.params.id,
      user: req.user.id, // security
    });

    if (!reminder) {
      return new AppError("Reminder not found", 404);
    }

    // Allowed fields to update
    const allowedUpdates = [
      "title",
      "note",
      "remindAt",
      "priority",
      "completed",
      "contact",
      "channel",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        reminder[field] = req.body[field];
      }
    });

    await reminder.save();

    res.status(200).json({
      status: "success",
      data: reminder,
      request: req.body,
    });
  } catch (err) {
    res.status(400).json({ erro: err, request: req.body });
  }
};
