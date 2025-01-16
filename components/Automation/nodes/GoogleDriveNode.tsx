import { Handle, Position } from "reactflow";

export default function GoogleDriveNode({ data }: any) {
    return (
        <div className="p-4 bg-gray-700 text-white rounded-md shadow-md">
            <div className="font-bold">Google Drive</div>
            <p className="text-xs">Trigger actions or create files/folders.</p>
            <Handle type="source" position={Position.Bottom} />
        </div>
    );
}
