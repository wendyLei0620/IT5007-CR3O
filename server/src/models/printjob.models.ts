import { Schema, model } from 'mongoose';

const PrintJobSchema = new Schema({
    userId: { type: String, required: false },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    status: { type: String, default: 'uploaded' }, // uploaded | queued | slicing | ready | printing | done | failed
    result: { type: Schema.Types.Mixed, default: null },
    createdAt: { type: Date, default: Date.now },

});

export const PrintJob = model('PrintJob', PrintJobSchema);