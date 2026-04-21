// parsePseudoCode.js  (full replacement)
import { MarkerType } from "reactflow";

const GAP_Y = 140;
const GAP_X = 220;
const X_CENTER = 0;
const H_ACTION = 80;
const H_COND = 140;
const COND_EXTRA = (H_COND - H_ACTION) / 2;

let _id = 0;
const newId = () => String(++_id);

const mkEdge = (
    source,
    target,
    label = "",
    sourceHandle = null,
    targetHandle = null,
) => ({
    id: `e${source}-${target}-${Math.random()}`,
    source,
    target,
    ...(sourceHandle ? { sourceHandle } : {}),
    ...(targetHandle ? { targetHandle } : {}),
    label,
    type: "smoothstep",
    animated: false,
    markerEnd: { type: MarkerType.ArrowClosed, color: "#555" },
    style: { stroke: "#555", strokeWidth: 1.5 },
    labelStyle: { fontSize: 11, fill: "#666" },
    labelBgStyle: { fill: "#fff", fillOpacity: 0.8 },
});

const mkAction = (label, x, y) => ({
    id: newId(),
    type: "action",
    data: { label },
    position: { x, y },
});
const mkCondition = (label, x, y) => ({
    id: newId(),
    type: "condition",
    data: { label },
    position: { x, y },
});
const mkStartEnd = (label, x, y) => ({
    id: newId(),
    type: "startEnd",
    data: { label },
    position: { x, y },
});
const mkMerge = (x, y) => {
    const n = mkAction("", x, y);
    n.data.label = null;
    n.style = { opacity: 0, width: 1, height: 1 };
    return n;
};
const mkLoopEdge = (source, target) => ({
    id: `eloop-${source}-${target}-${Math.random()}`,
    source,
    target,
    sourceHandle: null,
    targetHandle: "loop", // vào handle bên trái của condition
    label: "↻ lặp",
    type: "loopBack", // custom edge type (đăng ký trong FlowchartCreator)
    animated: true,
    markerEnd: { type: MarkerType.ArrowClosed, color: "#f97316" },
    style: { stroke: "#f97316", strokeWidth: 1.5, strokeDasharray: "5 3" },
    labelStyle: { fontSize: 11, fill: "#f97316" },
    labelBgStyle: { fill: "#fff", fillOpacity: 0.85 },
});

// ─── Expression parser ────────────────────────────────────────────
// Parses a condition string like "A and B or C" into a tree:
//   { op: "or",  left: { op:"and", left:"A", right:"B" }, right:"C" }
// Precedence: or < and  (same as Python)

function parseExpr(str) {
    // tokenise: split on \b(and|or)\b keeping delimiters
    const tokens = str
        .split(/\b(and|or)\b/i)
        .map((t) => t.trim())
        .filter(Boolean);
    // Build tree left-to-right with precedence: first collect ands, then ors
    return parseOr(tokens, { pos: 0 });
}

function parseOr(tokens, ctx) {
    let left = parseAnd(tokens, ctx);
    while (ctx.pos < tokens.length && tokens[ctx.pos].toLowerCase() === "or") {
        ctx.pos++;
        const right = parseAnd(tokens, ctx);
        left = { op: "or", left, right };
    }
    return left;
}

function parseAnd(tokens, ctx) {
    let left = parseAtom(tokens, ctx);
    while (ctx.pos < tokens.length && tokens[ctx.pos].toLowerCase() === "and") {
        ctx.pos++;
        const right = parseAtom(tokens, ctx);
        left = { op: "and", left, right };
    }
    return left;
}

function parseAtom(tokens, ctx) {
    const tok = tokens[ctx.pos++];
    return tok; // leaf = string
}

// ─── Walk a condition expression tree → nodes + edges ─────────────
// Returns { yesIds: string[], noIds: string[], firstId: string }
// yesIds = ids to wire to the "yes/true" continuation
// noIds  = ids to wire to the "no/false" continuation

function walkCondExpr(expr, nodes, edges, x, rowRef) {
    if (typeof expr === "string") {
        // leaf node
        const n = mkCondition(expr, x, rowRef.y);
        nodes.push(n);
        rowRef.y += GAP_Y + COND_EXTRA;
        return {
            yesIds: [{ id: n.id, handle: "true" }],
            noIds: [{ id: n.id, handle: "false" }],
            firstId: n.id,
        };
    }

    if (expr.op === "and") {
        // AND: left.yes → right; left.no ∪ right.no = noIds; right.yes = yesIds
        const left = walkCondExpr(expr.left, nodes, edges, x, rowRef);
        const right = walkCondExpr(expr.right, nodes, edges, x, rowRef);

        // Wire left.yes → right.firstId
        for (const { id, handle } of left.yesIds)
            edges.push(mkEdge(id, right.firstId, "Có", handle));

        return {
            yesIds: right.yesIds,
            noIds: [...left.noIds, ...right.noIds],
            firstId: left.firstId,
        };
    }

    if (expr.op === "or") {
        // OR: left.no → right; left.yes ∪ right.yes = yesIds; right.no = noIds
        const leftY = rowRef.y;
        const left = walkCondExpr(expr.left, nodes, edges, x, rowRef);
        const right = walkCondExpr(expr.right, nodes, edges, x, rowRef);

        // Wire left.no → right.firstId
        for (const { id, handle } of left.noIds)
            edges.push(mkEdge(id, right.firstId, "Không", handle));

        return {
            yesIds: [...left.yesIds, ...right.yesIds],
            noIds: right.noIds,
            firstId: left.firstId,
        };
    }
}

// ─── Indent / AST helpers (unchanged) ────────────────────────────
const getIndent = (line) => {
    let n = 0;
    for (const c of line) {
        if (c === " ") n++;
        else if (c === "\t") n += 4;
        else break;
    }
    return n;
};

function parseToAST(code) {
    const raw = code.split("\n");
    const lines = raw
        .map((text, i) => {
            // bỏ inline comment luôn
            const noComment = text.replace(/(#|\/\/|--).*/g, "");

            const trimmed = noComment.trim();

            // bỏ dòng rỗng sau khi xoá comment
            if (!trimmed) return null;

            return {
                text: noComment,
                indent: getIndent(text),
                trimmed,
                i,
            };
        })
        .filter(Boolean);

    function readBlock(startIdx, minIndent) {
        const block = [];
        let i = startIdx;
        while (i < lines.length && lines[i].indent >= minIndent) {
            const { trimmed, indent } = lines[i];

            if (trimmed.match(/^if\s*[\(\s]/i)) {
                const cond = trimmed
                    .replace(/^if\s*\(?\s*/i, "")
                    .replace(/\)?\s*:$/, "")
                    .trim();
                const bodyIndent =
                    i + 1 < lines.length ? lines[i + 1].indent : indent + 4;
                i++;
                const { nodes: body, next: afterBody } = readBlock(
                    i,
                    bodyIndent,
                );
                i = afterBody;
                const elifClauses = [];
                let elseClause = null;
                while (i < lines.length && lines[i].indent === indent) {
                    const t2 = lines[i].trimmed;
                    if (t2.match(/^elif\s*[\(\s]/i)) {
                        const ec = t2
                            .replace(/^elif\s*\(?\s*/i, "")
                            .replace(/\)?\s*:$/, "")
                            .trim();
                        const ebi =
                            i + 1 < lines.length
                                ? lines[i + 1].indent
                                : indent + 4;
                        i++;
                        const { nodes: eb, next: aeb } = readBlock(i, ebi);
                        i = aeb;
                        elifClauses.push({ cond: ec, body: eb });
                    } else if (t2 === "else:" || t2 === "else") {
                        const ebi =
                            i + 1 < lines.length
                                ? lines[i + 1].indent
                                : indent + 4;
                        i++;
                        const { nodes: eb, next: aeb } = readBlock(i, ebi);
                        i = aeb;
                        elseClause = eb;
                    } else break;
                }
                block.push({ kind: "if", cond, body, elifClauses, elseClause });
            } else if (trimmed.match(/^while\s*[\(\s]/i)) {
                const cond = trimmed
                    .replace(/^while\s*\(?\s*/i, "")
                    .replace(/\)?\s*:$/, "")
                    .trim();
                const bodyIndent =
                    i + 1 < lines.length ? lines[i + 1].indent : indent + 4;
                i++;
                const { nodes: body, next: afterBody } = readBlock(
                    i,
                    bodyIndent,
                );
                i = afterBody;
                block.push({ kind: "while", cond, body });
            } else if (trimmed.match(/^for\s+/i)) {
                const cond = trimmed
                    .replace(/^for\s*/i, "")
                    .replace(/\s*:$/, "")
                    .trim();
                const bodyIndent =
                    i + 1 < lines.length ? lines[i + 1].indent : indent + 4;
                i++;
                const { nodes: body, next: afterBody } = readBlock(
                    i,
                    bodyIndent,
                );
                i = afterBody;
                block.push({ kind: "for", cond, body });
            } else {
                block.push({ kind: "action", label: trimmed });
                i++;
            }
        }
        return { nodes: block, next: i };
    }

    const { nodes: ast } = readBlock(0, 0);
    return ast;
}

function subtreeHalfWidth(stmts) {
    let maxHalf = 0;
    for (const stmt of stmts) {
        if (stmt.kind === "if") {
            const lh = subtreeHalfWidth(stmt.body);
            const rh = stmt.elseClause ? subtreeHalfWidth(stmt.elseClause) : 0;
            maxHalf = Math.max(maxHalf, lh + GAP_X, rh + GAP_X);
        } else if (stmt.kind === "while" || stmt.kind === "for") {
            maxHalf = Math.max(
                maxHalf,
                subtreeHalfWidth(stmt.body) + GAP_X / 2,
            );
        }
    }
    return maxHalf;
}

// ─── Walk AST ─────────────────────────────────────────────────────
function walkAST(ast, nodes, edges, x, rowRef, colDepth) {
    let lastIds = [];
    let firstId = null;

    const wireFrom = (fromIds, toId) => {
        for (const pid of fromIds) edges.push(mkEdge(pid, toId));
    };

    for (const stmt of ast) {
        if (stmt.kind === "action") {
            const n = mkAction(stmt.label, x, rowRef.y);
            nodes.push(n);
            if (firstId === null) firstId = n.id;
            wireFrom(lastIds, n.id);
            lastIds = [n.id];
            rowRef.y += GAP_Y;
        } else if (stmt.kind === "if") {
            // Parse the condition into an expr tree
            const expr = parseExpr(stmt.cond);

            // Walk the condition chain
            const condResult = walkCondExpr(expr, nodes, edges, x, rowRef);
            const condFirstId = condResult.firstId;

            if (firstId === null) firstId = condFirstId;
            wireFrom(lastIds, condFirstId);

            // ── Branches ──
            const leftHalf = Math.max(subtreeHalfWidth(stmt.body), GAP_X);
            const rightHalf = stmt.elseClause
                ? Math.max(subtreeHalfWidth(stmt.elseClause), GAP_X)
                : GAP_X;
            const dxLeft = -(leftHalf + GAP_X / 2);
            const dxRight = rightHalf + GAP_X / 2;

            const startY = rowRef.y;
            let maxY = startY;
            const branchEnds = [];

            // YES branch (body)
            if (stmt.body.length > 0) {
                const brRow = { y: startY };
                const subResult = walkAST(
                    stmt.body,
                    nodes,
                    edges,
                    x + dxLeft,
                    brRow,
                    colDepth + 1,
                );
                // Wire all yesIds → first body node
                if (subResult.firstId) {
                    for (const { id, handle } of condResult.yesIds)
                        edges.push(mkEdge(id, subResult.firstId, "Có", handle));
                }
                for (const eid of subResult.lastIds) branchEnds.push(eid);
                if (brRow.y > maxY) maxY = brRow.y;
            } else {
                // no body – yes goes straight to merge
                for (const { id, handle } of condResult.yesIds)
                    branchEnds.push({ id, handle, label: "Có", noBody: true });
            }

            // NO branch (else)
            if (stmt.elseClause && stmt.elseClause.length > 0) {
                const brRow = { y: startY };
                const subResult = walkAST(
                    stmt.elseClause,
                    nodes,
                    edges,
                    x + dxRight,
                    brRow,
                    colDepth + 1,
                );
                if (subResult.firstId) {
                    for (const { id, handle } of condResult.noIds)
                        edges.push(
                            mkEdge(id, subResult.firstId, "Không", handle),
                        );
                }
                for (const eid of subResult.lastIds) branchEnds.push(eid);
                if (brRow.y > maxY) maxY = brRow.y;
            } else {
                // no else – no goes to merge
                for (const { id, handle } of condResult.noIds)
                    branchEnds.push({
                        id,
                        handle,
                        label: "Không",
                        noBody: true,
                    });
            }

            // ── Merge ──
            rowRef.y = maxY + GAP_Y;
            const merge = mkMerge(x, rowRef.y);
            nodes.push(merge);

            for (const be of branchEnds) {
                if (typeof be === "string") edges.push(mkEdge(be, merge.id));
                else if (be.noBody)
                    edges.push(mkEdge(be.id, merge.id, be.label, be.handle));
                else edges.push(mkEdge(be, merge.id));
            }

            rowRef.y += GAP_Y;
            lastIds = [merge.id];
        } else if (stmt.kind === "while" || stmt.kind === "for") {
            const isFor = stmt.kind === "for";
            const expr = parseExpr(stmt.cond);
            const condResult = walkCondExpr(expr, nodes, edges, x, rowRef);

            if (firstId === null) firstId = condResult.firstId;
            wireFrom(lastIds, condResult.firstId);

            const bodyRow = { y: rowRef.y };
            const bodyResult = walkAST(
                stmt.body,
                nodes,
                edges,
                x + GAP_X,
                bodyRow,
                colDepth + 1,
            );

            // YES → vào body
            if (bodyResult.firstId) {
                for (const { id, handle } of condResult.yesIds)
                    edges.push(
                        mkEdge(
                            id,
                            bodyResult.firstId,
                            isFor ? "Lặp" : "Có",
                            handle,
                        ),
                    );
            }

            // Cuối body → loop back lên condition (dùng loopBack edge + targetHandle "loop")
            for (const eid of bodyResult.lastIds)
                edges.push(mkLoopEdge(eid, condResult.firstId)); // ← đổi sang mkLoopEdge

            if (bodyRow.y > rowRef.y) rowRef.y = bodyRow.y;
            rowRef.y += GAP_Y; // ← thêm: tạo khoảng trống bên dưới condition trước node tiếp theo
            const exitMerge = mkMerge(x, rowRef.y);
            nodes.push(exitMerge);

            for (const { id, handle } of condResult.noIds)
                edges.push(mkEdge(id, exitMerge.id, "Không", handle)); // ← truyền handle "false" → Position.Right

            rowRef.y += GAP_Y;
            lastIds = [exitMerge.id]; // từ đây các node tiếp theo nối từ bottom của merge
        }
    }

    return { lastIds, firstId };
}

// ─── Main export ──────────────────────────────────────────────────
export function parsePseudoCode(code) {
    _id = 0;
    const nodes = [];
    const edges = [];

    const start = mkStartEnd("Bắt đầu", X_CENTER, 0);
    nodes.push(start);

    const ast = parseToAST(code);
    const rowRef = { y: GAP_Y };
    const result = walkAST(ast, nodes, edges, X_CENTER, rowRef, 0);

    if (nodes.length > 1) edges.unshift(mkEdge(start.id, nodes[1].id));

    const end = mkStartEnd("Kết thúc", X_CENTER, rowRef.y);
    nodes.push(end);
    for (const eid of result.lastIds) edges.push(mkEdge(eid, end.id));

    return { nodes, edges };
}
