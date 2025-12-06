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
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { SUPPORTED_ACTIONS, SUPPORTED_ASSETS, type TradingMetadata } from "common/types"

// Credential types for each exchange
export type Credentials = {
    API_KEY?: string;
    API_SECRET?: string;
    PRIVATE_KEY?: string;
    ACCOUNT_INDEX?: number;
    API_KEY_INDEX?: number;
}

// Credential requirements per exchange
const CREDENTIAL_CONFIG: Record<string, { fields: { key: keyof Credentials; label: string; placeholder: string; type?: string; helpText?: string }[] }> = {
    lighter: {
        fields: [
            { key: 'API_KEY', label: 'Private Key', placeholder: 'Your 80-character Lighter private key', type: 'password', helpText: 'Find this in your Lighter account settings' },
            { key: 'ACCOUNT_INDEX', label: 'Account Index', placeholder: 'e.g., 270', type: 'number', helpText: 'Your unique account number from Lighter portfolio' },
            { key: 'API_KEY_INDEX', label: 'API Key Index', placeholder: 'e.g., 0, 1, 2', type: 'number', helpText: 'Which API key to use (usually 0 for first key)' }
        ]
    },
    hyperliquid: {
        fields: [
            { key: 'PRIVATE_KEY', label: 'Private Key', placeholder: 'Enter your wallet private key', type: 'password' }
        ]
    },
    backpack: {
        fields: [
            { key: 'API_KEY', label: 'API Key (Public)', placeholder: 'Base64 encoded public key' },
            { key: 'API_SECRET', label: 'API Secret (Seed)', placeholder: 'Base64 encoded private key', type: 'password' }
        ]
    }
}

export function ActionSheet({
    onSelect,
}: {
    onSelect: (kind: NodeKind, metadata: NodeMetadata, credentials?: Credentials) => void
}) {
    const [metadata, setMetadata] = useState<TradingMetadata | {}>({});
    const [credentials, setCredentials] = useState<Credentials>({});
    const [selectedAction, setSelectedAction] = useState(SUPPORTED_ACTIONS[0].id);

    const credentialFields = CREDENTIAL_CONFIG[selectedAction]?.fields || [];

    const handleSubmit = () => {
        onSelect(selectedAction as NodeKind, metadata as NodeMetadata, credentials);
    };

    return (
        <Sheet defaultOpen={true}>
            <SheetContent className="sm:max-w-md overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Action</SheetTitle>
                    <SheetDescription>
                        Configure the action for your workflow.
                    </SheetDescription>
                </SheetHeader>
                <div className="space-y-6 p-4">
                    {/* Exchange Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="action-select">Exchange</Label>
                        <Select value={selectedAction} onValueChange={(value) => {
                            setSelectedAction(value);
                            setCredentials({}); // Reset credentials when changing exchange
                        }}>
                            <SelectTrigger id="action-select" className="w-full">
                                <SelectValue placeholder="Select an exchange" />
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

                    {/* Trade Configuration */}
                    {(selectedAction === 'lighter' || selectedAction === 'hyperliquid' || selectedAction === 'backpack') && (
                        <div className="space-y-4">
                            <div className="text-sm font-medium text-muted-foreground">Trade Settings</div>

                            <div className="space-y-2">
                                <Label htmlFor="type-select">Direction</Label>
                                <Select value={(metadata as any)?.type} onValueChange={(value) => setMetadata({ ...metadata, type: value })}>
                                    <SelectTrigger id="type-select" className="w-full">
                                        <SelectValue placeholder="Select direction" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="LONG">LONG (Buy)</SelectItem>
                                            <SelectItem value="SHORT">SHORT (Sell)</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="quantity-input">Quantity</Label>
                                <Input
                                    id="quantity-input"
                                    type="number"
                                    value={(metadata as any)?.quantity || ''}
                                    onChange={(e) => setMetadata({ ...metadata, quantity: parseFloat(e.target.value) || 0 })}
                                    className="w-full"
                                    placeholder="Enter quantity"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="symbol-select">Symbol</Label>
                                <Select value={(metadata as any)?.symbol} onValueChange={(value) => setMetadata({ ...metadata, symbol: value })}>
                                    <SelectTrigger id="symbol-select" className="w-full">
                                        <SelectValue placeholder="Select symbol" />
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

                    {/* Credential Inputs */}
                    {credentialFields.length > 0 && (
                        <div className="space-y-4 border-t pt-4">
                            <div className="text-sm font-medium text-muted-foreground">API Credentials</div>
                            <p className="text-xs text-muted-foreground">
                                ⚠️ Testnet credentials recommended for testing
                            </p>

                            {credentialFields.map((field) => (
                                <div key={field.key} className="space-y-1">
                                    <Label htmlFor={`credential-${field.key}`}>{field.label}</Label>
                                    <Input
                                        id={`credential-${field.key}`}
                                        type={field.type === 'number' ? 'number' : field.type || 'text'}
                                        value={credentials[field.key] ?? ''}
                                        onChange={(e) => {
                                            const value = field.type === 'number'
                                                ? (e.target.value ? parseInt(e.target.value, 10) : undefined)
                                                : e.target.value;
                                            setCredentials({ ...credentials, [field.key]: value });
                                        }}
                                        className="w-full font-mono text-sm"
                                        placeholder={field.placeholder}
                                    />
                                    {field.helpText && (
                                        <p className="text-xs text-muted-foreground">{field.helpText}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <SheetFooter>
                    <Button type="submit" onClick={handleSubmit} className="w-full">
                        Create Action
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
