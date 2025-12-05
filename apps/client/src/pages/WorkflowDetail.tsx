import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom"
import { apiGetWorkflow, type Workflow } from "../lib/https";
import { Button } from "../components/ui/button";
import { Loader2 } from "lucide-react";
import { ReactFlow } from "@xyflow/react";
import { nodeTypes } from "../components/CreateWorkflow";

const WorkflowDetail = () => {
    const params = useParams()
    const workflowId = params.workflowId as string | undefined;
    const [workflow, setWorkflow] = useState<Workflow | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!workflowId) return;
        (async () => {
            try {
                setLoading(true)
                const workflow = await apiGetWorkflow(workflowId)
                setWorkflow(workflow)
            } catch (error: any) {
                setError(error?.response?.data?.message || "Something went wrong in loading workflow")
            } finally {
                setLoading(false)
            }
        })()
    }, [workflowId])

    return (
        <div className="min-h-screen p-6 space-y-4">
            <div className="flex item-center justify-between">
                <h2 className="text-2xl font-semibold">
                    Workflow
                </h2>
                <div className="flex gap-2">
                    {workflowId ? (
                        <Button asChild variant="outline" size='sm'>
                            <Link to={`/workflow/${workflowId}/executions`}>View Executions</Link>
                        </Button>
                    ) : null}
                    <Button asChild variant="link" size='sm'>
                        <Link to="/dashboard">Back to Dashboard</Link>
                    </Button>
                </div>
            </div>
            {loading ? (
                <div className="flex items-center justify-center h-full">
                    <Loader2 className="animate-spin" />
                </div>
            ) : null}
            {error ? (
                <div className="flex items-center justify-center h-full">
                    <p className="text-red-500">{error}</p>
                </div>
            ) : null}
            {!loading && !error && workflow ? (
                <div className="space-y-4">
                    <div className="text-sm text-muted-foreground">
                        ID: {workflow._id}
                    </div>
                    <div className="h-[70vh] rounded-xl bg-card border shadow-sm">
                        <ReactFlow
                            nodes={workflow.nodes}
                            edges={workflow.edges}
                            nodeTypes={nodeTypes}
                            fitView
                        />
                    </div>
                </div>
            ) : null}
        </div>
    )
}

export default WorkflowDetail