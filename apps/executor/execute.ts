import { executeLighter } from "./executors/lighter/lighter";
import { executeHyperliquid } from "./executors/hyperliquid/hyperliquid";
import { executeBackpack } from "./executors/backpack/backpack";

export type NodeDocument = {
    id: string;
    type: string;
    credentials?: any;
    data: {
        metadata?: any;
        kind?: "ACTION" | "TRIGGER" | null | undefined;
    };
    nodeId: string;
};

type EdgeDocument = {
    source: string;
    target: string;
}

export async function execute(nodes: NodeDocument[], edges: EdgeDocument[]) {
    const trigger = nodes.find(x => x.data.kind === "TRIGGER");
    if (!trigger) {
        return;
    }
    await executeRecursive(trigger.id, nodes, edges)
}

export async function executeRecursive(sourceId: string, nodes: NodeDocument[], edges: EdgeDocument[]) {

    const nodesToExecute = edges.filter(({ source }) => source === sourceId)?.map(({ target }) => target)

    await Promise.all(nodesToExecute.map(async (nodeClientId) => {
        const node = nodes.find(({ id }) => id === nodeClientId);
        if (!node) return;

        const metadata = node.data.metadata || {};
        const symbol = metadata.symbol || 'SOL';
        const quantity = metadata.quantity || 0;
        const type = metadata.type || 'LONG';

        switch (node.type) {
            case "lighter":
                await executeLighter(
                    symbol,
                    quantity,
                    type,
                    node.credentials?.API_KEY
                );
                break;

            case "hyperliquid":
                await executeHyperliquid(
                    symbol,
                    quantity,
                    type,
                    node.credentials?.PRIVATE_KEY
                );
                break;

            case "backpack":
                await executeBackpack(
                    symbol,
                    quantity,
                    type,
                    {
                        apiKey: node.credentials?.API_KEY,
                        apiSecret: node.credentials?.API_SECRET,
                    }
                );
                break;

            default:
                console.log(`[Execute] Unknown action type: ${node.type}`);
        }
    }))

    await Promise.all(nodesToExecute?.map(nodeId => executeRecursive(nodeId, nodes, edges)) || [])

}