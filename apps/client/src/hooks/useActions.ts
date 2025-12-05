import { useEffect, useMemo, useState } from "react";
import { apiGetNodes } from "../lib/https";

type NodeType = "ACTION" | "TRIGGER";

export type NodeDocument = {
    _id: string;
    title: string;
    description: string;
    kind: NodeType;
    type: string;
    credentialsType?: Array<{ title: string; required: boolean }>;
    metadataSchema?: Array<{ kind: "string" | "number" | "boolean" | "select"; title: string; description?: string }>;
};

export type ActionItem = {
    id: string;
    title: string;
    description: string;
    node: NodeDocument;
};

export function useActions() {
    const [items, setItems] = useState<ActionItem[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        (async () => {
            try {
                const nodes = await apiGetNodes();
                const actions = nodes
                    .filter((n: any) => n.type === "ACTION")
                    .map((n: any) => ({
                        id: n._id,
                        title: n.title,
                        description: n.description,
                        node: n,
                    }));
                setItems(actions);
            } catch (error) {
                console.error("Failed to load actions", error);
            } finally {
                setIsLoading(false);
            }
        })();
    }, []);

    return { items, isLoading };
}
