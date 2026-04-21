import React from "react";
import { Handle, Position } from "reactflow";

// Node cho điều kiện (If, While) - Hình thoi (Diamond)
export const ConditionNode = ({ data }) => {
    const text = data.label || "";
    const size = Math.max(120, text.length * 7 + 60);

    return (
        <div style={{ position: "relative", width: size, height: size }}>
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    background: "#fef3c7",
                    border: "2px solid #f59e0b",
                    clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "30% 20%",
                    wordBreak: "break-word",
                    boxSizing: "border-box",
                }}
            >
                {text}
            </div>

            <Handle type="target" position={Position.Top} id="top"
                className="w-2 h-2 !rounded-full !bg-gray-500" />
            <Handle type="target" position={Position.Left} id="loop"
                className="w-2 h-2 !rounded-full !bg-orange-400" />
            <Handle type="source" position={Position.Bottom} id="true"
                className="w-2 h-2 !rounded-full !bg-green-500" />
            <Handle type="source" position={Position.Right} id="false"
                className="w-2 h-2 !rounded-full !bg-red-500" />
        </div>
    );
};

// Node cho hành động (Process)
export const ActionNode = ({ data }) => (
    <div style={{
        padding: "10px 16px",
        minWidth: 120,
        maxWidth: 220,
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        borderRadius: 6,
        background: "#fff",
        border: "2px solid #3b82f6",
        display: "flex",
        alignItems: "center",
        gap: 8,
        wordBreak: "break-word",
    }}>
        <Handle type="target" position={Position.Top}
            className="w-2 h-2 !rounded-full !bg-gray-500" />
        <div style={{ fontSize: 12 }}>{data.label}</div>
        <Handle type="source" position={Position.Bottom}
            className="w-2 h-2 !rounded-full !bg-green-500" />
    </div>
);

export const StartEndNode = ({ data }) => (
    <div style={{
        padding: "10px 24px",
        minWidth: 120,
        borderRadius: 999,
        background: "#f0fdf4",
        border: "2px solid #22c55e",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    }}>
        <Handle type="target" position={Position.Top}
            className="w-2 h-2 !rounded-full !bg-gray-400" />
        <div style={{ fontSize: 12, fontWeight: 700, color: "#15803d" }}>
            {data.label}
        </div>
        <Handle type="source" position={Position.Bottom}
            className="w-2 h-2 !rounded-full !bg-green-500" />
    </div>
);