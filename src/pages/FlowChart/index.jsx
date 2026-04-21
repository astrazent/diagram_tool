import React, { useState, useCallback, useEffect, useRef } from "react";
import ReactFlow, {
    Background,
    Controls,
    useNodesState,
    useEdgesState,
    ReactFlowProvider,
} from "reactflow";
import "reactflow/dist/style.css";
import { AiOutlineInfoCircle } from "react-icons/ai";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import "prismjs/components/prism-python";
import Editor from "@monaco-editor/react";
import {
    ConditionNode,
    ActionNode,
    StartEndNode,
} from "~/components/FlowChart/LogicNodes";
import { toPng } from "html-to-image";
import { parsePseudoCode } from "~/components/FlowChart/parsePseudoCode";
import { LoopBackEdge } from "~/components/FlowChart/LoopBackEdge";

const PSEUDO_EXAMPLE = `if (trời mưa AND gió mạnh):
    mang áo mưa
    if (ô thủng OR áo mưa rách):
        đi mua đồ mới
    else:
        đi tiếp

elif (trời mưa AND không có ô):
    đứng chờ
    while (chưa có xe):
        gọi taxi
        đợi 5 phút

else:
    đi chơi bình thường`;
const edgeTypes = { loopBack: LoopBackEdge };
const nodeTypes = {
    condition: ConditionNode,
    action: ActionNode,
    startEnd: StartEndNode,
};

const normalizeIndent = (str) => {
    return str
        .split("\n")
        .map((line) => line.replace(/\t/g, "    "))
        .join("\n");
};

const FlowchartInner = () => {
    const [text, setText] = useState(
        `if (trời mưa):
    mang ô
else:
    không mang ô`,
    );

    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [autoCompile, setAutoCompile] = useState(true);
    const [sidebarWidth, setSidebarWidth] = useState(320);
    const isResizing = useRef(false);
    const helpRef = useRef(null);
    const [showHelp, setShowHelp] = useState(false);
    const [isHover, setIsHover] = useState(false);
    const flowRef = useRef(null);
    const exportImage = async () => {
        if (!flowRef.current) return;

        const dataUrl = await toPng(flowRef.current, {
            backgroundColor: "#ffffff",
            pixelRatio: 2,
        });

        const link = document.createElement("a");
        link.download = "flowchart.png";
        link.href = dataUrl;
        link.click();
    };
    // =========================
    // HISTORY STACK (UNDO)
    // =========================
    const historyRef = useRef([]);
    const historyIndexRef = useRef(-1);

    const pushHistory = useCallback((n, e) => {
        historyRef.current = historyRef.current.slice(
            0,
            historyIndexRef.current + 1,
        );

        historyRef.current.push({
            nodes: structuredClone(n),
            edges: structuredClone(e),
        });

        historyIndexRef.current = historyRef.current.length - 1;
    }, []);

    // =========================
    // COMPILE PSEUDO CODE
    // =========================
    const compile = useCallback(
        (inputText) => {
            const { nodes: n, edges: e } = parsePseudoCode(inputText);

            setNodes(n);
            setEdges(e);

            pushHistory(n, e);
        },
        [pushHistory, setNodes, setEdges],
    );

    // initial compile
    useEffect(() => {
        compile(text);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // =========================
    // CUSTOM NODE CHANGE HANDLER
    // =========================
    const handleNodesChange = useCallback(
        (changes) => {
            onNodesChange(changes);

            const hasDragEnd = changes.some(
                (c) => c.type === "position" && c.dragging === false,
            );

            if (hasDragEnd) {
                setNodes((currNodes) => {
                    pushHistory(currNodes, edges);
                    return currNodes;
                });
            }
        },
        [onNodesChange, pushHistory, edges, setNodes],
    );

    // =========================
    // UNDO (CTRL + Z)
    // =========================
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (!helpRef.current) return;

            if (!helpRef.current.contains(e.target)) {
                setShowHelp(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    useEffect(() => {
        const onDown = () => {
            document.body.style.cursor = "col-resize";
            document.body.style.userSelect = "none";
        };

        const onUp = () => {
            document.body.style.cursor = "";
            document.body.style.userSelect = "";
        };

        window.addEventListener("mousedown", onDown);
        window.addEventListener("mouseup", onUp);

        return () => {
            window.removeEventListener("mousedown", onDown);
            window.removeEventListener("mouseup", onUp);
        };
    }, []);
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!isResizing.current) return;

            const newWidth = e.clientX;

            setSidebarWidth(() => {
                if (newWidth < 200) return 200;
                if (newWidth > 600) return 600;
                return newWidth;
            });
        };

        const handleMouseUp = () => {
            isResizing.current = false;
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, []);
    useEffect(() => {
        const handler = (e) => {
            const isUndo = (e.ctrlKey || e.metaKey) && e.key === "z";
            if (!isUndo) return;

            // không undo khi đang gõ textarea
            if (document.activeElement?.closest(".monaco-editor")) return;

            if (historyIndexRef.current <= 0) return;

            e.preventDefault();

            historyIndexRef.current -= 1;
            const snap = historyRef.current[historyIndexRef.current];

            if (!snap) return;

            setNodes(snap.nodes);
            setEdges(snap.edges);
        };

        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [setNodes, setEdges]);
    useEffect(() => {
        if (!autoCompile) return;

        const timeout = setTimeout(() => {
            compile(text);
        }, 500);

        return () => clearTimeout(timeout);
    }, [text, autoCompile, compile]);
    // =========================
    // UI
    // =========================
    return (
        <div style={{ display: "flex", height: "100vh", width: "100%" }}>
            {/* LEFT PANEL */}
            <div
                style={{
                    width: sidebarWidth,
                    display: "flex",
                    flexDirection: "column",
                    borderRight: "1px solid #e0e0e0",
                    background: "#fafafa",
                }}
            >
                <div
                    style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #e0e0e0",
                        position: "relative",
                    }}
                >
                    {/* HEADER ROW */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            position: "relative",
                        }}
                    >
                        <strong style={{ fontSize: 13 }}>
                            Pseudo-code Python
                        </strong>

                        {/* HELP GROUP ZONE */}
                        <div
                            style={{
                                position: "relative",
                                display: "flex",
                                alignItems: "center",
                            }}
                            ref={helpRef}
                        >
                            <AiOutlineInfoCircle
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowHelp((prev) => !prev);
                                }}
                                style={{
                                    fontSize: 18,
                                    cursor: "pointer",
                                    color: "#666",
                                }}
                            />

                            {/* POPUP */}
                            {showHelp && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: "130%",
                                        right: 30,
                                        transform: "translateX(100%)",
                                        width: 320,
                                        background: "#fff",
                                        border: "1px solid #ddd",
                                        borderRadius: 10,
                                        padding: 12,
                                        boxShadow:
                                            "0 6px 20px rgba(0,0,0,0.15)",
                                        fontSize: 12,
                                        zIndex: 999,
                                    }}
                                >
                                    <div
                                        style={{
                                            fontWeight: 700,
                                            marginBottom: 8,
                                        }}
                                    >
                                        📘 Pseudo-code Example
                                    </div>

                                    <pre
                                        className="language-python"
                                        style={{
                                            borderRadius: 8,
                                            fontSize: 12,
                                            overflowX: "auto",
                                        }}
                                    >
                                        <code
                                            dangerouslySetInnerHTML={{
                                                __html: Prism.highlight(
                                                    PSEUDO_EXAMPLE,
                                                    Prism.languages.python,
                                                    "python",
                                                ),
                                            }}
                                        />
                                    </pre>

                                    <button
                                        onClick={() => {
                                            const example =
                                                normalizeIndent(PSEUDO_EXAMPLE);
                                            navigator.clipboard.writeText(
                                                example,
                                            );

                                            setShowHelp(false);
                                        }}
                                        onMouseEnter={() => setIsHover(true)}
                                        onMouseLeave={() => setIsHover(false)}
                                        style={{
                                            marginTop: 8,
                                            padding: "6px 10px",
                                            fontSize: 12,
                                            borderRadius: 6,
                                            border: "1px solid #ccc",
                                            background: isHover
                                                ? "#f3f4f6"
                                                : "#fff",
                                            cursor: "pointer",
                                            transition: "0.2s",
                                        }}
                                    >
                                        Copy example
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div
                    style={{
                        flex: 1,
                        borderBottom: "1px solid #e0e0e0",
                    }}
                >
                    <Editor
                        height="100%"
                        defaultLanguage="python"
                        value={text}
                        onChange={(value) => setText(value || "")}
                        theme="vs-dark"
                        options={{
                            fontSize: 14,
                            minimap: { enabled: false },
                            wordWrap: "on",
                            automaticLayout: true,
                            lineNumbers: "on",
                            mouseWheelZoom: true,
                            glyphMargin: false,
                            lineDecorationsWidth: 0,
                            lineNumbersMinChars: 2,
                            padding: {
                                left: 8,
                            },
                        }}
                    />
                </div>

                <div
                    style={{
                        margin: "10px 16px 16px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                    }}
                >
                    {/* BUTTON COMPILE */}
                    <button
                        onClick={() => compile(text)}
                        style={{
                            padding: "8px",
                            borderRadius: 6,
                            border: "1px solid #bbb",
                            background: "#fff",
                            cursor: "pointer",
                            fontSize: 13,
                            fontWeight: 500,
                        }}
                    >
                        ▶ Biên dịch → Flowchart
                    </button>

                    {/* TOGGLE SWITCH */}
                    <div
                        onClick={() => setAutoCompile(!autoCompile)}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            fontSize: 13,
                            cursor: "pointer",
                            userSelect: "none",
                        }}
                    >
                        {/* switch */}
                        <div
                            style={{
                                width: 38,
                                height: 20,
                                borderRadius: 999,
                                background: autoCompile ? "#22c55e" : "#cbd5e1",
                                position: "relative",
                                transition: "0.2s",
                            }}
                        >
                            <div
                                style={{
                                    position: "absolute",
                                    top: 2,
                                    left: autoCompile ? 20 : 2,
                                    width: 16,
                                    height: 16,
                                    borderRadius: "50%",
                                    background: "#fff",
                                    transition: "0.2s",
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                                }}
                            />
                        </div>

                        <span style={{ fontWeight: 500 }}>Auto compile</span>
                    </div>
                    <button
                        onClick={exportImage}
                        style={{
                            padding: "8px",
                            borderRadius: 6,
                            border: "1px solid #bbb",
                            background: "#fff",
                            cursor: "pointer",
                            fontSize: 13,
                            fontWeight: 500,
                        }}
                    >
                        🖼 Export Image
                    </button>
                </div>
            </div>
            <div
                onMouseDown={() => {
                    isResizing.current = true;
                }}
                style={{
                    width: 8,
                    cursor: "col-resize",
                    background: "transparent",
                }}
            />

            {/* CANVAS */}
            <div style={{ flex: 1, position: "relative" }} ref={flowRef}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={handleNodesChange}
                    onEdgesChange={onEdgesChange}
                    nodeTypes={nodeTypes}
                    edgeTypes={edgeTypes}
                    fitView
                    nodeOrigin={[0.5, 0.5]}
                    snapToGrid
                    snapGrid={[20, 20]}
                    selectionOnDrag
                    multiSelectionKeyCode="Shift"
                    selectionKeyCode="Shift"
                    deleteKeyCode="Delete"
                >
                    <Background variant="dots" gap={20} size={1} />
                    <Controls />
                </ReactFlow>
                <div
                    style={{
                        position: "absolute",
                        right: 20,
                        bottom: 20,
                        zIndex: 10,
                        background: "#ffffff",
                        border: "1px solid #ddd",
                        borderRadius: 12,
                        padding: "14px 16px",
                        fontSize: 14,
                        lineHeight: 1.6,
                        minWidth: 200,
                        boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
                    }}
                >
                    <div
                        style={{
                            fontWeight: 700,
                            fontSize: 14,
                            marginBottom: 8,
                        }}
                    >
                        ⌨️ Shortcuts
                    </div>

                    <div>• Ctrl / Cmd + Z → Undo</div>
                    <div>• Shift + Click → Multi select</div>
                    <div>• Delete → Delete node</div>
                    <div>• Tab → Indent (textarea)</div>
                </div>
            </div>
        </div>
    );
};

const FlowchartCreator = () => (
    <ReactFlowProvider>
        <FlowchartInner />
    </ReactFlowProvider>
);

export default FlowchartCreator;
