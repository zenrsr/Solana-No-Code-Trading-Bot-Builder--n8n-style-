import { Handle, Position } from '@xyflow/react'
import { SUPPORTED_ASSETS } from '../../components/TriggerSheet'


export type TradingMetadata = {
    type: 'LONG' | 'SHORT',
    quantity: number,
    symbol: typeof SUPPORTED_ASSETS[number]

}

const Lighter = (
    { data }: { data: { metadata: TradingMetadata } }
) => {
    return <div className='bg-white dark:bg-card rounded-lg node-shadow border border-border hover:shadow-lg transition-all duration-200 min-w-[240px] max-w-[280px]'>
        <div className="px-4 py-3 border-b border-border flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
            </div>
            <div className="flex-1 min-w-0">
                <div className="text-xs text-muted-foreground font-medium">Lighter</div>
                <div className="font-semibold text-sm text-foreground truncate capitalize">{data.metadata.type?.toLowerCase() || 'Trade'}</div>
            </div>
        </div>
        <div className="px-4 py-3 space-y-2.5">
            <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Symbol</span>
                <span className="text-sm font-medium text-foreground">{data.metadata.symbol || '—'}</span>
            </div>
            <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Quantity</span>
                <span className="text-sm font-medium text-foreground">{data.metadata.quantity || '—'}</span>
            </div>
        </div>
        <Handle type="source" position={Position.Right} className="!bg-primary !w-2 !h-2 !border-2 !border-background" />
        <Handle type="target" position={Position.Left} className="!bg-primary !w-2 !h-2 !border-2 !border-background" />
    </div>
}

export default Lighter