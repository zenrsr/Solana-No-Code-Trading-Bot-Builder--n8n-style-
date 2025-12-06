import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { TriggerSheet } from './TriggerSheet';
import Price from '../nodes/triggers/Price';
import Timer from '../nodes/triggers/Timer';
import { ActionSheet } from './ActionSheet';
import Lighter from '../nodes/actions/Lighter';
import Hyperliquid from '../nodes/actions/Hyperliquid';
import Backpack from '../nodes/actions/Backpack';
import { Button } from './ui/button';
import { apiCreateWorkflow, getAuthToken } from '../lib/https';
import type { PriceTriggerMetadata, TimerTriggerMetadata, TradingMetadata } from 'common/types';

export type TriggerType = "trigger" | "action";
export type NodeKind = "price-trigger" | "timer" | "hyperliquid" | "backpack" | "lighter";

export const nodeTypes = {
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
    credentials?: Record<string, string>, // API credentials for exchange actions
}

export type NodeMetadata = TradingMetadata | TimerTriggerMetadata | PriceTriggerMetadata;

interface EdgeType {
    id: string,
    source: string,
    target: string,
}

const POSITION_OFFSET = 100;

// Node type to nodeId mapping (from MongoDB)
const NODE_TYPE_TO_ID: Record<string, string> = {
    'timer': '6918df017381bb18f54d7670',
    'price-trigger': '6918df017381bb18f54d7670', // Update with actual ID
    'lighter': '6918df357381bb18f54d7671',
    'hyperliquid': '6918df357381bb18f54d7671', // Update with actual ID
    'backpack': '6918df357381bb18f54d7671', // Update with actual ID
}

const CreateWorkflow = () => {
    const navigate = useNavigate();
    const [nodes, setNodes] = useState<NodeType[]>([]);
    const [edges, setEdges] = useState<EdgeType[]>([]);
    const [selectAction, setSelectAction] = useState<{
        position: { x: number, y: number },
        startingNodeId: string,
    } | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isAuthenticated = !!getAuthToken();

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
        (_event: any, connectionInfo: any) => {
            if (!connectionInfo.isValid) {
                setSelectAction({
                    startingNodeId: connectionInfo.fromNode.id,
                    position: {
                        x: connectionInfo.from.x + POSITION_OFFSET,
                        y: connectionInfo.from.y - POSITION_OFFSET
                    }
                })
            }
        },
        [],
    );

    const handleSaveWorkflow = async () => {
        if (!isAuthenticated) {
            navigate('/auth');
            return;
        }

        if (nodes.length === 0) {
            setError('Please add at least one node to your workflow');
            return;
        }

        setSaving(true);
        setError(null);

        try {
            // Transform nodes to match backend schema
            const transformedNodes = nodes.map(node => ({
                id: node.id,
                nodeId: NODE_TYPE_TO_ID[node.type] || node.type,
                position: node.position,
                data: {
                    kind: node.data.kind === 'trigger' ? 'TRIGGER' : 'ACTION',
                    metadata: node.data.metadata
                },
                credentials: node.credentials || {},
                type: node.type
            }));

            const transformedEdges = edges.map(edge => ({
                id: edge.id,
                source: edge.source,
                target: edge.target
            }));

            await apiCreateWorkflow({
                nodes: transformedNodes,
                edges: transformedEdges
            });

            navigate('/dashboard');
        } catch (err: any) {
            setError(err?.response?.data?.error?.message || 'Failed to save workflow');
            console.error('Save error:', err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div style={{ width: '100vw', height: '100vh' }} className="relative">
            {/* Header Toolbar */}
            <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
                        ← Back
                    </Button>
                    <h2 className="text-lg font-semibold bg-background/80 backdrop-blur-sm px-3 py-1 rounded">
                        Create Workflow
                    </h2>
                </div>
                <div className="flex items-center gap-2">
                    {error && (
                        <span className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded">
                            {error}
                        </span>
                    )}
                    <Button
                        onClick={handleSaveWorkflow}
                        disabled={saving || nodes.length === 0}
                        className="shadow-lg"
                    >
                        {saving ? 'Saving...' : 'Save Workflow'}
                    </Button>
                </div>
            </div>

            {/* Trigger Sheet */}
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

            {/* Action Sheet */}
            {selectAction && <ActionSheet onSelect={(type, metadata, credentials) => {
                const nodeId = Math.random().toString()
                setNodes([...nodes, {
                    id: nodeId,
                    type,
                    data: {
                        kind: "action",
                        metadata,
                        label: type,
                    },
                    credentials, // Store credentials in the node
                    position: selectAction.position,
                }])
                setEdges([...edges, {
                    id: `${selectAction.startingNodeId}-${nodeId}`,
                    source: selectAction.startingNodeId,
                    target: nodeId,
                }])
                setSelectAction(null)
            }} />}

            {/* ReactFlow Canvas */}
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

            {/* Node Count Indicator */}
            <div className="absolute bottom-4 left-4 text-sm text-muted-foreground bg-background/80 backdrop-blur-sm px-3 py-1 rounded">
                {nodes.length} node{nodes.length !== 1 ? 's' : ''} • {edges.length} connection{edges.length !== 1 ? 's' : ''}
            </div>
        </div>
    );
}

export default CreateWorkflow