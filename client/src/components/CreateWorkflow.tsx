import { useState, useCallback } from 'react';
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { TriggerSheet } from './TriggerSheet';
import Price, { type PriceTriggerMetadata } from '../nodes/triggers/Price';
import Timer, { type TimerTriggerMetadata } from '../nodes/triggers/Timer';
import type { TradingMetadata } from '../nodes/actions/Lighter';
import { ActionSheet } from './ActionSheet';
import Lighter from '../nodes/actions/Lighter';
import Hyperliquid from '../nodes/actions/Hyperliquid';
import Backpack from '../nodes/actions/Backpack';

export type TriggerType = "trigger" | "action";
export type NodeKind = "price-trigger" | "timer" | "hyperliquid" | "backpack" | "lighter";

const nodeTypes = {
    "price-trigger": Price,
    "timer": Timer,
    "hyperliquid": Hyperliquid,
    "backpack": Backpack,
    "lighter": Lighter,
}

interface NodeType {
    id: string,
    type: NodeKind,
    data: {
        kind: TriggerType,
        metadata: NodeMetadata,
        label: string

    },

    position: { x: number; y: number },
}

export type NodeMetadata = TradingMetadata | TimerTriggerMetadata | PriceTriggerMetadata;

interface EdgeType {
    id: string,
    source: string,
    target: string,
}

const POSITION_OFFSET = 100;


const CreateWorkflow = () => {
    const [nodes, setNodes] = useState<NodeType[]>([]);
    const [edges, setEdges] = useState<EdgeType[]>([]);
    const [selectAction, setSelectAction] = useState<{
        position: {
            x: number,
            y: number
        },
        startingNodeId: string,

    } | null>(null);

    const onNodesChange = useCallback(
        (changes: any) => setNodes((nodesSnapshot: any) => applyNodeChanges(changes, nodesSnapshot)),
        [],
    );
    const onEdgesChange = useCallback(
        (changes: any) => setEdges((edgesSnapshot: any) => applyEdgeChanges(changes, edgesSnapshot)),
        [],
    );
    const onConnect = useCallback(
        (params: any) => setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
        [],
    );

    const onConnectEnd = useCallback(
        (params: any, connectionInfo: any) => {

            if (!connectionInfo.isValid) {
                setSelectAction({
                    startingNodeId: connectionInfo.fromNode.id,
                    position: {
                        x: connectionInfo.from.x + POSITION_OFFSET,
                        y: connectionInfo.from.y - POSITION_OFFSET
                    }
                })
                console.log(selectAction)
                console.log(connectionInfo)
            }
        },
        [],
    )

    return (
        <div style={{ width: '100vw', height: '100vh' }}>
            {!nodes.length && <TriggerSheet onSelect={(type, metadata) => setNodes([...nodes, {
                id: Math.random().toString(),
                type,
                data: {
                    kind: "trigger",
                    metadata,
                    label: type,
                },
                position: { x: 0, y: 0 },
            }])} />}
            {selectAction && <ActionSheet onSelect={(type, metadata) => {
                const nodeId = Math.random().toString()
                setNodes([...nodes, {
                    id: nodeId,
                    type,
                    data: {
                        kind: "action",
                        metadata,
                        label: type,
                    },
                    position: selectAction.position,
                }])
                setEdges([...edges, {
                    id: `${selectAction.startingNodeId}-${nodeId}`,
                    source: selectAction.startingNodeId,
                    target: nodeId,
                }])
                setSelectAction(null)
            }} />}
            <ReactFlow
                nodeTypes={nodeTypes}
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onConnectEnd={onConnectEnd}
                fitView
                style={{
                    background: 'radial-gradient(circle at 1px 1px, oklch(0.90 0.005 270) 1px, transparent 0)',
                    backgroundSize: '20px 20px'
                }}
            />
        </div>
    );
}

export default CreateWorkflow