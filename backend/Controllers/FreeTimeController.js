import mongoose from 'mongoose';
import FreeTime from '../Models/FreeTimeModel.js';
import { Friendship } from '../Models/FriendModel.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
// 00:00 - 23:59, plus 24:00 so a block can run to the end of the day
const TIME_PATTERN = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;

// Users can be anywhere from UTC-12 to UTC+14, so "today" depends on where they are.
// Only reject days that are over everywhere, or more than 12 months ahead everywhere.
const HOUR = 60 * 60 * 1000;
const utcDate = (ms) => new Date(ms).toISOString().slice(0, 10);
const earliestToday = () => utcDate(Date.now() - 12 * HOUR);
const latestToday = () => utcDate(Date.now() + 14 * HOUR);
const lastDay = () => {
    const day = new Date(Date.now() + 14 * HOUR);
    day.setUTCFullYear(day.getUTCFullYear() + 1);
    return utcDate(day.getTime());
};
const allowedYears = () => [earliestToday(), latestToday()].map((d) => Number(d.slice(0, 4)));

const isRealDate = (date) => {
    const [y, m, d] = date.split('-').map(Number);
    const parsed = new Date(y, m - 1, d);
    return parsed.getFullYear() === y && parsed.getMonth() === m - 1 && parsed.getDate() === d;
};

const getFriendUsernames = async (username) => {
    const friendships = await Friendship.find({
        $or: [{ firstUsername: username }, { secondUsername: username }]
    });
    return friendships.map((f) => (f.firstUsername === username ? f.secondUsername : f.firstUsername));
};

const toSlot = (doc) => ({
    _id: doc._id,
    username: doc.username,
    date: doc.date,
    start: doc.start,
    end: doc.end,
});

// My free time + my friends' free time, from January of the given year to 12 months ahead
export const getFreeTime = async (req, res) => {
    try {
        const currentUsername = req.user.username;
        // the frontend sends its own year so the calendar and data always match
        const requestedYear = Number(req.query.year);
        const year = allowedYears().includes(requestedYear) ? requestedYear : new Date().getUTCFullYear();
        const friendUsernames = await getFriendUsernames(currentUsername);

        const slots = await FreeTime.find({
            username: { $in: [currentUsername, ...friendUsernames] },
            date: { $gte: `${year}-01-01`, $lte: lastDay() }
        }).sort({ date: 1, start: 1 });

        return res.status(200).json({
            year,
            mine: slots.filter((s) => s.username === currentUsername).map(toSlot),
            friends: slots.filter((s) => s.username !== currentUsername).map(toSlot),
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

export const addFreeTime = async (req, res) => {
    try {
        const currentUsername = req.user.username;
        const { date, start, end } = req.body;

        if (![date, start, end].every((value) => typeof value === "string")) {
            return res.status(400).json({ message: "Date, start and end are required" });
        }
        if (!date || !DATE_PATTERN.test(date) || !isRealDate(date)) {
            return res.status(400).json({ message: "Invalid date" });
        }
        if (date > lastDay()) {
            return res.status(400).json({ message: "You can only add free time up to 12 months ahead" });
        }
        if (date < earliestToday()) {
            return res.status(400).json({ message: "You can't add free time to a day that has passed" });
        }
        if (!start || !end || !TIME_PATTERN.test(start) || !TIME_PATTERN.test(end)) {
            return res.status(400).json({ message: "Invalid time" });
        }
        if (start >= end) {
            return res.status(400).json({ message: "End time must be after start time" });
        }

        // Merge with any of my blocks that overlap or touch this one
        const touching = await FreeTime.find({
            username: currentUsername,
            date,
            start: { $lte: end },
            end: { $gte: start },
        });
        const mergedStart = [start, ...touching.map((s) => s.start)].sort()[0];
        const mergedEnd = [end, ...touching.map((s) => s.end)].sort().at(-1);

        const slot = await FreeTime.create({
            username: currentUsername,
            date,
            start: mergedStart,
            end: mergedEnd,
        });

        // only after the merged block is saved, so a failed save loses nothing
        // shortcut: two simultaneous adds can leave overlapping blocks (the next add merges them), use a transaction if that matters
        if (touching.length > 0) {
            await FreeTime.deleteMany({ _id: { $in: touching.map((s) => s._id) } });
        }

        return res.status(201).json({
            message: touching.length > 0 ? "Free time merged" : "Free time added",
            data: toSlot(slot),
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

export const deleteFreeTime = async (req, res) => {
    try {
        const currentUsername = req.user.username;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid id" });
        }

        // Only your own free time can be removed
        const deleted = await FreeTime.findOneAndDelete({ _id: id, username: currentUsername });
        if (!deleted) {
            return res.status(404).json({ message: "Free time not found" });
        }
        return res.status(200).json({ message: "Free time removed" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
