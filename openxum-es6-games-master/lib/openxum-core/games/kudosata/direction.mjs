"use strict";

const Direction = Object.freeze({
    NORTH: 0,
    WEST: 1,
    SOUTH: 2,
    EAST: 3
});

export function direction_to_string(direction) {
    switch (direction) {
        case Direction.NORTH: return "NORTH";
        case Direction.WEST:  return "WEST";
        case Direction.SOUTH: return "SOUTH";
        case Direction.EAST:  return "EAST";
        default:
            throw new TypeError(`Invalid direction: ${direction}`);
    }
}

export function parse_direction(input) {
    const str = String(input).toUpperCase();
    switch (str) {
        case "NORTH":
        case "0":
            return Direction.NORTH;
        case "WEST":
        case "1":
            return Direction.WEST;
        case "SOUTH":
        case "2":
            return Direction.SOUTH;
        case "EAST":
        case "3":
            return Direction.EAST;
        default:
            throw new Error(`Invalid direction: ${input}`);
    }
}

export default Direction;