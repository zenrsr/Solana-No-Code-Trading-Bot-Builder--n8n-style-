import { useState } from "react"
import { Button } from "./ui/button"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "./ui/sheet"
import type { NodeKind, NodeMetadata } from "./CreateWorkflow"
import type { TradingMetadata } from "../nodes/actions/Lighter"
import { SUPPORTED_ASSETS } from "./TriggerSheet"
import { Input } from "./ui/input"
import { Label } from "./ui/label"

const SUPPORTED_ACTIONS = [
    {
        id: 'hyperliquid',
        title: "Hyperliquid",
        description: "Place a trade on Hyperliquid",
    },
    {
        id: 'backpack',
        title: "Backpack",
        description: "Place a trade on Backpack",
    },
    {
        id: 'lighter',
        title: "Lighter",
        description: "Place a trade on Lighter",
    }
]



export function ActionSheet
    ({
        onSelect,
    }: {
        onSelect: (kind: NodeKind, metadata: NodeMetadata) => void
    }) {
    const [metadata, setMetadata] = useState<TradingMetadata | {}>({});
    const [selectedAction, setSelectedAction] = useState(SUPPORTED_ACTIONS[0].id);
    return (
        <Sheet defaultOpen={true}>
            <SheetContent className="sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>Action</SheetTitle>
                    <SheetDescription>
                        Select the action for your workflow.
                    </SheetDescription>
                </SheetHeader>
                <div className="space-y-6 p-4">
                    <div className="space-y-2">
                        <Label htmlFor="action-select">Action Type</Label>
                        <Select value={selectedAction} onValueChange={setSelectedAction}>
                            <SelectTrigger id="action-select" className="w-full">
                                <SelectValue placeholder="Select an action" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {SUPPORTED_ACTIONS.map((action) => (
                                        <SelectItem key={action.id} value={action.id}>
                                            {action.title}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    {(selectedAction === 'lighter' || selectedAction === 'hyperliquid' || selectedAction === 'backpack') && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="type-select">Type:</Label>
                                <Select value={metadata?.type} onValueChange={(value) => setMetadata({ ...metadata, type: value })}>
                                    <SelectTrigger id="type-select" className="w-full">
                                        <SelectValue placeholder="Select a type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="long">LONG</SelectItem>
                                            <SelectItem value="short">SHORT</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="quantity-input">Quantity:</Label>
                                <Input
                                    id="quantity-input"
                                    type="number"
                                    value={metadata?.quantity}
                                    onChange={(e) => setMetadata({ ...metadata, quantity: e.target.value })}
                                    className="w-full"
                                    placeholder="Enter quantity"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="symbol-select">Symbol:</Label>
                                <Select value={metadata?.symbol} onValueChange={(value) => setMetadata({ ...metadata, symbol: value })}>
                                    <SelectTrigger id="symbol-select" className="w-full">
                                        <SelectValue placeholder="Select a symbol" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {SUPPORTED_ASSETS.map((asset) => (
                                                <SelectItem key={asset} value={asset}>
                                                    {asset}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}

                </div>

                <SheetFooter>
                    <Button type="submit" onClick={() => onSelect(selectedAction, metadata)} className="w-full">
                        Create Action
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
