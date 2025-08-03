import { Schema, model } from "mongoose";

const groupSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  interest: {
    type: String, // E.g., "Vegetables", "Flowers"
    required: true,
    enum:["Flower", "Vegetable", "Fruit"]
  },
  location: {
    type: {
      type: String,
      default: "Point",
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  members: [
    {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  whatsappLink: {
    type: String,
    required: false,
    unique: true,
    sparse: true,
    validate: {
      validator: function (value) {
        if (!value) return true;
        return /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/.test(value);
      },
      message: "Invalid WhatsApp group link",
    },
  }
}, {
  timestamps: true,
});

groupSchema.pre("validate", function (next) {
  if (!this.whatsappLink && !this.facebookLink) {
    this.invalidate("whatsappLink", "At least one of WhatsApp or Facebook group link is required.");
    // this.invalidate("facebookLink", "At least one of WhatsApp or Facebook group link is required.");
  }
  next();
});

// Enable geolocation queries
groupSchema.index({ location: "2dsphere" });

const Group = model("Group", groupSchema);

export default Group;