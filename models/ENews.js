import mongoose from 'mongoose';

// One eNews card: a cover photo + title. Opening it shows every newspaper cutting / photo in `clippings`.
const ENewsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    image: String, // card cover photo
    clippings: [String], // newspaper cuttings / photos shown inside
    date: String, // optional, display + sort
    source: String, // optional, e.g. newspaper name
  },
  { timestamps: true }
);

export default mongoose.models.ENews || mongoose.model('ENews', ENewsSchema);
