const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const gigSchema = new Schema(
  {
    freelancer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    deliveryTime: {
      type: Number,
      required: true,
    },
    revisions: {
      type: Number,
      default: 0,
    },
    features: {
      type: [String],
    },
    coverImage: {
      type: String,
      required: true,
    },
    sampleWorkImages: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Gig = mongoose.model('Gig', gigSchema);
module.exports = Gig;
