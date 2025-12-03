import { Handle, Position } from '@xyflow/react'

export type PriceTriggerMetadata = {
    asset: string, // asset  = SOL
    price: number, // price = 150000000
    decimals: number // decimals = 6
}
const Price = ({ data, isConnectable }: { data: { metadata: PriceTriggerMetadata }, isConnectable: boolean }) => {
    return (
        <div className='bg-white dark:bg-card rounded-lg node-shadow border border-border hover:shadow-lg transition-all duration-200 min-w-[200px] max-w-[240px]'>
            <div className="px-4 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                </div>
                <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground font-medium">Price</div>
                    <div className="font-semibold text-sm text-foreground truncate">{data.metadata.asset} @ ${data.metadata.price}</div>
                </div>
            </div>
            <Handle type="source" position={Position.Right} className="!bg-accent !w-2 !h-2 !border-2 !border-background" />
        </div>
    )
}

export default Price