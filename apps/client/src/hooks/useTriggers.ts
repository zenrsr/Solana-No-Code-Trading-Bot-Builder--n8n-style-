import { useEffect, useMemo, useState } from "react";
import { apiGetNodes } from "../lib/https";

type NodeType = "ACTION" | "TRIGGER";

export type NodeDocument = {
    _id: string;
    title: string;
    description: string;
    type: string;
    kind: NodeType;
    metadataSchema?: Array<{ kind: "string" | "number" | "boolean" | "select"; title: string; description?: string }>;
    credentialsType?: Array<{ title: string; required: boolean }>;
};

export type TriggerItem = {
    id: string;
    title: string;
    description: string;
    node: NodeDocument;
};

export function useTriggers() {
    const [items, setItems] = useState<TriggerItem[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        (async () => {
            try {
                const nodes = await apiGetNodes();
                const triggers = nodes
                    .filter((n: any) => n.type === "TRIGGER")
                    .map((n: any) => ({
                        id: n._id,
                        title: n.title,
                        description: n.description,
                        node: n,
                    }));
                setItems(triggers);
            } catch (error) {
                console.error("Failed to load triggers", error);
            } finally {
                setIsLoading(false);
            }
        })();
    }, []);

    return { items, isLoading };
}
