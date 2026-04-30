"use strict";

const Game_type = Object.freeze({
    SMALL: 3,
    MEDIUM: 6,
    LARGE: 9,
});

export function game_type_to_string(type) {
    switch (type) {
        case Game_type.SMALL:  return "SMALL";
        case Game_type.MEDIUM: return "MEDIUM";
        case Game_type.LARGE:  return "LARGE";
        default:
            throw new TypeError(`Invalid game type: ${type}`);
    }
}

export function parse_game_type(input) {
    const str = String(input).toUpperCase();
    switch (str) {
        case "SMALL":
        case "3":
            return Game_type.SMALL;
        case "MEDIUM":
        case "6":
            return Game_type.MEDIUM;
        case "LARGE":
        case "9":
            return Game_type.LARGE;
        default:
            throw new Error(`Invalid game type: ${input}`);
    }
}

export default Game_type;