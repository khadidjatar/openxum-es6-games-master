"use strict";

const Color = Object.freeze({
    RED: 0,
    YELLOW: 1,
    NONE: -1,

    to_string(color) { return color_to_string(color); }
});

export function color_to_string(color) {
    switch (color) {
        case Color.RED:    return "RED";
        case Color.YELLOW: return "YELLOW";
        case Color.NONE:   return "NONE";
        default:
            throw new TypeError(`Invalid color: ${color}`);
    }
}

export function parse_color(input) {
    const str = String(input).toUpperCase();
    switch (str) {
        case "RED":
        case "0":
            return Color.RED;
        case "YELLOW":
        case "1":
            return Color.YELLOW;
        case "NONE":
        case "-1":
            return Color.NONE;
        default:
            throw new Error(`Invalid color: ${input}`);
    }
}

export default Color;