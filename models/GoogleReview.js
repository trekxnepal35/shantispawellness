import mongoose from "mongoose";

const googleReviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 5,
    },

    comment: {
      type: String,
      required: true,
      trim: true,
    },

    imageUrl: {
      type: String,
      default: "",
      trim: true,
    },
    
    imageStorage: {
      type: String,
      default: "",
    },
    
    imageKey: {
      type: String,
      default: "",
    },

    reviewDate: {
      type: String,
      default: "",
      trim: true,
    },

    source: {
      type: String,
      default: "Google",
    },

    published: {
      type: Boolean,
      default: true,
    },

    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const GoogleReview =
  mongoose.models.GoogleReview ||
  mongoose.model("GoogleReview", googleReviewSchema);

export default GoogleReview;