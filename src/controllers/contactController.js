const contact = require("../models/Contact");
const AppError = require("../utils/AppError");
const cloudinary = require("../utils/cloudinary");
const multer = require("multer");

const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/img/contacts");
  },
});

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new AppError("Not an image please upload only images!", 400), false);
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});
exports.UploadContactPhoto = upload.single("photo");

exports.createContact = async (req, res) => {
  try {
    let notes = [];
    const { fullName, company, email, phone, priority, note, role } = req.body;
    notes.push(note);

    const photo = await req?.file?.filename;

    const uploadedImage = await cloudinary.uploader.upload(
      req.file.path,
      function (err, result) {
        if (err) return err;
        return result;
      }
    );
    const newContact = await contact.create({
      user: req.user._id,
      fullName,
      company,
      email,
      phone,
      priority,
      role,
      notes: notes,
      photo: uploadedImage.secure_url,
    });

    res.send({
      data: newContact,
      message: "im tired bro",
    });
  } catch (error) {
    res.status(400).json({
      status: error,
      message: error.message,
    });
  }
};
exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await contact.find();
    res.status(200).json({
      status: 200,
      message: "succesfully created",
      contacts,
    });
  } catch (error) {
    throw new Error("couldnt create contact");
  }
};
exports.getAsingleContact = async (req, res) => {
  try {
    const contac = await contact.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!contac) {
      return res.status(404).json({ message: "Contact not found" });
    }

    return res.status(200).json({ data: contac });
  } catch (error) {
    return res.status(500).json({ message: "Unable to retrieve contact" });
  }
};

exports.updateContact = async (req, res) => {
  try {
    const candidateContact = await contact.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!candidateContact) {
      return res.status(404).json({ message: "Contact not found" });
    }

    const allowedUpdates = [
      "fullName",
      "company",
      "role",
      "email",
      "phone",
      "notes",
      "priority",
    ];

    for (const field of allowedUpdates) {
      if (req.body[field] !== undefined) {
        candidateContact[field] = req.body[field];
      }
    }

    const updatedContact = await candidateContact.save();
    return res.status(200).json({ data: updatedContact });
  } catch (error) {
    return res.status(500).json({ message: "Unable to update contact" });
  }
};

exports.getAllContactsForAUser = async (req, res) => {
  try {
    const user = await req.user._id;
    const usercontacts = await contact.find({ user });

    res.status(200).json({
      data: usercontacts,
      message: "These are the user contacts fam",
    });
  } catch (error) {
    res.send(error);
  }
};
// src/controllers/contactController.js
exports.deleteContact = async (req, res) => {
  try {
    const id = await req.body._id;
    const deletedUser = await contact.findByIdAndDelete({ id });
    res.send({
      status: "successful",
      message: `${deletedUser.name} has been deleted succesfully`,
    });
  } catch (error) {
    res.send(error);
  }
};
