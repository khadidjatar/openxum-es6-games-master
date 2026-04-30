"use strict";

import OpenXum from '../../openxum/gui.mjs';
import Graphics from "../../graphics/index.mjs";
import {adjacent, draw_triangle, draw_circle, draw_star, is_point_in_triangle, DRAWING_CONSTANTS} from "./gui_utils.js";
import utils from "../../../openxum-core/games/kudosata/utils.mjs";
import Color, {parse_color} from "../../../openxum-core/games/kudosata/color.mjs";
import Triangle_type from "../../../openxum-core/games/kudosata/triangle_type.mjs";
import Direction from "../../../openxum-core/games/kudosata/direction.mjs";
import Move from "../../../openxum-core/games/kudosata/move.mjs";

const UI_CONSTANTS = {
    MARGIN: 5,
    BOARD_SIZE: { width: 400, height: 400 },
    RULES_BTN: {
        x: 0, y: 10,
        width: 110,
        height: 30,
        color: '#4CAF50',
        textColor: 'white'
    },
    AVAILABLE_TRIANGLES_SIZE: 45,
    DRAG_THRESHOLD: 20,
    FONTS: {
        TITLE: '20px Calibri',
        RULES_BTN: '14px Arial',
        COUNTS: '15px Calibri'
    }
};

export default class Gui extends OpenXum.Gui {
    constructor(c, e, l, g) {
        super(c, e, l, g);
        this._move = null;
        this._canvas = null;
        this._ctx = null;
        this._size = e._size;
        this._margin = UI_CONSTANTS.MARGIN;
        this._origin = {x: 0, y: 0};
        this._board_size = UI_CONSTANTS.BOARD_SIZE;
        this._board_offset = {x: 0, y: 0};

        this._rules_btn_area = UI_CONSTANTS.RULES_BTN;

        this._selected_triangle = { color: null, type: null };
        this._drag_state = { is_dragging: false, is_drag_without_maintain: false, start_pos: { x: 0, y: 0 } };

        this._triangles_reserve = this._initialize_reserve_triangles(e);
        this._available_triangles_size = UI_CONSTANTS.AVAILABLE_TRIANGLES_SIZE;

        e._end_turn_callback = (new_color) => this.end_turn(new_color);

        this._cell_size = 0;
        this._triangles = new Map();
        this._valid_triangleIDs = [];
    }

    _initialize_reserve_triangles(engine) {
        return [{
            side: Color.RED,
            offsets: [{x: -245, y: -250}, {x: -180, y: -250}, {x: -115, y: -250}, {x: -50, y: -250}],
            text_offsets: [{x: -285, y: 200}, {x: -285, y: 220}, {x: -285, y: 240}, {x: -285, y: 260}],
            text: ['Classic: ', 'Star: ', 'Connect left: ', 'Connect right: '],
            types: [Triangle_type.NORMAL, Triangle_type.STAR, Triangle_type.CONNECT_L, Triangle_type.CONNECT_R],
            summits: [],
            color: '#FF0000',
            can_select: engine._current_color === Color.RED
        }, {
            side: Color.YELLOW,
            offsets: [{x: 245, y: -250}, {x: 180, y: -250}, {x: 115, y: -250}, {x: 50, y: -250}],
            text_offsets: [{x: 285, y: 200}, {x: 285, y: 220}, {x: 285, y: 240}, {x: 285, y: 260}],
            text: ['Classic: ', 'Star: ', 'Connect left: ', 'Connect right: '],
            types: [Triangle_type.NORMAL, Triangle_type.STAR, Triangle_type.CONNECT_L, Triangle_type.CONNECT_R],
            summits: [],
            color: '#FFFF00',
            can_select: engine._current_color === Color.YELLOW
        }];
    }

    set_canvas(canvas) {
        super.set_canvas(canvas);
        this._canvas = canvas;
        this._ctx = canvas.getContext('2d');
        this._cell_size = Math.min(this._board_size.width, this._board_size.height) / this._size;
        this._origin = {
            x: (this._canvas.width - this._board_size.width) / 2 + this._board_size.width / 2,
            y: (this._canvas.height - this._board_size.height) / 2 + this._board_size.height / 2
        };

        this._init_trianglesIDs();
        for (let id of this._valid_triangleIDs) { this._triangles.set(id, this._init_triangle(id)); }
        this._init_available_triangles();

        this._register_event_handlers();
        this.draw();
    }

    _register_event_handlers() {
        this._canvas.addEventListener('click', e => this._on_click(e), false);
        this._canvas.addEventListener('mousemove', e => this._on_mouse_move(e));
        this._canvas.addEventListener('mousedown', e => this._on_mouse_down(e));
        this._canvas.addEventListener('mouseup', e => this._on_mouse_up(e));
        this._canvas.addEventListener('contextmenu', e => { this._on_mouse_context_menu(e); }, false);
    }

    draw() {
        this._clear_canvas();
        this._draw_background();
        this._draw_board();
        this._draw_placed_triangles();
        this._draw_available_triangles();
        this._draw_UI();
    }

    get_move() { return this._move; }

    is_animate() { return false; }

    is_remote() { return false; }

    move(m) {
        this._move = m;
        this._manager.play();
    }

    reset() {
        this._move = null;
        this._reset_selection();
        this.draw();
    }

    unselect() {
        this._move = null;
        this._reset_selection();
    }

    end_turn(new_color) {
        this._triangles_reserve.forEach(group => { group.can_select = (new_color === group.side); });
        this._move = null;
        this._reset_selection();
        this.draw();
    }

    _clear_canvas() { this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height); }

    _draw_background() {
        this._ctx.fillStyle = '#FFFFFF';
        this._ctx.strokeStyle = "#000000";
        this._ctx.lineWidth = 1;
        Graphics.board.draw_round_rect(this._context, this._margin, this._margin, this._canvas.width - 2 * this._margin, this._canvas.height - 2 * this._margin, 15, true, true);
    }

    _draw_board() { for (let id of this._valid_triangleIDs) { draw_triangle(this, this._board_offset, this._triangles.get(id)); } }

    _draw_placed_triangles() {
        for (let triStr of this.engine().get_board().get_triangles()) {
            const triObj = utils.triangle_from_string(triStr);
            const idObj = triObj.id;
            const tri = this._init_triangle({ x: idObj.coord.x, y: idObj.coord.y, dir: idObj.direction });

            this._ctx.fillStyle = triObj.color === Color.RED ? "#FF0000" : "#FFFF00";
            this._ctx.strokeStyle = "#000";
            draw_triangle(this, this._board_offset, tri, { fill: true });

            const offset = this._board_offset;
            const center = this._get_triangle_center(tri, offset);

            switch (triObj.type) {
                case Triangle_type.STAR: draw_star(this, center, DRAWING_CONSTANTS.STAR_RADIUS, DRAWING_CONSTANTS.STAR_POINTS); break;
                case Triangle_type.CONNECT_L: draw_circle(this, center, idObj.direction, DRAWING_CONSTANTS.CIRCLE_RADIUS, false, false); break;
                case Triangle_type.CONNECT_R: draw_circle(this, center, idObj.direction, DRAWING_CONSTANTS.CIRCLE_RADIUS, true, false); break;
            }
        }
    }

    _get_triangle_center(triangle, offset) {
        const p1 = { x: triangle.s1.x + offset.x + this._origin.x, y: triangle.s1.y + offset.y + this._origin.y };
        const p2 = { x: triangle.s2.x + offset.x + this._origin.x, y: triangle.s2.y + offset.y + this._origin.y };
        const p3 = { x: triangle.s3.x + offset.x + this._origin.x, y: triangle.s3.y + offset.y + this._origin.y };

        const cx = (p1.x + p2.x + p3.x) / 3;
        const cy = (p1.y + p2.y + p3.y) / 3;

        return { x: cx - this._origin.x - offset.x, y: cy - this._origin.y - offset.y };
    }

    _draw_available_triangles() {
        this._ctx.strokeStyle = '#000000';
        this._ctx.lineWidth = 1;

        const triangleCounts = this.engine().get_triangle_count();

        for (const group of this._triangles_reserve) {
            for (let i = 0; i < group.offsets.length; i++) {
                const sideCounts = triangleCounts.get(group.side);
                const count = sideCounts?.get(group.types[i]) ?? 0;

                const isSelected = this._selected_triangle.color === group.side && this._selected_triangle.type === group.types[i];
                const canSelect = group.can_select && count > 0;

                const originalFillStyle = this._ctx.fillStyle;
                if (!canSelect) {
                    this._ctx.fillStyle = DRAWING_CONSTANTS.DISABLED_COLOR;
                } else {
                    this._ctx.fillStyle = group.color;
                }

                draw_triangle(this, undefined, group.summits[i], { fill: true, disabled: !canSelect, selected: isSelected });

                if (i === 1) { draw_star(this, group.offsets[i], DRAWING_CONSTANTS.STAR_RADIUS, DRAWING_CONSTANTS.STAR_POINTS); }
                else if (i === 2) { draw_circle(this, group.offsets[i], Direction.NORTH, DRAWING_CONSTANTS.CIRCLE_PREVIEW_RADIUS, true, true, UI_CONSTANTS.AVAILABLE_TRIANGLES_SIZE); }
                else if (i === 3) { draw_circle(this, group.offsets[i], Direction.NORTH, DRAWING_CONSTANTS.CIRCLE_PREVIEW_RADIUS, false, true, UI_CONSTANTS.AVAILABLE_TRIANGLES_SIZE); }

                this._ctx.fillStyle = originalFillStyle;
            }
        }

        this._draw_available_triangles_text();
    }

    _draw_available_triangles_text() {
        this._ctx.fillStyle = '#000';
        this._ctx.font = UI_CONSTANTS.FONTS.COUNTS;
        this._ctx.textBaseline = 'middle';

        const triangle_Counts = this.engine().get_triangle_count();
        for (let group of this._triangles_reserve) {
            if (group.side === Color.RED) { this._ctx.textAlign = 'left'; }
            else if (group.side === Color.YELLOW) { this._ctx.textAlign = 'right'; }

            for (let i = 0; i < group.text_offsets.length; i++) {
                this._ctx.fillText(group.text[i] + triangle_Counts.get(group.side).get(group.types[i]), group.text_offsets[i].x + this._origin.x, group.text_offsets[i].y + this._origin.y);
            }
        }
    }

    _draw_UI() {
        // Draw the board title
        this._ctx.font = UI_CONSTANTS.FONTS.TITLE;
        this._ctx.textAlign = 'center';
        this._ctx.fillStyle = this.engine().current_color() === Color.RED ? '#FF0000' : '#FFFF00';
        this._ctx.fillText(this.engine().current_color() === Color.RED ? "Red's turn" : "Yellow's turn", this._canvas.width / 2, this._margin + 20);

        // Rules button
        this._ctx.fillStyle = UI_CONSTANTS.RULES_BTN.color;
        this._ctx.fillRect(this._canvas.width - this._rules_btn_area.width - 10, this._rules_btn_area.y, this._rules_btn_area.width, this._rules_btn_area.height);
        this._ctx.fillStyle = UI_CONSTANTS.RULES_BTN.textColor;
        this._ctx.font = UI_CONSTANTS.FONTS.RULES_BTN;
        this._ctx.fillText('Game Rules', this._canvas.width - this._rules_btn_area.width / 2 - 10, this._rules_btn_area.y + this._rules_btn_area.height / 2);

        // Selected triangle indicator
        if (this._selected_triangle.color !== null) { this._draw_selected_triangle_indicator(); }
    }

    _draw_selected_triangle_indicator() {
        const color = this._selected_triangle.color === Color.RED ? "Red" : "Yellow";
        const type = this._get_triangle_type_name(this._selected_triangle.type);

        this._ctx.font = '16px Calibri';
        this._ctx.fillStyle = '#333';
        this._ctx.textAlign = 'center';
        this._ctx.fillText(`Selected: ${color} ${type}`, this._canvas.width / 2, this._canvas.height - 20);
    }

    _get_triangle_type_name(type) {
        switch(type) {
            case Triangle_type.NORMAL: return "Classic";
            case Triangle_type.STAR: return "Star";
            case Triangle_type.CONNECT_L: return "Connect Left";
            case Triangle_type.CONNECT_R: return "Connect Right";
            default: return "Unknown";
        }
    }

    _on_mouse_context_menu(e) {
        e.preventDefault();
        this._reset_drag_state();
        this._reset_selection();
        this.draw();
    }

    _on_mouse_down(e) {
        if (this._drag_state.is_dragging || this._drag_state.is_drag_without_maintain) { return; }
        if (e.button === 2) { return; }

        const pos = this._get_click_position(e);
        const triangleInfo = this._get_triangle_at_position(pos);

        if (triangleInfo && triangleInfo.canSelect) {
            this._drag_state.is_dragging = true;
            this._drag_state.start_pos = { x: pos.x, y: pos.y };
            this._selected_triangle.color = triangleInfo.color;
            this._selected_triangle.type = triangleInfo.type;
            this.draw();
        }
    }

    _on_mouse_up(e) {
        const pos = this._get_click_position(e);

        if (this._drag_state.is_dragging) {
            const distance = Math.hypot(pos.x - this._drag_state.start_pos.x, pos.y - this._drag_state.start_pos.y);
            if (distance < UI_CONSTANTS.DRAG_THRESHOLD) { this._drag_state.is_dragging = false; } // Consider click
            else {
                this._drag_state.is_dragging = false;
                this._drag_state.is_drag_without_maintain = true;
            }
        }

        if (this._drag_state.is_drag_without_maintain) { this._place_dragged_triangle(pos); }
    }

    _on_click(e) {
        if (e.button === 2) return;
        const pos = this._get_click_position(e);

        if (this._handle_rules_button(pos)) return;

        const triangleInfo = this._get_triangle_at_position(pos);
        if (triangleInfo && triangleInfo.canSelect) {
            this._selected_triangle.color = triangleInfo.color;
            this._selected_triangle.type = triangleInfo.type;
            this.draw();
            return;
        }

        if (this._selected_triangle.color !== null) {
            const target = this._get_triangle_at(pos);
            if (target) { this._place_triangle(target); }
        }
    }


    _on_mouse_move(e) {
        this.draw();

        const pos = this._get_click_position(e);
        const triangle = this._get_triangle_at(pos);

        if (triangle && (this._selected_triangle.color !== null || this._drag_state.is_dragging || this._drag_state.is_drag_without_maintain)) {
            const color = this._selected_triangle.color ?? this._drag_state.color;
            const type = this._selected_triangle.type ?? this._drag_state.type;

            if (this.engine().get_board().is_valid_to_place({coord: {x: triangle.x, y: triangle.y}, direction: triangle.dir}, color, type)) {
                this._ctx.strokeStyle = DRAWING_CONSTANTS.VALID_COLOR;
            } else {
                this._ctx.strokeStyle = DRAWING_CONSTANTS.INVALID_COLOR;
            }

            this._ctx.lineWidth = DRAWING_CONSTANTS.TRIANGLE_HOVER_LINE_WIDTH;
            draw_triangle(this, this._board_offset, this._triangles.get(triangle), { fill: false });
        }

        // Highlight hovered available triangle
        let isHoveringAvailableTriangle = false;
        for (let group of this._triangles_reserve) {
            if (!group.can_select) { continue; }

            for (let i = 0; i < group.summits.length; i++) {
                const count = this.engine().get_triangle_count().get(group.side).get(group.types[i]);
                if (count > 0 && is_point_in_triangle(pos.x - this._origin.x, pos.y - this._origin.y, group.summits[i].s1, group.summits[i].s2, group.summits[i].s3)) {
                    this._ctx.strokeStyle = DRAWING_CONSTANTS.HOVER_COLOR;
                    this._ctx.lineWidth = DRAWING_CONSTANTS.TRIANGLE_HOVER_LINE_WIDTH;
                    draw_triangle(this, undefined, group.summits[i], { fill: false });
                    isHoveringAvailableTriangle = true;
                    break;
                }
            }
            if (isHoveringAvailableTriangle) break;
        }

        // Show triangle preview when dragging or when a triangle is selected
        if (this._drag_state.is_dragging || this._drag_state.is_drag_without_maintain) { this._draw_drag_preview(pos); }
        else if (this._selected_triangle.color !== null && !isHoveringAvailableTriangle) { this._draw_drag_preview(pos); }
    }

    _draw_drag_preview(pos) {
        const target = this._get_triangle_at(pos);
        if (!target) return;

        this._ctx.save();
        this._ctx.translate(pos.x, pos.y);
        this._ctx.rotate({0: Math.PI, 1: Math.PI / 2, 2: 0, 3: -Math.PI / 2}[target.dir]);
        this._ctx.scale(0.5, 0.5);

        this._ctx.fillStyle = this._selected_triangle.color === Color.RED ? '#FF0000' : '#FFFF00';
        this._ctx.strokeStyle = '#000';
        this._ctx.lineWidth = 1;
        draw_triangle(this, {x: -this._origin.x, y: -this._origin.y});

        const center = {x: -this._origin.x, y: -this._origin.y};
        switch(this._selected_triangle.type) {
            case Triangle_type.STAR: draw_star(this, center, DRAWING_CONSTANTS.STAR_RADIUS, DRAWING_CONSTANTS.STAR_POINTS); break;
            case Triangle_type.CONNECT_L: draw_circle(this, center, Direction.NORTH, DRAWING_CONSTANTS.CIRCLE_PREVIEW_RADIUS, true, true); break;
            case Triangle_type.CONNECT_R: draw_circle(this, center, Direction.NORTH, DRAWING_CONSTANTS.CIRCLE_PREVIEW_RADIUS, false, true); break;
        }

        this._ctx.restore();
    }

    _get_triangle_at_position(pos) {
        for (const group of this._triangles_reserve) {
            const localX = pos.x - this._origin.x;
            const localY = pos.y - this._origin.y;

            for (let i = 0; i < group.summits.length; i++) {
                if (is_point_in_triangle(localX, localY, group.summits[i].s1, group.summits[i].s2, group.summits[i].s3)) {
                    const count = this.engine().get_triangle_count().get(group.side).get(group.types[i]);
                    return { color: group.side, type: group.types[i], canSelect: group.can_select && count > 0 };
                }
            }
        }
        return null;
    }

    _place_triangle(target) {
        const move = new Move( this._selected_triangle.type, parse_color(this._selected_triangle.color), {coord: {x: target.x, y: target.y}, direction: target.dir});

        try {
            this.engine().move(move);
            this._reset_selection();
            this.draw();
        }
        catch (error) { console.error("Invalid move:", error); }
    }

    _place_dragged_triangle(pos) {
        const target = this._get_triangle_at(pos);
        if (!target || this._selected_triangle.color === null) { return; }
        this._place_triangle(target);
        this._reset_drag_state();
    }

    _reset_drag_state() {
        this._drag_state.is_dragging = false;
        this._drag_state.is_drag_without_maintain = false;
        this._drag_state.start_pos = { x: 0, y: 0 };
    }

    _reset_selection() {
        this._selected_triangle.color = null;
        this._selected_triangle.type = null;
    }

    _handle_rules_button(pos) {
        if (this._is_in_rules_button(pos)) { this._show_rules_popup(); return true; }
        return false;
    }

    _show_rules_popup() {
        const rulesText = [
            "══════════ SETUP ══════════",
            "• Board starts empty",
            "• Each player has all triangle pieces",
            "• Red plays first",
            "",
            "════════ TURN STRUCTURE ════════",
            "1. Pick a triangle from your reserve",
            "2. Place it on any empty cell",
            "3. Pieces can't be moved after placement",
            "",
            "═════════ TERRITORIES ═════════",
            "• Connected group of your triangles",
            "• Star pieces make territory uncapturable",
            "",
            "═══════════ CAPTURE ═══════════",
            "• Complete enclosure required",
            "• Numerical superiority needed",
            "• Captured pieces flip color",
            "",
            "═════════ ENDGAME ═════════",
            "• Game ends when no pieces remain",
            "• Winner has most triangles in territories",
        ].join("\n");

        const alertBox = document.createElement('div');
        alertBox.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: white;
            padding: 20px;
            border-radius: 10px;
            z-index: 1000;
            max-width: 80%;
            max-height: 80vh;
            overflow: auto;
            white-space: pre-line;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        `;
        alertBox.textContent = rulesText;

        const closeBtn = document.createElement('button');
        closeBtn.textContent = 'Close';
        closeBtn.style.cssText = `
            margin-top: 20px;
            padding: 8px 16px;
            background-color: #4CAF50;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        `;

        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            z-index: 999;
        `;

        const cleanup = () => { document.body.removeChild(alertBox); document.body.removeChild(overlay); };
        closeBtn.onclick = cleanup;
        overlay.onclick = cleanup;

        alertBox.appendChild(closeBtn);
        document.body.appendChild(overlay);
        document.body.appendChild(alertBox);
    }

    _is_in_rules_button(pos) {
        return pos.x >= this._canvas.width - this._rules_btn_area.width - 10 &&
            pos.x <= this._canvas.width - 10 &&
            pos.y >= this._rules_btn_area.y &&
            pos.y <= this._rules_btn_area.y + this._rules_btn_area.height;
    }

    // From manalath/gui.mjs
    _get_click_position(e) {
        let rect = this._canvas.getBoundingClientRect();
        return {x: (e.clientX - rect.left) * this._scaleX, y: (e.clientY - rect.top) * this._scaleY};
    }

    _get_triangle_at(pos) {
        for (let id of this._valid_triangleIDs) {
            const triangle = this._triangles.get(id);
            if (triangle) {
                const s1 = {x: triangle.s1.x + this._board_offset.x + this._origin.x, y: triangle.s1.y + this._board_offset.y + this._origin.y};
                const s2 = {x: triangle.s2.x + this._board_offset.x + this._origin.x, y: triangle.s2.y + this._board_offset.y + this._origin.y};
                const s3 = {x: triangle.s3.x + this._board_offset.x + this._origin.x, y: triangle.s3.y + this._board_offset.y + this._origin.y};
                if (is_point_in_triangle(pos.x, pos.y, s1, s2, s3)) { return id; }
            }
        }
        return null;
    }

    _init_triangle(id) {
        const x = (id.x * this._cell_size) - this._board_size.width / 2;
        const y = (id.y * this._cell_size) - this._board_size.height / 2;
        const w = this._cell_size;
        const h = this._cell_size;

        let s1, s2, s3;

        if (id.dir === Direction.NORTH) { s1 = {x: x, y: y}; s2 = {x: x + w, y: y}; s3 = {x: x + (w / 2), y: y + (h / 2)}; }
        else if (id.dir === Direction.EAST) { s1 = {x: x + w, y: y}; s2 = {x: x + w, y: y + h}; s3 = {x: x + (w / 2), y: y + (h / 2)}; }
        else if (id.dir === Direction.SOUTH) { s1 = {x: x + w, y: y + h}; s2 = {x: x, y: y + h}; s3 = {x: x + (w / 2), y: y + (h / 2)}; }
        else if (id.dir === Direction.WEST) { s1 = {x: x, y: y + h}; s2 = {x: x, y: y}; s3 = {x: x + (w / 2), y: y + (h / 2)}; }

        return {s1: s1, s2: s2, s3: s3};
    }

    _init_trianglesIDs() {
        const mod = this._size / 3;

        for (let i = 0; i < this._size; i++) {
            for (let j = 0; j < this._size; j++) {
                if ((i < mod && j < mod && i + j < mod) || (i >= 2 * mod && j >= 2 * mod && i + j >= (this._size === 3 ? 4 : this._size === 6 ? 9 : 14)) ||
                    (i < mod && j >= 2 * mod && i + j >= 2 * mod + 2 * i) || (i >= 2 * mod && j < mod && i + j >= 2 * mod + 2 * j)) { continue; }
                this._valid_triangleIDs.push({x: i, y: j, dir: Direction.NORTH});
                this._valid_triangleIDs.push({x: i, y: j, dir: Direction.SOUTH});
                this._valid_triangleIDs.push({x: i, y: j, dir: Direction.EAST});
                this._valid_triangleIDs.push({x: i, y: j, dir: Direction.WEST});
            }
        }

        let additional_triangles = [];
        for (let id of this._valid_triangleIDs) {
            for (let adj of adjacent(id)){
                if (adj.x < 0 || adj.y < 0 || adj.x >= this._size || adj.y >= this._size) { continue; }
                if (this._valid_triangleIDs.findIndex(triangle => triangle.x === adj.x && triangle.y === adj.y && triangle.dir === adj.dir) !== -1) { continue; }
                additional_triangles.push(adj);
            }
        }

        for (let id of additional_triangles) { this._valid_triangleIDs.push(id); }
    }

    _init_available_triangles() {
        for (const group of this._triangles_reserve) {
            for (let i = 0; i < group.offsets.length; i++) {
                const triangle = {
                    s1: {x: -this._available_triangles_size / 2 + group.offsets[i].x, y: this._available_triangles_size / 4 + group.offsets[i].y},
                    s2: {x: this._available_triangles_size / 2 + group.offsets[i].x, y: this._available_triangles_size / 4 + group.offsets[i].y},
                    s3: {x: 0 + group.offsets[i].x, y: -this._available_triangles_size / 4 + group.offsets[i].y}
                };
                group.summits[i] = {s1: triangle.s1, s2: triangle.s2, s3: triangle.s3};
            }
        }
    }
}