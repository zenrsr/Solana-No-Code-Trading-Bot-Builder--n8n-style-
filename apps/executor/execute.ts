import { executeLighter } from "./executors/lighter/lighter";
import { executeHyperliquid } from "./executors/hyperliquid/hyperliquid";
import { executeBackpack } from "./executors/backpack/backpack";
import { createLogger } from "./utils/logger";

const logger = createLogger('Execute');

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

export type ExecutionResult = {
    nodeId: string;
    success: boolean;
    error?: string;
    result?: any;
};

async function withRetry<T>(
    fn: () => Promise<T>,
    options: { maxRetries: number; baseDelayMs: number; maxDelayMs: number }
): Promise<T> {
    let lastError: Error;
    for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error: any) {
            lastError = error;
            if (attempt < options.maxRetries && isRetryableError(error)) {
                const delay = Math.min(
                    options.baseDelayMs * Math.pow(2, attempt),
                    options.maxDelayMs
                );
                logger.warn(`Retry ${attempt + 1}/${options.maxRetries} after ${delay}ms`, { error: error.message });
                await new Promise(r => setTimeout(r, delay));
            } else {
                throw error;
            }
        }
    }
    throw lastError!;
}

function isRetryableError(error: any): boolean {
    const retryableMessages = ['ECONNREFUSED', 'ETIMEDOUT', 'rate limit', '429', '503', 'socket hang up', 'network error'];
    const msg = error.message?.toLowerCase() || '';
    const code = error.code || '';
    return retryableMessages.some(m => msg.includes(m)) || retryableMessages.some(m => code.includes(m));
}

export async function execute(nodes: NodeDocument[], edges: EdgeDocument[]): Promise<ExecutionResult[]> {
    const trigger = nodes.find(x => x.data.kind === "TRIGGER");
    if (!trigger) {
        logger.warn("No trigger node found in workflow");
        return [];
    }
    return await executeRecursive(trigger.id, nodes, edges);
}

export async function executeRecursive(sourceId: string, nodes: NodeDocument[], edges: EdgeDocument[]): Promise<ExecutionResult[]> {
    const results: ExecutionResult[] = [];
    const nodesToExecute = edges.filter(({ source }) => source === sourceId)?.map(({ target }) => target);

    await Promise.all(nodesToExecute.map(async (nodeClientId) => {
        const node = nodes.find(({ id }) => id === nodeClientId);
        if (!node) return;

        const metadata = node.data.metadata || {};
        const symbol = metadata.symbol || 'SOL';
        const quantity = metadata.quantity || 0;
        const type = metadata.type || 'LONG';

        const result: ExecutionResult = {
            nodeId: node.id,
            success: false
        };

        try {
            await withRetry(async () => {
                switch (node.type) {
                    case "lighter":
                        const lighterResult = await executeLighter(
                            symbol,
                            quantity,
                            type,
                            node.credentials?.API_KEY,
                            node.credentials?.ACCOUNT_INDEX,
                            node.credentials?.API_KEY_INDEX
                        );
                        if (!lighterResult.success) throw new Error(lighterResult.error || 'Lighter execution failed');
                        result.result = lighterResult.orderResult;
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
                        logger.warn(`Unknown action type: ${node.type}`);
                        throw new Error(`Unknown action type: ${node.type}`);
                }
            }, { maxRetries: 3, baseDelayMs: 1000, maxDelayMs: 5000 });

            result.success = true;
            logger.info(`Successfully executed action node`, { nodeId: node.id, type: node.type });

        } catch (error: any) {
            result.success = false;
            result.error = error.message;
            logger.error(`Failed to execute node`, { nodeId: node.id, error: error.message });
        }

        results.push(result);
    }));

    const recursiveResults = await Promise.all(nodesToExecute?.map(nodeId => executeRecursive(nodeId, nodes, edges)) || []);
    return results.concat(recursiveResults.flat());
}