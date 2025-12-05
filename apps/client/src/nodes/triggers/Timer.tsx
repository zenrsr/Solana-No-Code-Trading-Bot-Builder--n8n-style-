import { Handle, Position } from '@xyflow/react'
import type { TimerTriggerMetadata } from "common/types"


const Timer = ({ data, isConnectable }: { data: { metadata: TimerTriggerMetadata }, isConnectable: boolean }) => {
    return (
        <div className='bg-white dark:bg-card rounded-lg node-shadow border border-border hover:shadow-lg transition-all duration-200 min-w-[200px] max-w-[240px]'>
            <div className="px-4 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground font-medium">Timer</div>
                    <div className="font-semibold text-sm text-foreground truncate">Every {data.metadata.timer}s</div>
                </div>
            </div>
            <Handle type="source" position={Position.Right} className="!bg-primary !w-2 !h-2 !border-2 !border-background" />
        </div>
    )
}

export default Timer