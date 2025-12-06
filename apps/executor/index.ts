import { ExecutionModel, WorkflowModel } from "db/db"
import { execute } from "./execute";
import mongoose from "mongoose";
import { config } from "./config";
import { createLogger } from "./utils/logger";

const logger = createLogger('Main');
const POLL_INTERVAL_MS = 2000;
let isShuttingDown = false;

const main = async () => {
    logger.info('Starting workflow executor...');

    try {
        await mongoose.connect(config.MONGO_URL);
        logger.info('Connected to MongoDB');
    } catch (error) {
        logger.error('Failed to connect to MongoDB', { error });
        process.exit(1);
    }

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

    while (!isShuttingDown) {
        try {
            const workflows = await WorkflowModel.find({});

            for (const workflow of workflows) {
                if (isShuttingDown) break;

                const trigger = workflow.nodes.find(x => x.data?.kind === "TRIGGER");

                if (!trigger) continue;

                switch (trigger?.type) {
                    case "timer":
                        await handleTimerTrigger(workflow, trigger);
                        break;
                    case "price-trigger":
                        // TODO: Implement price trigger logic
                        break;
                    default:
                        logger.warn(`Unknown trigger type: ${trigger?.type}`, { workflowId: workflow.id });
                }
            }
        } catch (error) {
            logger.error('Error in main loop', { error });
        }

        if (!isShuttingDown) {
            await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
        }
    }

    logger.info('Main loop exited');
}

async function gracefulShutdown() {
    if (isShuttingDown) return;
    isShuttingDown = true;

    logger.info('Received shutdown signal, completing current operations...');

    // Use timeout to force exit if cleanup hangs
    const timeout = setTimeout(() => {
        logger.error('Shutdown timeout, forcing exit');
        process.exit(1);
    }, 30000);

    try {
        await mongoose.connection.close();
        logger.info('MongoDB connection closed');
    } catch (err) {
        logger.error('Error closing MongoDB connection', { error: err });
    }

    clearTimeout(timeout);
    logger.info('Graceful shutdown complete');
    process.exit(0);
}

async function handleTimerTrigger(workflow: any, trigger: any) {
    const timeInSeconds = trigger.data?.metadata?.timer || trigger.data?.metadata?.time;

    if (!timeInSeconds || timeInSeconds <= 0) {
        logger.warn(`Invalid timer value`, { workflowId: workflow.id });
        return;
    }

    const lastExecution = await ExecutionModel.findOne({
        workflowId: workflow.id,
    }).sort({ startTime: -1 });

    const now = Date.now();
    const shouldExecute = !lastExecution ||
        new Date(lastExecution.startTime).getTime() < now - (timeInSeconds * 1000);

    if (shouldExecute) {
        logger.info(`Executing workflow`, { workflowId: workflow.id });

        const execution = await ExecutionModel.create({
            workflowId: workflow.id,
            status: "PENDING",
            startTime: new Date(),
        });

        try {
            await execute(workflow.nodes, workflow.edges);
            execution.status = "SUCCESS";
            logger.info(`Workflow completed successfully`, { workflowId: workflow.id });
        } catch (error) {
            execution.status = "FAILURE";
            logger.error(`Workflow failed`, { workflowId: workflow.id, error });
        } finally {
            execution.endTime = new Date();
            await execution.save();
        }
    }
}

main();