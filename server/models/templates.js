const mongoose = require("mongoose");

const zoneSchema = new mongoose.Schema({
  id: {
    type: String, // "main", "left", "right"
    required: true,
  },
  widthPercentage: {
    type: Number,
    required: true,
  },
});

const templateSchema = new mongoose.Schema({
  templateId: {
    type: String, // NOT ObjectId (as per your file)
    required: true,
    unique: true,
  },

  name: {
    type: String,
    required: true,
  },

  layout: {
    columnCount: {
      type: Number,
      required: true,
    },
    zones: [zoneSchema],
  },

  theme: {
    fontFamily: {
      type: String,
      default: "Arial",
    },
    hasVerticalDivider: {
      type: Boolean,
      default: false,
    },
  },

  defaultBlocks: {
    type: Array, // we keep it flexible for now
    default: [],
  },
});

module.exports = mongoose.model("Template", templateSchema);