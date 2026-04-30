import Direction from "../../../openxum-core/games/kudosata/direction.mjs";

export const DRAWING_CONSTANTS = {
    TRIANGLE_LINE_WIDTH: 1,
    TRIANGLE_HOVER_LINE_WIDTH: 1.5,
    TRIANGLE_SELECTED_LINE_WIDTH: 2,
    STAR_RADIUS: 7,
    STAR_POINTS: 8,
    CIRCLE_RADIUS: 4,
    CIRCLE_PREVIEW_RADIUS: 2,
    DISABLED_COLOR: '#998e8e',
    HOVER_COLOR: '#0f0',
    INVALID_COLOR: '#c91e1e',
    VALID_COLOR: '#00FF00',
    SELECTED_COLOR: '#0066ff'
};

/**
 * Draws a triangle on the canvas
 * @param {Object} gui - The GUI object containing the context and origin
 * @param {{x: number, y: number}|undefined} offset - The offset to apply to the triangle's position
 * @param {{s1: {x: number, y: number}, s2: {x: number, y: number}, s3: {x: number, y: number}}|undefined} triangle - The triangle to draw
 * @param {Object} options - Drawing options
 * @param {boolean} [options.fill=true] - Whether to fill the triangle
 * @param {boolean} [options.disabled=false] - Whether the triangle is disabled
 * @param {boolean} [options.selected=false] - Whether the triangle is selected
 * @param {string} [options.strokeColor] - Custom stroke color
 * @param {number} [options.lineWidth] - Custom line width
 */
export function draw_triangle(gui, offset, triangle, options = {}) {
    const { fill = true, disabled = false, selected = false, strokeColor = null, lineWidth = null } = options;

    if (!triangle) {
        triangle = {
            s1: {x: -gui._cell_size / 2, y: gui._cell_size / 4},
            s2: {x: gui._cell_size / 2, y: gui._cell_size / 4},
            s3: {x: 0, y: -gui._cell_size / 4}
        };
    }
    if (!offset) { offset = {x: 0, y: 0}; }

    const savedStrokeStyle = gui._ctx.strokeStyle;
    const savedLineWidth = gui._ctx.lineWidth;
    const savedFillStyle = gui._ctx.fillStyle;

    if (strokeColor) gui._ctx.strokeStyle = strokeColor;
    if (lineWidth) gui._ctx.lineWidth = lineWidth;
    if (selected) {
        gui._ctx.strokeStyle = DRAWING_CONSTANTS.SELECTED_COLOR;
        gui._ctx.lineWidth = DRAWING_CONSTANTS.TRIANGLE_SELECTED_LINE_WIDTH;
    }

    gui._ctx.beginPath();
    gui._ctx.moveTo(triangle.s1.x + offset.x + gui._origin.x, triangle.s1.y + offset.y + gui._origin.y);
    gui._ctx.lineTo(triangle.s2.x + offset.x + gui._origin.x, triangle.s2.y + offset.y + gui._origin.y);
    gui._ctx.lineTo(triangle.s3.x + offset.x + gui._origin.x, triangle.s3.y + offset.y + gui._origin.y);
    gui._ctx.closePath();

    if (fill) { if (disabled) { gui._ctx.fillStyle = DRAWING_CONSTANTS.DISABLED_COLOR; } gui._ctx.fill(); }
    gui._ctx.stroke();

    gui._ctx.strokeStyle = savedStrokeStyle;
    gui._ctx.lineWidth = savedLineWidth;
    gui._ctx.fillStyle = savedFillStyle;
}

/**
 * Draws a circle on the canvas
 * @param {Object} gui - The GUI object
 * @param {{x: number, y: number}} offset - Offset for the circle position
 * @param {Direction} direction - Triangle direction
 * @param {number} radius - Circle radius
 * @param {boolean} isLeft - Whether it's a left connect (true) or right connect (false)
 * @param {boolean} isPreview - Whether this is for a preview (simplified positioning)
 * @param {number} cellSize - Size of the cell (default is gui._cell_size)
 */
export function draw_circle(gui, offset, direction, radius, isLeft = false, isPreview = false, cellSize = gui._cell_size) {
    gui._ctx.fillStyle = 'black';
    gui._ctx.beginPath();

    let x, y;

    if (isPreview) {
        const baseOffset = cellSize * 0.35;
        const smallOffset = cellSize * 0.17;
        x = offset.x + gui._origin.x + (isLeft ? -baseOffset : baseOffset);
        y = offset.y + gui._origin.y + smallOffset;
    }
    else {
        const baseOffset = cellSize * 0.38;
        const smallOffset = cellSize * 0.12;

        switch(direction) {
            case Direction.NORTH:
                x = offset.x + gui._origin.x + (isLeft ? -baseOffset : baseOffset);
                y = offset.y + gui._origin.y - smallOffset;
                break;
            case Direction.SOUTH:
                x = offset.x + gui._origin.x + (isLeft ? baseOffset : -baseOffset);
                y = offset.y + gui._origin.y + smallOffset;
                break;
            case Direction.EAST:
                x = offset.x + gui._origin.x + smallOffset;
                y = offset.y + gui._origin.y + (isLeft ? -baseOffset : baseOffset);
                break;
            case Direction.WEST:
                x = offset.x + gui._origin.x - smallOffset;
                y = offset.y + gui._origin.y + (isLeft ? baseOffset : -baseOffset);
                break;
        }
    }

    gui._ctx.arc(x, y, radius, 0, Math.PI * 2);
    gui._ctx.fill();
}

export function draw_star(gui, offset, radius, points) {
    gui._ctx.fillStyle = 'black';
    gui._ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
        const angle = (Math.PI / points) * i - Math.PI / 2;
        const r = (i % 2 === 0) ? radius : radius / 2;
        gui._ctx.lineTo(gui._origin.x + offset.x + r * Math.cos(angle), gui._origin.y + offset.y + r * Math.sin(angle));
    }
    gui._ctx.closePath();
    gui._ctx.fill();
}

export function adjacent(id){
    let adjacent = [];
    if (id.dir === Direction.NORTH){
        adjacent.push({x: id.x, y: id.y, dir: Direction.WEST});
        adjacent.push({x: id.x, y: id.y, dir: Direction.EAST});
        adjacent.push({x: id.x, y: id.y-1, dir: Direction.SOUTH});
    }
    else if (id.dir === Direction.SOUTH){
        adjacent.push({x: id.x, y: id.y, dir: Direction.WEST});
        adjacent.push({x: id.x, y: id.y, dir: Direction.EAST});
        adjacent.push({x: id.x, y: id.y+1, dir: Direction.NORTH});
    }
    else if (id.dir === Direction.EAST){
        adjacent.push({x: id.x, y: id.y, dir: Direction.NORTH});
        adjacent.push({x: id.x, y: id.y, dir: Direction.SOUTH});
        adjacent.push({x: id.x+1, y: id.y, dir: Direction.WEST});
    }
    else if (id.dir === Direction.WEST){
        adjacent.push({x: id.x, y: id.y, dir: Direction.NORTH});
        adjacent.push({x: id.x, y: id.y, dir: Direction.SOUTH});
        adjacent.push({x: id.x-1, y: id.y, dir: Direction.EAST});
    }
    return adjacent;
}

export function is_point_in_triangle(px, py, s1, s2, s3) {
    const { x: x1, y: y1 } = s1;
    const { x: x2, y: y2 } = s2;
    const { x: x3, y: y3 } = s3;

    const denom = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3);
    if (denom === 0) { return false; }

    const a = ((y2 - y3) * (px - x3) + (x3 - x2) * (py - y3)) / denom;
    const b = ((y3 - y1) * (px - x3) + (x1 - x3) * (py - y3)) / denom;
    const c = 1 - a - b;
    return a > 0 && b > 0 && c > 0;
}
