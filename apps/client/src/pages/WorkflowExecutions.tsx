import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiListExecutions } from '../lib/https'
import { Button } from '../components/ui/button'
import { Loader2 } from 'lucide-react'

type Execution = {
    _id: string
    workflowId: string
    status: 'PENDING' | 'SUCCESS' | 'FAILURE'
    startTime: string
    endTime?: string
}

const WorkflowExecutions = () => {
    const { workflowId } = useParams<{ workflowId: string }>()
    const [executions, setExecutions] = useState<Execution[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!workflowId) return

        const fetchExecutions = async () => {
            try {
                setLoading(true)
                const data = await apiListExecutions(workflowId)
                setExecutions(data)
            } catch (err: any) {
                setError(err?.response?.data?.error || 'Failed to load executions')
            } finally {
                setLoading(false)
            }
        }

        fetchExecutions()
    }, [workflowId])

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString()
    }

    const getStatusBadge = (status: Execution['status']) => {
        const styles = {
            PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
            SUCCESS: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            FAILURE: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        }
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
                {status}
            </span>
        )
    }

    const getDuration = (start: string, end?: string) => {
        if (!end) return 'In progress'
        const ms = new Date(end).getTime() - new Date(start).getTime()
        if (ms < 1000) return `${ms}ms`
        return `${(ms / 1000).toFixed(2)}s`
    }

    return (
        <div className="min-h-screen p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold">Workflow Executions</h2>
                    <p className="text-muted-foreground text-sm mt-1">
                        Execution history for workflow {workflowId?.slice(0, 8)}...
                    </p>
                </div>
                <div className="flex gap-2">
                    {workflowId && (
                        <Button asChild variant="outline" size="sm">
                            <Link to={`/workflow/${workflowId}`}>View Workflow</Link>
                        </Button>
                    )}
                    <Button asChild variant="link" size="sm">
                        <Link to="/dashboard">Back to Dashboard</Link>
                    </Button>
                </div>
            </div>

            {loading && (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
            )}

            {error && (
                <div className="text-center py-20">
                    <p className="text-red-500">{error}</p>
                </div>
            )}

            {!loading && !error && (
                <div className="space-y-4">
                    {executions.length === 0 ? (
                        <div className="text-center py-20 bg-card rounded-lg border">
                            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            <h3 className="font-semibold text-lg">No executions yet</h3>
                            <p className="text-muted-foreground text-sm mt-1">
                                This workflow hasn't been executed yet. Executions will appear here once triggered.
                            </p>
                        </div>
                    ) : (
                        <div className="bg-card rounded-lg border overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-muted/50">
                                    <tr>
                                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Execution ID</th>
                                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Status</th>
                                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Started</th>
                                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Duration</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {executions.map((execution) => (
                                        <tr key={execution._id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-4 py-4">
                                                <code className="text-sm bg-muted px-2 py-1 rounded">
                                                    {execution._id.slice(0, 12)}...
                                                </code>
                                            </td>
                                            <td className="px-4 py-4">
                                                {getStatusBadge(execution.status)}
                                            </td>
                                            <td className="px-4 py-4 text-sm text-muted-foreground">
                                                {formatDate(execution.startTime)}
                                            </td>
                                            <td className="px-4 py-4 text-sm text-muted-foreground">
                                                {getDuration(execution.startTime, execution.endTime)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default WorkflowExecutions