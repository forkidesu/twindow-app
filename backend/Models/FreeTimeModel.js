import mongoose from 'mongoose';

// One block of free time on a single day, e.g. 2026-09-28 from 14:00 to 18:00
const freeTimeSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      ref: 'User',
      required: true,
    },
    // "YYYY-MM-DD" so it means the same calendar day for everyone
    date: {
      type: String,
      required: true,
    },
    // "HH:mm", 24h
    start: {
      type: String,
      required: true,
    },
    end: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

freeTimeSchema.index({ username: 1, date: 1 });

export default mongoose.model('FreeTime', freeTimeSchema);
