import { Handle, Position } from "reactflow";

export default function DiscordNode({ data }: any) {
    return (
        <div className="p-4 bg-gray-700 text-white rounded-md shadow-md">
            <div className="font-bold">Discord</div>
            <p className="text-xs">Post messages to Discord servers.</p>
            <Handle type="target" position={Position.Top} />
        </div>
    );
}
