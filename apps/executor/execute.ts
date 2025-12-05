import { Node } from "db/db";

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



}