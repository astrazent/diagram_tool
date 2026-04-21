import React from "react";
import { BaseEdge, EdgeLabelRenderer } from "reactflow";

export const LoopBackEdge = ({ id, sourceX, sourceY, targetX, targetY, markerEnd, style, label }) => {
    const leftX = Math.min(sourceX, targetX) - 80;  // lề trái, tránh đè lên node
    const path = `M${sourceX},${sourceY} L${sourceX},${sourceY+20} L${leftX},${sourceY+20} L${leftX},${targetY} L${targetX},${targetY}`;
    const labelX = leftX - 30;
    const labelY = (sourceY + targetY) / 2;

    return (
        <>
            <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
            {label && (
                <EdgeLabelRenderer>
                    <div style={{
                        position: "absolute",
                        transform: `translate(-50%,-50%) translate(${labelX}px,${labelY}px)`,
                        fontSize: 11, color: "#f97316",
                        background: "rgba(255,255,255,0.85)",
                        padding: "1px 4px", borderRadius: 3,
                        pointerEvents: "none",
                    }}>
                        {label}
                    </div>
                </EdgeLabelRenderer>
            )}
        </>
    );
};