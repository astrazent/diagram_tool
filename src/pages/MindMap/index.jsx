import React, { useState, useCallback, useRef, useEffect } from "react";
import ReactFlow, {
    MiniMap,
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    addEdge,
    Panel,
    BackgroundVariant,
    Handle,
    Position,
    NodeResizer,
    NodeToolbar,
} from "reactflow";
import "reactflow/dist/style.css";
import {
    FiPlus,
    FiTrash2,
    FiEdit2,
    FiCheck,
    FiX,
    FiBriefcase,
    FiCode,
    FiStar,
    FiHeart,
    FiZap,
    FiGlobe,
    FiBook,
    FiMusic,
    FiImage,
} from "react-icons/fi";

const NODE_ICONS = [
    FiBriefcase,
    FiCode,
    FiStar,
    FiHeart,
    FiZap,
    FiGlobe,
    FiBook,
    FiMusic,
];
const PALETTES = [
    {
        bg: "from-violet-500 to-purple-600",
        light: "bg-violet-50",
        border: "border-violet-300",
        text: "text-violet-700",
        dot: "bg-violet-500",
    },
    {
        bg: "from-sky-500 to-blue-600",
        light: "bg-sky-50",
        border: "border-sky-300",
        text: "text-sky-700",
        dot: "bg-sky-500",
    },
    {
        bg: "from-emerald-500 to-teal-600",
        light: "bg-emerald-50",
        border: "border-emerald-300",
        text: "text-emerald-700",
        dot: "bg-emerald-500",
    },
    {
        bg: "from-orange-500 to-amber-500",
        light: "bg-orange-50",
        border: "border-orange-300",
        text: "text-orange-700",
        dot: "bg-orange-500",
    },
    {
        bg: "from-pink-500 to-rose-600",
        light: "bg-pink-50",
        border: "border-pink-300",
        text: "text-pink-700",
        dot: "bg-pink-500",
    },
    {
        bg: "from-cyan-500 to-indigo-600",
        light: "bg-cyan-50",
        border: "border-cyan-300",
        text: "text-cyan-700",
        dot: "bg-cyan-500",
    },
];

function DraggableText({ children, data, editing, defaultSize = 14 }) {
    const isDragging = useRef(false);
    const startPos = useRef({ x: 0, y: 0 });

    const handlePointerDown = (e) => {
        if (editing) return;
        isDragging.current = true;
        startPos.current = {
            x: e.clientX - (data.textPos?.x || 0),
            y: e.clientY - (data.textPos?.y || 0),
        };
        e.target.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e) => {
        if (!isDragging.current) return;
        const newX = e.clientX - startPos.current.x;
        const newY = e.clientY - startPos.current.y;
        data.onTextPosChange?.({ x: newX, y: newY });
    };

    const handlePointerUp = (e) => {
        if (!isDragging.current) return;
        isDragging.current = false;
        e.target.releasePointerCapture(e.pointerId);
    };

    const currentSize = data.textSize || defaultSize;

    return (
        <div 
            className={`nodrag ${editing ? '' : 'cursor-grab active:cursor-grabbing'}`}
            style={{ 
                transform: `translate(${data.textPos?.x || 0}px, ${data.textPos?.y || 0}px)`, 
                fontSize: `${currentSize}px`,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                touchAction: 'none'
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
        >
            {children}
        </div>
    );
}

function RootNode({ data, selected }) {
    const [editing, setEditing] = useState(false);
    const [label, setLabel] = useState(data.label);
    const inputRef = useRef(null);

    const handleDoubleClick = () => {
        setEditing(true);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleSave = () => {
        data.onLabelChange?.(label);
        setEditing(false);
    };

    return (
        <>
            <NodeResizer isVisible={selected} minWidth={100} minHeight={100} keepAspectRatio={true} />
            <NodeToolbar isVisible={selected} position={Position.Top}>
                <div className="flex bg-white shadow-md border border-slate-200 rounded-md overflow-hidden text-xs text-slate-700 font-medium">
                    <button onClick={() => data.onTextSizeChange?.(1)} className="px-2 py-1 hover:bg-slate-100 border-r border-slate-200" title="Tăng cỡ chữ">A+</button>
                    <button onClick={() => data.onTextSizeChange?.(-1)} className="px-2 py-1 hover:bg-slate-100" title="Giảm cỡ chữ">A-</button>
                </div>
            </NodeToolbar>
            <div
                className="w-full h-full min-w-[140px] min-h-[140px] relative flex items-center justify-center rounded-full shadow-2xl cursor-pointer select-none group"
                onDoubleClick={handleDoubleClick}
            >
                <div
                className={`absolute inset-0 rounded-full bg-gradient-to-br ${data.palette.bg} opacity-90`}
            />
            {data.imageUrl && (
                <div 
                    className="absolute inset-0 w-full h-full rounded-full bg-cover bg-center opacity-60" 
                    style={{ backgroundImage: `url(${data.imageUrl})` }}
                />
            )}
            <div className="absolute inset-[3px] rounded-full bg-white/20 backdrop-blur-sm" />
            <div className="absolute inset-0 flex items-center justify-center z-10">
                <DraggableText data={data} editing={editing} defaultSize={14}>
                    <div className="flex flex-col items-center gap-1 px-3 text-center">
                        {editing ? (
                            <div className="flex items-center gap-1">
                                <input
                                    ref={inputRef}
                                    value={label}
                                    onChange={(e) => setLabel(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") handleSave();
                                        if (e.key === "Escape") setEditing(false);
                                    }}
                                    className="w-auto min-w-[4rem] max-w-[8rem] bg-white/30 border border-white/60 rounded px-1 text-white text-center outline-none"
                                    style={{ fontSize: 'inherit' }}
                                />
                                <button
                                    onClick={handleSave}
                                    className="text-white hover:text-green-200 flex-shrink-0"
                                >
                                    <FiCheck size={12} />
                                </button>
                            </div>
                        ) : (
                            <>
                                <span className="text-white font-bold leading-tight drop-shadow" style={{ fontSize: 'inherit' }}>
                                    {data.label}
                                </span>
                                <FiEdit2 size={10} className="text-white/60 mt-0.5" />
                            </>
                        )}
                    </div>
                </DraggableText>
            </div>
            <Handle
                type="source"
                position={Position.Top}
                id="top"
                style={{ opacity: 1 }}
            />
            <Handle
                type="source"
                position={Position.Bottom}
                id="bottom"
                style={{ opacity: 1 }}
            />
            <Handle
                type="source"
                position={Position.Left}
                id="left"
                style={{ opacity: 1 }}
            />
            <Handle
                type="source"
                position={Position.Right}
                id="right"
                style={{ opacity: 1 }}
            />
            <Handle
                type="target"
                position={Position.Top}
                id="t-top"
                style={{ opacity: 0 }}
            />
            <Handle
                type="target"
                position={Position.Bottom}
                id="t-bottom"
                style={{ opacity: 0 }}
            />
            <Handle
                type="target"
                position={Position.Left}
                id="t-left"
                style={{ opacity: 0 }}
            />
            <Handle
                type="target"
                position={Position.Right}
                id="t-right"
                style={{ opacity: 0 }}
            />
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (ev) => {
                        const file = ev.target.files[0];
                        if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                                data.onImageChange?.(event.target.result);
                            };
                            reader.readAsDataURL(file);
                        }
                    };
                    input.click();
                }}
                className="absolute -right-2 bottom-4 w-7 h-7 rounded-full bg-blue-500 text-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-20"
                title="Tải ảnh lên"
            >
                <FiImage size={12} />
            </button>
            {data.imageUrl && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        data.onImageRemove?.();
                    }}
                    className="absolute -left-2 bottom-4 w-7 h-7 rounded-full bg-red-500 text-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-20"
                    title="Xóa ảnh"
                >
                    <FiTrash2 size={12} />
                </button>
            )}
            </div>
        </>
    );
}

function BranchNode({ data, selected }) {
    const [editing, setEditing] = useState(false);
    const [label, setLabel] = useState(data.label);
    const inputRef = useRef(null);
    const p = data.palette;
    const Icon = NODE_ICONS[data.iconIdx % NODE_ICONS.length];

    const handleDoubleClick = () => {
        setEditing(true);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleSave = () => {
        data.onLabelChange?.(label);
        setEditing(false);
    };

    return (
        <>
            <NodeResizer isVisible={selected} minWidth={130} minHeight={46} />
            <NodeToolbar isVisible={selected} position={Position.Top}>
                <div className="flex bg-white shadow-md border border-slate-200 rounded-md overflow-hidden text-xs text-slate-700 font-medium">
                    <button onClick={() => data.onTextSizeChange?.(1)} className="px-2 py-1 hover:bg-slate-100 border-r border-slate-200" title="Tăng cỡ chữ">A+</button>
                    <button onClick={() => data.onTextSizeChange?.(-1)} className="px-2 py-1 hover:bg-slate-100" title="Giảm cỡ chữ">A-</button>
                </div>
            </NodeToolbar>
            <div
                className={`w-full h-full min-w-[130px] relative flex flex-col gap-2 px-4 py-2.5 rounded-2xl border-2 shadow-lg cursor-pointer select-none transition-shadow hover:shadow-xl group ${p.light} ${p.border}`}
                onDoubleClick={handleDoubleClick}
            >
                {data.imageUrl && (
                    <div className="w-full flex-1 relative rounded overflow-hidden mt-1 min-h-[80px]">
                        <img src={data.imageUrl} alt="" className="absolute inset-0 w-full h-full object-contain rounded" />
                        <button
                        onClick={(e) => {
                            e.stopPropagation();
                            data.onImageRemove?.();
                        }}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500/80 hover:bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-10"
                    >
                        <FiTrash2 size={10} />
                    </button>
                </div>
            )}
            <div className="flex items-center gap-2 w-full">
                <div
                    className={`flex-shrink-0 w-7 h-7 rounded-lg bg-gradient-to-br ${p.bg} flex items-center justify-center shadow-sm`}
                >
                    <Icon size={14} className="text-white" />
                </div>
                <div className="flex-1 min-w-0 flex items-center">
                <DraggableText data={data} editing={editing} defaultSize={14}>
                {editing ? (
                    <div className="flex items-center gap-1 w-full">
                        <input
                            ref={inputRef}
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleSave();
                                if (e.key === "Escape") setEditing(false);
                            }}
                            className={`w-full border rounded px-1 outline-none ${p.text} ${p.border} bg-white min-w-[3rem]`}
                            style={{ fontSize: 'inherit' }}
                        />
                        <button
                            onClick={handleSave}
                            className="text-green-500 flex-shrink-0"
                        >
                            <FiCheck size={11} />
                        </button>
                        <button
                            onClick={() => setEditing(false)}
                            className="text-red-400 flex-shrink-0"
                        >
                            <FiX size={11} />
                        </button>
                    </div>
                ) : (
                    <span
                        className={`font-semibold truncate block ${p.text}`}
                        style={{ fontSize: 'inherit', lineHeight: 1.2 }}
                    >
                        {data.label}
                    </span>
                )}
                </DraggableText>
            </div>
            </div>
            <Handle
                type="target"
                position={Position.Top}
                id="t-top"
                style={{ opacity: 1 }}
            />
            <Handle
                type="target"
                position={Position.Bottom}
                id="t-bottom"
                style={{ opacity: 1 }}
            />
            <Handle
                type="target"
                position={Position.Left}
                id="t-left"
                style={{ opacity: 1 }}
            />
            <Handle
                type="target"
                position={Position.Right}
                id="t-right"
                style={{ opacity: 1 }}
            />

            <Handle
                type="source"
                position={Position.Top}
                id="s-top"
                style={{ opacity: 1 }}
            />
            <Handle
                type="source"
                position={Position.Bottom}
                id="s-bottom"
                style={{ opacity: 1 }}
            />
            <Handle
                type="source"
                position={Position.Left}
                id="s-left"
                style={{ opacity: 1 }}
            />
            <Handle
                type="source"
                position={Position.Right}
                id="s-right"
                style={{ opacity: 1 }}
            />

            <button
                onClick={(e) => {
                    e.stopPropagation();
                    data.onAdd?.();
                }}
                className={`absolute -right-3 -top-3 w-6 h-6 rounded-full bg-gradient-to-br ${p.bg} text-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 hover:opacity-100 transition-all hover:scale-110 z-10`}
                style={{ opacity: 1 }}
                title="Thêm nhánh con"
            >
                <FiPlus size={12} />
            </button>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    data.onDelete?.();
                }}
                className="absolute -left-3 -top-3 w-6 h-6 rounded-full bg-red-400 text-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 hover:opacity-100 transition-all hover:scale-110 z-10"
                style={{ opacity: 1 }}
                title="Xóa nút"
            >
                <FiTrash2 size={11} />
            </button>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (ev) => {
                        const file = ev.target.files[0];
                        if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                                data.onImageChange?.(event.target.result);
                            };
                            reader.readAsDataURL(file);
                        }
                    };
                    input.click();
                }}
                className={`absolute left-1/2 -translate-x-1/2 -top-3 w-6 h-6 rounded-full bg-blue-500 text-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-10`}
                title="Tải ảnh lên"
            >
                <FiImage size={11} />
            </button>
            </div>
        </>
    );
}

function LeafNode({ data, selected }) {
    const [editing, setEditing] = useState(false);
    const [label, setLabel] = useState(data.label);
    const inputRef = useRef(null);
    const p = data.palette;

    const handleDoubleClick = () => {
        setEditing(true);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleSave = () => {
        data.onLabelChange?.(label);
        setEditing(false);
    };

    return (
        <>
            <NodeResizer isVisible={selected} minWidth={100} minHeight={38} />
            <NodeToolbar isVisible={selected} position={Position.Top}>
                <div className="flex bg-white shadow-md border border-slate-200 rounded-md overflow-hidden text-xs text-slate-700 font-medium">
                    <button onClick={() => data.onTextSizeChange?.(1)} className="px-2 py-1 hover:bg-slate-100 border-r border-slate-200" title="Tăng cỡ chữ">A+</button>
                    <button onClick={() => data.onTextSizeChange?.(-1)} className="px-2 py-1 hover:bg-slate-100" title="Giảm cỡ chữ">A-</button>
                </div>
            </NodeToolbar>
            <div
                className="w-full h-full min-w-[100px] relative flex flex-col gap-2 px-3 py-2 rounded-xl border shadow-md cursor-pointer select-none transition-shadow hover:shadow-lg bg-white group"
                style={{ borderColor: "#e2e8f0" }}
                onDoubleClick={handleDoubleClick}
            >
                {data.imageUrl && (
                    <div className="w-full flex-1 relative rounded overflow-hidden mt-1 min-h-[60px]">
                        <img src={data.imageUrl} alt="" className="absolute inset-0 w-full h-full object-contain rounded" />
                        <button
                        onClick={(e) => {
                            e.stopPropagation();
                            data.onImageRemove?.();
                        }}
                        className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500/80 hover:bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-10"
                    >
                        <FiTrash2 size={8} />
                    </button>
                </div>
            )}
            <div className="flex items-center gap-2 w-full">
                <div
                    className={`flex-shrink-0 w-2.5 h-2.5 rounded-full ${p.dot} shadow-sm`}
                />
                <div className="flex-1 min-w-0 flex items-center">
                <DraggableText data={data} editing={editing} defaultSize={12}>
                {editing ? (
                <div className="flex items-center gap-1 w-full">
                    <input
                        ref={inputRef}
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleSave();
                            if (e.key === "Escape") setEditing(false);
                        }}
                        className="w-full border rounded px-1 outline-none border-slate-300 min-w-[3rem]"
                        style={{ fontSize: 'inherit' }}
                    />
                    <button
                        onClick={handleSave}
                        className="text-green-500 flex-shrink-0"
                    >
                        <FiCheck size={11} />
                    </button>
                </div>
            ) : (
                <span className="text-slate-600 font-medium truncate" style={{ fontSize: 'inherit', lineHeight: 1.2 }}>
                    {data.label}
                </span>
            )}
            </DraggableText>
            </div>
            </div>
            <Handle
                type="target"
                position={Position.Left}
                id="t-left"
                style={{ opacity: 1 }}
            />
            <Handle
                type="target"
                position={Position.Right}
                id="t-right"
                style={{ opacity: 1 }}
            />
            <Handle
                type="target"
                position={Position.Top}
                id="t-top"
                style={{ opacity: 1 }}
            />
            <Handle
                type="target"
                position={Position.Bottom}
                id="t-bottom"
                style={{ opacity: 1 }}
            />

            <Handle
                type="source"
                position={Position.Right}
                id="s-right"
                style={{ opacity: 1 }}
            />

            <button
                onClick={(e) => {
                    e.stopPropagation();
                    data.onDelete?.();
                }}
                className="absolute -right-2.5 -top-2.5 w-5 h-5 rounded-full bg-red-400 text-white shadow flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-10"
                style={{ opacity: 1 }}
            >
                <FiTrash2 size={9} />
            </button>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    data.onAdd?.();
                }}
                className="absolute -left-2.5 -top-2.5 w-5 h-5 rounded-full bg-blue-400 text-white shadow flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-10"
                style={{ opacity: 1 }}
                title="Thêm nút con"
            >
                <FiPlus size={9} />
            </button>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (ev) => {
                        const file = ev.target.files[0];
                        if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                                data.onImageChange?.(event.target.result);
                            };
                            reader.readAsDataURL(file);
                        }
                    };
                    input.click();
                }}
                className={`absolute left-1/2 -translate-x-1/2 -top-2.5 w-5 h-5 rounded-full bg-blue-500 text-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-10`}
                title="Tải ảnh lên"
            >
                <FiImage size={9} />
            </button>
            </div>
        </>
    );
}

function FloatingEdge({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    markerEnd,
    data,
}) {
    const isActive = data?.activeEdgeId === id;
    const edgePath = `M ${sourceX} ${sourceY} L ${targetX} ${targetY}`;

    return (
        <>
            <path
                d={edgePath}
                stroke="transparent"
                strokeWidth={20}
                fill="none"
                style={{ cursor: "grab" }}
            />
            <path
                id={id}
                className="react-flow__edge-path"
                d={edgePath}
                strokeWidth={isActive ? 3.5 : data?.strokeWidth || 2}
                stroke={isActive ? "#2563eb" : data?.color || "#94a3b8"}
                fill="none"
                markerEnd={markerEnd}
                opacity={isActive ? 1 : 0.7}
                style={{
                    pointerEvents: "none",
                    filter: isActive
                        ? "drop-shadow(0 0 4px #2563eb88)"
                        : "none",
                }}
            />
        </>
    );
}

const nodeTypes = { root: RootNode, branch: BranchNode, leaf: LeafNode };
const edgeTypes = { floating: FloatingEdge };

let nodeId = 20;
const getId = () => `node_${++nodeId}`;

const PALETTE_COLORS = [
    "#7c3aed",
    "#0284c7",
    "#059669",
    "#d97706",
    "#e11d48",
    "#0891b2",
];

const makeInitialNodes = (setNodes, setEdges) => {
    const rootNode = {
        id: "root",
        type: "root",
        position: { x: 450, y: 300 },
        data: { label: "Mind Map", palette: PALETTES[0] },
    };

    const branches = [
        { id: "b1", label: "Ý tưởng", pos: { x: 120, y: 150 }, p: 0, i: 2 },
        { id: "b2", label: "Kế hoạch", pos: { x: 750, y: 130 }, p: 1, i: 0 },
        { id: "b3", label: "Công nghệ", pos: { x: 780, y: 430 }, p: 2, i: 1 },
        { id: "b4", label: "Sáng tạo", pos: { x: 100, y: 420 }, p: 3, i: 4 },
    ];

    const leaves = [
        { parent: "b1", label: "Đổi mới", pos: { x: -100, y: 60 }, p: 0 },
        { parent: "b1", label: "Đột phá", pos: { x: -80, y: 200 }, p: 0 },
        { parent: "b1", label: "Tầm nhìn", pos: { x: -110, y: 330 }, p: 0 },
        { parent: "b2", label: "Mục tiêu", pos: { x: 970, y: 60 }, p: 1 },
        { parent: "b2", label: "Lộ trình", pos: { x: 990, y: 180 }, p: 1 },
        { parent: "b3", label: "React", pos: { x: 990, y: 370 }, p: 2 },
        { parent: "b3", label: "AI/ML", pos: { x: 980, y: 490 }, p: 2 },
        { parent: "b3", label: "Cloud", pos: { x: 960, y: 610 }, p: 2 },
        { parent: "b4", label: "Thiết kế", pos: { x: -90, y: 540 }, p: 3 },
        { parent: "b4", label: "Nghệ thuật", pos: { x: -80, y: 660 }, p: 3 },
    ];

    const branchNodes = branches.map((b) => ({
        id: b.id,
        type: "branch",
        position: b.pos,
        data: { label: b.label, palette: PALETTES[b.p], iconIdx: b.i },
    }));

    const leafNodes = leaves.map((l, idx) => ({
        id: `leaf_${idx}`,
        type: "leaf",
        position: l.pos,
        data: { label: l.label, palette: PALETTES[l.p] },
    }));

    const edges = [
        ...branches.map((b) => ({
            id: `e_root_${b.id}`,
            source: "root",
            target: b.id,
            type: "floating",
            data: { color: PALETTE_COLORS[b.p], strokeWidth: 2.5 },
        })),
        ...leaves.map((l, idx) => ({
            id: `e_${l.parent}_leaf_${idx}`,
            source: l.parent,
            target: `leaf_${idx}`,
            type: "floating",
            data: {
                color: PALETTE_COLORS[l.p],
                strokeWidth: 1.5,
                dashed: true,
            },
        })),
    ];

    return { nodes: [rootNode, ...branchNodes, ...leafNodes], edges };
};

export default function MindMap() {
    const { nodes: initNodes, edges: initEdges } = makeInitialNodes();
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [selectedPalette, setSelectedPalette] = useState(0);
    const [initialized, setInitialized] = useState(false);
    const [activeEdgeId, setActiveEdgeId] = useState(null);
    const onEdgeClick = (event, edge) => {
        setActiveEdgeId(edge.id);
    };
    const onEdgesDelete = useCallback((edgesToDelete) => {
        setEdges((eds) =>
            eds.filter((e) => !edgesToDelete.some((del) => del.id === e.id)),
        );
    }, []);

    const onEdgeUpdate = useCallback(
        (oldEdge, newConnection) => {
            if (oldEdge.id !== activeEdgeId) return;
            setEdges((eds) =>
                eds.map((e) =>
                    e.id === oldEdge.id ? { ...e, ...newConnection } : e,
                ),
            );
        },
        [activeEdgeId],
    );

    React.useEffect(() => {
        if (!initialized) {
            const { nodes: n, edges: e } = makeInitialNodes();
            setNodes(n.map((node) => bindNodeCallbacks(node)));
            setEdges(e);
            setInitialized(true);
        }
    }, []);
    useEffect(() => {
        setEdges((eds) =>
            eds.map((e) => ({
                ...e,
                data: {
                    ...e.data,
                    id: e.id,
                    activeEdgeId,
                },
            })),
        );
    }, [activeEdgeId]);
    const bindNodeCallbacks = useCallback(
        (node) => {
            return {
                ...node,
                data: {
                    ...node.data,
                    onLabelChange: (label) => {
                        setNodes((nds) =>
                            nds.map((n) =>
                                n.id === node.id
                                    ? { ...n, data: { ...n.data, label } }
                                    : n,
                            ),
                        );
                    },
                    onDelete: () => {
                        setNodes((nds) => nds.filter((n) => n.id !== node.id));
                        setEdges((eds) =>
                            eds.filter(
                                (e) =>
                                    e.source !== node.id &&
                                    e.target !== node.id,
                            ),
                        );
                    },
                    onImageChange: (imageUrl) => {
                        setNodes((nds) =>
                            nds.map((n) =>
                                n.id === node.id
                                    ? { ...n, data: { ...n.data, imageUrl } }
                                    : n,
                            ),
                        );
                    },
                    onImageRemove: () => {
                        setNodes((nds) =>
                            nds.map((n) =>
                                n.id === node.id
                                    ? { ...n, data: { ...n.data, imageUrl: null } }
                                    : n,
                            ),
                        );
                    },
                    onTextPosChange: (pos) => {
                        setNodes((nds) =>
                            nds.map((n) =>
                                n.id === node.id
                                    ? { ...n, data: { ...n.data, textPos: pos } }
                                    : n,
                            ),
                        );
                    },
                    onTextSizeChange: (delta) => {
                        setNodes((nds) =>
                            nds.map((n) => {
                                if (n.id === node.id) {
                                    const currentSize = n.data.textSize || (n.type === 'root' ? 14 : n.type === 'branch' ? 14 : 12);
                                    return { ...n, data: { ...n.data, textSize: Math.max(8, currentSize + delta) } };
                                }
                                return n;
                            }),
                        );
                    },
                    onAdd: () => {
                        const newId = getId();
                        const newNode = {
                            id: newId,
                            type: "leaf",
                            position: {
                                x: node.position.x + 200,
                                y: node.position.y + Math.random() * 80 - 40,
                            },
                            data: {
                                label: "Nút mới",
                                palette: node.data.palette,
                            },
                        };
                        const newEdge = {
                            id: `e_${node.id}_${newId}`,
                            source: node.id,
                            target: newId,
                            type: "floating",
                            data: {
                                color:
                                    PALETTE_COLORS[
                                        PALETTES.indexOf(node.data.palette)
                                    ] || "#94a3b8",
                                strokeWidth: 1.5,
                                dashed: true,
                            },
                        };
                        setNodes((nds) => [...nds, bindNodeCallbacks(newNode)]);
                        setEdges((eds) => [...eds, newEdge]);
                    },
                },
            };
        },
        [setNodes, setEdges],
    );

    const onConnect = useCallback(
        (params) => {
            setEdges((eds) =>
                addEdge(
                    {
                        ...params,
                        type: "floating",
                        data: {
                            color: PALETTE_COLORS[selectedPalette],
                            strokeWidth: 2,
                        },
                    },
                    eds,
                ),
            );
        },
        [selectedPalette],
    );

    const addBranchNode = () => {
        const newId = getId();
        const angle = Math.random() * Math.PI * 2;
        const radius = 280 + Math.random() * 80;
        const iconIdx = Math.floor(Math.random() * NODE_ICONS.length);
        const newNode = {
            id: newId,
            type: "branch",
            position: {
                x: 450 + Math.cos(angle) * radius,
                y: 300 + Math.sin(angle) * radius,
            },
            data: {
                label: "Nhánh mới",
                palette: PALETTES[selectedPalette],
                iconIdx,
            },
        };
        const newEdge = {
            id: `e_root_${newId}`,
            source: "root",
            target: newId,
            type: "floating",
            data: { color: PALETTE_COLORS[selectedPalette], strokeWidth: 2.5 },
        };
        setNodes((nds) => [...nds, bindNodeCallbacks(newNode)]);
        setEdges((eds) => [...eds, newEdge]);
    };

    return (
        <div
            className="w-full h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 relative overflow-hidden"
            style={{ fontFamily: "'Segoe UI', system-ui, sans-serif" }}
        >
            <div
                className="absolute inset-0 opacity-30"
                style={{
                    backgroundImage: `radial-gradient(circle at 20% 20%, #c4b5fd 0%, transparent 50%), radial-gradient(circle at 80% 80%, #93c5fd 0%, transparent 50%), radial-gradient(circle at 50% 50%, #fde68a 0%, transparent 60%)`,
                }}
            />

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                onEdgesDelete={onEdgesDelete}
                onEdgeUpdate={onEdgeUpdate}
                edgeUpdaterRadius={60}
                connectionRadius={80} 
                elementsSelectable={true}
                edgesReconnectable={true}
                reconnectOnEdgeClick={true}
                onEdgeClick={onEdgeClick}
                edgesFocusable={true}
                connectionLineType="straight"
                fitView
                fitViewOptions={{ padding: 0.3 }}
                defaultEdgeOptions={{
                    type: "floating",
                    selectable: true,
                    deletable: true,
                }}
                onKeyDown={(event) => {
                    if (event.key === "Delete") {
                        setEdges((eds) => eds.filter((e) => !e.selected));
                    }
                }}
                tabIndex={0}
                connectionLineStyle={{ stroke: "#94a3b8", strokeWidth: 2 }}
                className="w-full h-full"
                connectionMode="strict"
                elevateEdgesOnSelect={true}
                style={{ background: "transparent" }}
            >
                <Background
                    variant={BackgroundVariant.Dots}
                    gap={28}
                    size={1.2}
                    color="#c8d6e8"
                />
                <Controls
                    className="bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
                    style={{ bottom: 24, left: 24 }}
                    showInteractive={false}
                />
                <MiniMap
                    className="rounded-xl shadow-lg border border-slate-200"
                    style={{ bottom: 24, right: 24, width: 150, height: 100 }}
                    nodeColor={(node) => {
                        if (node.type === "root") return "#7c3aed";
                        return (
                            node.data?.palette?.dot?.replace("bg-", "") ||
                            "#94a3b8"
                        );
                    }}
                    maskColor="rgba(255,255,255,0.6)"
                />

                <Panel
                    position="top-left"
                    className="flex flex-col gap-3"
                    style={{ left: 20, top: 20 }}
                >
                    <div
                        className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/60 p-4 flex flex-col gap-3"
                        style={{ minWidth: 220 }}
                    >
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                                <FiZap size={14} className="text-white" />
                            </div>
                            <span className="font-bold text-slate-800 text-sm">
                                Mind Map Editor
                            </span>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 font-medium mb-2">
                                Màu chủ đề
                            </p>
                            <div className="flex gap-2 flex-wrap">
                                {PALETTES.map((p, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setSelectedPalette(i)}
                                        className={`w-7 h-7 rounded-full bg-gradient-to-br ${p.bg} shadow transition-all hover:scale-110 ${selectedPalette === i ? "ring-2 ring-offset-1 ring-slate-400 scale-110" : ""}`}
                                    />
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={addBranchNode}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r ${PALETTES[selectedPalette].bg} text-white text-sm font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all`}
                        >
                            <FiPlus size={16} />
                            Thêm nhánh chính
                        </button>

                        <div className="text-xs text-slate-400 space-y-1 pt-1 border-t border-slate-100">
                            <p>
                                ✦{" "}
                                <span className="text-slate-500">Nhấp đúp</span>{" "}
                                để đổi tên nút
                            </p>
                            <p>
                                ✦{" "}
                                <span className="text-slate-500">Kéo thả</span>{" "}
                                để di chuyển
                            </p>
                            <p>
                                ✦{" "}
                                <span className="text-slate-500">
                                    Kéo từ nút
                                </span>{" "}
                                để kết nối
                            </p>
                            <p>
                                ✦{" "}
                                <span className="text-slate-500">
                                    Nút + / ×
                                </span>{" "}
                                để thêm/xóa
                            </p>
                        </div>
                    </div>
                </Panel>
            </ReactFlow>
        </div>
    );
}
