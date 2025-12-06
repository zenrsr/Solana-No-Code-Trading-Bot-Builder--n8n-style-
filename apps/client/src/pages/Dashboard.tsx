import { useEffect, useState } from 'react'
import { apiListWorkflows, apiDeleteWorkflow, logout, type Workflow } from '../lib/https'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Loader2, Trash2 } from 'lucide-react'

const Dashboard = () => {
    const [workflows, setWorkflows] = useState<Workflow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [deleting, setDeleting] = useState<string | null>(null)

    const fetchWorkflows = async () => {
        try {
            setLoading(true)
            const list = await apiListWorkflows();
            setWorkflows(list);
        } catch (error: any) {
            setError(error?.response?.data?.error || 'Failed to load workflows');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchWorkflows()
    }, [])

    const handleDelete = async (workflowId: string) => {
        if (!confirm('Are you sure you want to delete this workflow?')) return;

        setDeleting(workflowId);
        try {
            await apiDeleteWorkflow(workflowId);
            setWorkflows(workflows.filter(w => w._id !== workflowId));
        } catch (error: any) {
            setError(error?.response?.data?.error || 'Failed to delete workflow');
        } finally {
            setDeleting(null);
        }
    }

    return (
        <div className='min-h-screen'>
            {/* Header */}
            <header className="border-b bg-background sticky top-0 z-10">
                <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                            <svg className="w-5 h-5 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <span className="font-bold text-xl">TradingFlow</span>
                    </div>
                    <Button variant="outline" onClick={logout}>
                        Logout
                    </Button>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-6 py-8 space-y-6">
                <div className='flex items-center justify-between'>
                    <div>
                        <h2 className='text-2xl font-semibold'>Your Workflows</h2>
                        <p className="text-muted-foreground text-sm mt-1">
                            Create and manage your automated trading bots
                        </p>
                    </div>
                    <Button asChild>
                        <Link to="/create-workflow">
                            + Create Workflow
                        </Link>
                    </Button>
                </div>

                {loading && (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                    </div>
                )}

                {error && (
                    <div className='text-center py-20'>
                        <p className='text-red-500'>{error}</p>
                        <Button variant="outline" className="mt-4" onClick={fetchWorkflows}>
                            Try Again
                        </Button>
                    </div>
                )}

                {!error && !loading && (
                    <div className="space-y-4">
                        {!workflows.length ? (
                            <div className="text-center py-20 bg-card rounded-lg border">
                                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                </div>
                                <h3 className="font-semibold text-lg">No workflows yet</h3>
                                <p className="text-muted-foreground text-sm mt-1 mb-4">
                                    Get started by creating your first trading workflow
                                </p>
                                <Button asChild>
                                    <Link to="/create-workflow">Create Your First Workflow</Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {workflows.map((workflow) => (
                                    <div className='p-5 rounded-lg border bg-card hover:shadow-md transition-shadow' key={workflow._id}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="font-medium text-lg">
                                                    Workflow
                                                </div>
                                                <div className="text-sm text-muted-foreground mt-1">
                                                    <code className="text-xs bg-muted px-2 py-1 rounded">{workflow._id}</code>
                                                </div>
                                                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                                    <span className="flex items-center gap-1">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
                                                        </svg>
                                                        {workflow.nodes.length} nodes
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                                        </svg>
                                                        {workflow.edges.length} connections
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button asChild size='sm' variant='outline'>
                                                    <Link to={`/workflow/${workflow._id}`}>View</Link>
                                                </Button>
                                                <Button asChild size='sm' variant='outline'>
                                                    <Link to={`/workflow/${workflow._id}/executions`}>Executions</Link>
                                                </Button>
                                                <Button
                                                    size='sm'
                                                    variant='destructive'
                                                    disabled={deleting === workflow._id}
                                                    onClick={() => handleDelete(workflow._id)}
                                                >
                                                    {deleting === workflow._id ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="w-4 h-4" />
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    )
}

export default Dashboard