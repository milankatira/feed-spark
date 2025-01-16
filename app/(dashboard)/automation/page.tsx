import FlowCanvas from "@/components/Automation/FlowCanvas";
import NodePanel from "@/components/Automation/NodePanel";

export default function AutomationPage() {
    return (
        <div className="flex h-screen">
            {/* Left: Workflow Canvas */}
            <div className="w-3/4 bg-gray-900">
                <FlowCanvas />
            </div>

            {/* Right: Settings Panel */}
            <div className="w-1/4 border-l border-gray-700 bg-gray-800">
                <NodePanel />
            </div>
        </div>
    );
}
