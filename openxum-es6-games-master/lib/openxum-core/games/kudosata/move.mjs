"use strict";
import OpenXum from '../../openxum/index.mjs';
import utils from "./utils.mjs";

class Move extends OpenXum.Move {
    /**
     * Move class
     * @param {number} type - Type of the move (MoveType)
     * @param {number} color - Color of the move (Color)
     * @param {{coord: {x: number, y: number}, direction: number}|string} to - Coordinates of the move
     */
    constructor(type, color, to) {
        super();
        this.type = type;
        this.color = color;
        this.to = typeof to === 'string' ? utils.triangle_id_from_string(to) : to;
    }

    decode(str) {
        let color = str[0] === 'Y' ? Color.YELLOW : Color.RED;
        let direction = str[3];
        switch (direction) {
            case 'N': direction = 0; break;
            case 'E': direction = 1; break;
            case 'S': direction = 2; break;
            default: direction = 3; break;
        }
        this.to = { x: str[1] - '1', y: str[2] - '1', direction: direction };
        this.type = parseInt(str.substring(4));
    }

    encode() {
        let color = this.color === Color.YELLOW ? 'Y' : 'R';
        let direction = this.to.direction;
        switch (direction) {
            case 0: direction = 'N'; break;
            case 1: direction = 'E'; break;
            case 2: direction = 'S'; break;
            default: direction = 'W'; break;
        }
        return `${color}${this.to.x + 1}${this.to.y + 1}${direction}${this.type}`;
    }

    from_object(data) {
        this.type = data.type;
        this.color = data.color;
        if (data.to) { this.to = { coord: { x: data.to.coord.x, y: data.to.coord.y }, direction: data.to.direction }; }
        else { this.to = null; }
    }

    to_object() {
        return { type: this.type, color: this.color, to: this.to };
    }

    to_string() {
        return `Move(type: ${this.type}, color: ${this.color}, to: ${utils.triangle_id_to_string(this.to)})`;
    }
}

export default Move;