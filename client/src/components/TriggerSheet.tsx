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
import type { TimerTriggerMetadata } from "../nodes/triggers/Timer"
import type { PriceTriggerMetadata } from "../nodes/triggers/Price"
import { Input } from "./ui/input"
import { Label } from "./ui/label"

const SUPPORTED_TRIGGER = [
    {
        id: 'timer',
        title: "Timer",
        description: "Trigger the workflow at a specific time",
    },
    {
        id: 'price-trigger',
        title: "Price",
        description: "Trigger the workflow when the price of a token changes",
    }
]

export const SUPPORTED_ASSETS = ['BTC', 'ETH', 'SOL']

export function TriggerSheet({
    onSelect,
}: {
    onSelect: (kind: NodeKind, metadata: NodeMetadata) => void
}) {
    const [metadata, setMetadata] = useState<TimerTriggerMetadata | PriceTriggerMetadata>({
        timer: 3600
    });
    const [selectedTrigger, setSelectedTrigger] = useState(SUPPORTED_TRIGGER[0].id);
    return (
        <Sheet defaultOpen={true}>
            <SheetContent className="sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>Trigger</SheetTitle>
                    <SheetDescription>
                        Select the trigger for your workflow.
                    </SheetDescription>
                </SheetHeader>
                <div className="space-y-6 p-4">
                    <div className="space-y-2">
                        <Label htmlFor="trigger-select">Trigger Type</Label>
                        <Select value={selectedTrigger} onValueChange={setSelectedTrigger}>
                            <SelectTrigger id="trigger-select" className="w-full">
                                <SelectValue placeholder="Select a trigger" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {SUPPORTED_TRIGGER.map((trigger) => (
                                        <SelectItem key={trigger.id} value={trigger.id}>
                                            {trigger.title}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    {selectedTrigger === 'timer' && (
                        <div className="space-y-2">
                            <Label htmlFor="timer-seconds">Number of seconds of which to run the timer:</Label>
                            <Input
                                id="timer-seconds"
                                type="number"
                                value={metadata.timer}
                                onChange={(e) => setMetadata({ ...metadata, timer: Number(e.target.value) })}
                                className="w-full"
                            />
                        </div>
                    )}

                    {selectedTrigger === 'price-trigger' && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="price-input">Price:</Label>
                                <Input
                                    id="price-input"
                                    type="number"
                                    value={metadata.price}
                                    onChange={(e) => setMetadata({ ...metadata, price: Number(e.target.value) })}
                                    className="w-full"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="asset-select">Asset:</Label>
                                <Select value={metadata.asset} onValueChange={(value) => setMetadata({ ...metadata, asset: value })}>
                                    <SelectTrigger id="asset-select" className="w-full">
                                        <SelectValue placeholder="Select an asset" />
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
                    <Button type="submit" onClick={() => onSelect(selectedTrigger, metadata)} className="w-full">
                        Create Workflow
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
