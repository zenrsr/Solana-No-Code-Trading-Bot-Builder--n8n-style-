import express from 'express';
import cors from 'cors';
import { ExecutionModel, NodeModel, UserModel, WorkflowModel } from 'db/db';
import { createWorkflowSchema, signinSchema, signupSchema } from 'common/types';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { authMiddleware } from './middleware';

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const SALT_ROUNDS = 10;

mongoose.connect(process.env.MONGO_URL!);


app.post("/signup", async (req, res) => {
    const parsedBody = signupSchema.safeParse(req.body);
    if (!parsedBody.success) {
        return res.status(400).json({ error: parsedBody.error });
    }
    const data = parsedBody.data;
    try {
        const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

        const user = await UserModel.create({
            username: data.username,
            password: hashedPassword
        })

        const token = jwt.sign(
            { userId: user._id, username: user.username },
            JWT_SECRET,
        );

        return res.status(201).json({
            token,
            userId: user._id
        });
    } catch (error) {
        return res.status(500).json({ error: `Username already exists ${error}` });
    }

})

app.post("/signin", async (req, res) => {
    const parsedBody = signinSchema.safeParse(req.body);
    if (!parsedBody.success) {
        return res.status(400).json({ error: parsedBody.error });
    }
    const data = parsedBody.data;
    try {
        const user = await UserModel.findOne({ username: data.username });
        if (!user) {
            return res.status(401).json({ error: `Invalid credentials` });
        }

        const isPasswordValid = await bcrypt.compare(data.password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: `Invalid credentials` });
        }

        const token = jwt.sign(
            { userId: user._id, username: user.username },
            JWT_SECRET,
        );

        return res.status(200).json({
            token,
            userId: user._id
        });
    } catch (error) {
        return res.status(500).json({ error: `Internal server error ${error}` });
    }
})

app.post("/workflow", authMiddleware, async (req, res) => {
    const userId = req.userId!;
    const parsedBody = createWorkflowSchema.safeParse(req.body);
    if (!parsedBody.success) {
        return res.status(400).json({ error: parsedBody.error });
    }
    try {
        const workflow = await WorkflowModel.create({
            userId,
            nodes: parsedBody.data.nodes,
            edges: parsedBody.data.edges
        })
        return res.status(201).json({ workflowId: workflow._id });
    } catch (error) {
        return res.status(500).json({ error: `Internal server error ${error}: Failed to create a workflow` });
    }
})

app.put("/workflow/:workflowId", authMiddleware, async (req, res) => {
    const userId = req.userId!;
    const parsedBody = createWorkflowSchema.safeParse(req.body);
    if (!parsedBody.success) {
        return res.status(400).json({ error: parsedBody.error });
    }
    try {
        const workflow = await WorkflowModel.findOneAndUpdate(
            { _id: req.params.workflowId, userId },
            { nodes: parsedBody.data.nodes, edges: parsedBody.data.edges },
            { new: true }
        );
        if (!workflow) {
            return res.status(404).json({ error: `Workflow not found` });
        }
        return res.status(200).json(workflow);
    } catch (error) {
        return res.status(500).json({ error: `Internal server error ${error}: Failed to update a workflow` });
    }
})

app.get("/workflow/:workflowId", authMiddleware, async (req, res) => {
    const workflow = await WorkflowModel.findOne({ _id: req.params.workflowId });
    if (!workflow || workflow.userId.toString() !== req.userId) {
        return res.status(404).json({ error: `Workflow not found` });
    }
    return res.status(200).json(workflow);
})

app.get("/workflow/executions/:workflowId", authMiddleware, async (req, res) => {
    const workflow = await WorkflowModel.findOne({ _id: req.params.workflowId, userId: req.userId });
    if (!workflow) {
        return res.status(404).json({ error: "Workflow not found" });
    }
    const executions = await ExecutionModel.find({ workflowId: req.params.workflowId });
    return res.status(200).json(executions);
})

app.get("/nodes", async (req, res) => {
    const nodes = await NodeModel.find();
    return res.status(200).json(nodes);
})

app.get("/workflows", authMiddleware, async (req, res) => {
    const workflows = await WorkflowModel.find({ userId: req.userId });
    return res.status(200).json(workflows);
})

app.delete("/workflow/:workflowId", authMiddleware, async (req, res) => {
    const userId = req.userId!;
    try {
        const workflow = await WorkflowModel.findOneAndDelete({
            _id: req.params.workflowId,
            userId
        });
        if (!workflow) {
            return res.status(404).json({ error: "Workflow not found" });
        }
        // Also delete associated executions
        await ExecutionModel.deleteMany({ workflowId: req.params.workflowId });
        return res.status(200).json({ message: "Workflow deleted successfully" });
    } catch (error) {
        return res.status(500).json({ error: `Failed to delete workflow: ${error}` });
    }
})

// Global Error Handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('[Backend] Unhandled error:', err);
    res.status(500).json({
        error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message
    });
});

app.listen(3000, () => {
    console.log('Server started on port 3000');
});