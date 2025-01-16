"use client";

import React, { useCallback } from "react";
import ReactFlow, {
    addEdge,
    Background,
    Controls,
    useEdgesState,
    useNodesState,
    Connection,
    Edge,
} from "reactflow";
import "reactflow/dist/style.css";
import GoogleDriveNode from "./nodes/GoogleDriveNode";
import DiscordNode from "./nodes/DiscordNode";

const nodeTypes = {
    googleDrive: GoogleDriveNode,
    discord: DiscordNode,
};

export default function FlowCanvas() {
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    const onConnect = useCallback(
        (connection: Edge | Connection) =>
            setEdges((eds) => addEdge(connection, eds)),
        [setEdges]
    );

    const initialNodes = [
        {
            id: "1",
            type: "googleDrive",
            data: { label: "Google Drive" },
            position: { x: 100, y: 100 },
        },
        {
            id: "2",
            type: "discord",
            data: { label: "Discord" },
            position: { x: 400, y: 300 },
        },
    ];

    React.useEffect(() => {
        setNodes(initialNodes);
    }, []);

    return (
        <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
        >
            <Background />
            <Controls />
        </ReactFlow>
    );
}
