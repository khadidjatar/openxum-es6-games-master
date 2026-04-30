"use strict";

export const Triangle_type = Object.freeze({
    UNDEFINED:  -1,
    NORMAL:    0,
    CONNECT_L: 1,
    CONNECT_R: 2,
    STAR:      3
});

export function triangle_type_to_string(type) {
    switch (type) {
        case Triangle_type.UNDEFINED: return "UNDEFINED";
        case Triangle_type.NORMAL:    return "NORMAL";
        case Triangle_type.CONNECT_L: return "CONNECT_L";
        case Triangle_type.CONNECT_R: return "CONNECT_R";
        case Triangle_type.STAR:      return "STAR";
        default:
            throw new TypeError(`Invalid triangle type value: ${type}`);
    }
}

export function parse_triangle_type(input) {
    const str = String(input).toUpperCase();
    switch (str) {
        case "UNDEFINED":
        case "-1":
            return Triangle_type.UNDEFINED;
        case "NORMAL":
        case "0":
            return Triangle_type.NORMAL;
        case "CONNECT_L":
        case "1":
            return Triangle_type.CONNECT_L;
        case "CONNECT_R":
        case "2":
            return Triangle_type.CONNECT_R;
        case "STAR":
        case "3":
            return Triangle_type.STAR;
        default:
            throw new Error(`Invalid triangle type: ${input}`);
    }
}

export default Triangle_type;