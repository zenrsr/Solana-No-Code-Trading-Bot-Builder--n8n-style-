import { useEffect, useState } from 'react'
import { apiListWorkflows, type Workflow } from '../lib/https'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'

const Dashboard = () => {
    const [workflows, setWorkflows] = useState<Workflow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        (async () => {
            try {
                const list = await apiListWorkflows();
                setWorkflows(list);
            } catch (error: any) {
                setError(error.response.data.message || 'Failed to load Workflow');
            } finally {
                setLoading(false);
            }
        })()
    }, [])
    return (
        <div className='min-h-screen p-6 space-y-6'>
            <div className='flex items-center justify-between'>
                <h2 className='text-2xl font-semibold'>Your Workflows</h2>
                <Link to="/create-workflow" className='px-4 py-2 text-white bg-blue-500 rounded hover:bg-blue-600'>Create Workflow</Link>
            </div>
            {loading ? <div>Loading...</div> : null}
            {error ? <div className='text-red-500'>{error}</div> : null}
            {!error && !loading && (
                <div className="grid gap-3 ">
                    {!workflows.length ? (<div className='text-muted-foreground'>No workflows found</div>) : (
                        workflows!.map((workflow) => (
                            <div className='p-4 rounded border bg-card ' key={workflow._id}>
                                <div className="flex item-center justify-between">
                                    <div>
                                        <div className="font-medium">
                                            Workflow {workflow._id}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            {workflow.nodes.length} nodes .-. {workflow.edges.length} edges
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button asChild size='sm' variant={'outline'}>
                                            <Link to={`/workflow/${workflow._id}`}>Open</Link>
                                        </Button>
                                        <Button asChild size='sm' variant={'outline'}>
                                            <Link to={`/workflow/${workflow._id}/executions`}>Executions</Link>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    )
}

export default Dashboard