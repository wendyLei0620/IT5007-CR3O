import { create } from 'domain';
import { Schema, model } from 'mongoose';
import { start } from 'repl';

const PrintJobSchema = new Schema({
    userId: { type: String, required: false },
    modelId: { type: String, required: false }, // reference to 3D model if applicable
    orderId: { type: String, required: false }, // reference to order if applicable

    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },

    material: { type: String, required: false }, // e.g., PLA, ABS
    dimensions: {
        x: Number,
        y: Number,
        z: Number,
    },

    status: { type: String, default: 'uploaded' }, // uploaded | queued | slicing | ready | printing | done | failed
    result: { type: Schema.Types.Mixed, default: null },
    createdAt: { type: Date, default: Date.now },

    progress: { type: Number, default: 0 }, // percentage of completion
    estimatedTime: { type: Number, default: 0 },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },

    price: { type: Number, required: false }, 
},
{
    timestamps: true,
    collection: 'printjobs'
});

PrintJobSchema.index({ status: 1, createdAt: -1 });

export const PrintJob = model('PrintJob', PrintJobSchema);