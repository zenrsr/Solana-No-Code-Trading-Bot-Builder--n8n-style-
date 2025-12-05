import { ExecutionModel, WorkflowModel } from "db/db"
import { execute } from "./execute";


const main = async () => {
    while (1) {
        const workflows = await WorkflowModel.find({})
        workflows.map(async (workflow) => {
            const trigger = workflow.nodes.find(x => x.data?.kind === "TRIGGER");

            if (!trigger) return null;

            switch (trigger?.type) {
                case "timer":
                    const timeInSeconds = trigger.data?.metadata.time;
                    const execution = ExecutionModel.findOne({
                        workflowId: workflow.id,
                    }).sort({ startTime: 1 })

                    if (!execution) {
                        await execute(workflow.nodes, workflow.edges)
                    }
                    else if (execution.startTime.getSeconds() < Date.now()) {
                        await execute(workflow.nodes, workflow.edges)
                    }
                    break;
                case "price-trigger":
                    break;
                default:
                    break;
            }
        })
    }
}

main()