import { ExecutionModel, WorkflowModel } from "db/db"
import { execute } from "./execute";
import mongoose from "mongoose";

const POLL_INTERVAL_MS = 2000;

const main = async () => {
    console.log('[Executor] Starting workflow executor...');

    try {
        await mongoose.connect(process.env.MONGO_URL!);
        console.log('[Executor] Connected to MongoDB');
    } catch (error) {
        console.error('[Executor] Failed to connect to MongoDB:', error);
        process.exit(1);
    }

    while (true) {
        try {
            const workflows = await WorkflowModel.find({});

            for (const workflow of workflows) {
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
                        console.log(`[Executor] Unknown trigger type: ${trigger?.type}`);
                }
            }
        } catch (error) {
            console.error('[Executor] Error in main loop:', error);
        }

        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }
}

async function handleTimerTrigger(workflow: any, trigger: any) {
    const timeInSeconds = trigger.data?.metadata?.timer || trigger.data?.metadata?.time;

    if (!timeInSeconds || timeInSeconds <= 0) {
        console.warn(`[Executor] Invalid timer value for workflow ${workflow.id}`);
        return;
    }

    const lastExecution = await ExecutionModel.findOne({
        workflowId: workflow.id,
    }).sort({ startTime: -1 });

    const now = Date.now();
    const shouldExecute = !lastExecution ||
        new Date(lastExecution.startTime).getTime() < now - (timeInSeconds * 1000);

    if (shouldExecute) {
        console.log(`[Executor] Executing workflow ${workflow.id}`);

        const execution = await ExecutionModel.create({
            workflowId: workflow.id,
            status: "PENDING",
            startTime: new Date(),
        });

        try {
            await execute(workflow.nodes, workflow.edges);
            execution.status = "SUCCESS";
            console.log(`[Executor] Workflow ${workflow.id} completed successfully`);
        } catch (error) {
            execution.status = "FAILURE";
            console.error(`[Executor] Workflow ${workflow.id} failed:`, error);
        } finally {
            execution.endTime = new Date();
            await execution.save();
        }
    }
}

main();