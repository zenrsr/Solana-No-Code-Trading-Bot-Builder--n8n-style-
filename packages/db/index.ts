import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },

})

const EdgesSchema = new Schema({
    id: {
        type: String,
        required: true
    },
    source: {
        type: String,
        required: true
    },
    target: {
        type: String,
        required: true
    },
}, { _id: false })

const positionSchema = new Schema({
    x: {
        type: Number,
        required: true
    },
    y: {
        type: Number,
        required: true
    },
}, { _id: false })

const nodeDataSchema = new Schema({
    kind: {
        type: String,
        enum: ["ACTION", "TRIGGER"],
    },
    metadata: Schema.Types.Mixed,
}, { _id: false })

const WorkflowNodesSchema = new Schema({
    id: {
        type: String,
        required: true
    },
    type: {
        type: String,  // Node type like 'timer', 'lighter', 'price-trigger', etc.
    },
    position: positionSchema,
    credentials: Schema.Types.Mixed,
    nodeId: {
        type: Schema.Types.ObjectId,
        ref: "Nodes",
        required: true
    },
    data: nodeDataSchema,
}, { _id: false })

const workflowSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "Users",
        required: true,
    },
    nodes: [WorkflowNodesSchema],
    edges: [EdgesSchema],
})

const CredentialsTypeSchema = new Schema({
    title: { type: String, required: true },
    required: { type: Boolean, required: true }
})

const NodeScehema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ["ACTION", "TRIGGER"],
        required: true
    },
    credentials: [CredentialsTypeSchema],
})

const ExecutionSchema = new Schema({
    workflowId: {
        type: Schema.Types.ObjectId,
        ref: "Workflows",
        required: true
    },
    status: {
        type: String,
        enum: ["PENDING", "SUCCESS", "FAILURE"],
        required: true
    },
    startTime: {
        type: Schema.Types.Date,
        default: Date.now(),
        required: true
    },
    endTime: {
        type: Schema.Types.Date,
    },

})


export const UserModel = mongoose.model("Users", userSchema);
export const WorkflowModel = mongoose.model("Workflows", workflowSchema);
export const NodeModel = mongoose.model("Nodes", NodeScehema);
export const ExecutionModel = mongoose.model("Executions", ExecutionSchema);