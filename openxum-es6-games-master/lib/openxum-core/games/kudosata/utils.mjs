import Color, {color_to_string, parse_color} from "./color.mjs";
import Triangle_type, {parse_triangle_type, triangle_type_to_string} from "./triangle_type.mjs";
import Direction, {direction_to_string, parse_direction} from "./direction.mjs";

export default class utils {
    constructor() {
        throw new Error("This class cannot be instantiated.");
    }

    static make_square_coord(x, y) {
        return {x: x, y: y};
    }

    static square_coord_to_string(obj) {
        return `SquareCoord(${obj.x}, ${obj.y})`;
    }

    static square_coord_from_string(str) {
        const match = str.match(/^SquareCoord\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/);
        if (!match) {
            throw new Error(`Invalid SquareCoord string: ${str}`);
        }
        return utils.make_square_coord(parseInt(match[1]), parseInt(match[2]));
    }

    static make_triangle_id(x, y, direction) {
        return {coord: utils.make_square_coord(x, y), direction: direction};
    }

    static make_triangle_id_with_coord(coord, direction) {
        return {coord: coord, direction: direction};
    }

    static triangle_id_to_string(obj) {
        return `TriangleId(${utils.square_coord_to_string(obj.coord)}, ${direction_to_string(obj.direction)})`;
    }

    static triangle_id_from_string(str) {
        const match = str.match(/^TriangleId\(\s*(SquareCoord\(\s*-?\d+\s*,\s*-?\d+\s*\))\s*,\s*([A-Z]+)\s*\)$/);
        if (!match) {
            throw new Error(`Invalid TriangleId string: ${str}`);
        }
        return utils.make_triangle_id_with_coord(utils.square_coord_from_string(match[1]), parse_direction(match[2]));
    }

    static make_triangle(x, y, direction, color, type) {
        return {id: utils.make_triangle_id(x, y, direction), color: color, type: type};
    }

    static make_triangle_with_coord(coord, direction, color, type) {
        return {id: utils.make_triangle_id_with_coord(coord, direction), color: color, type: type};
    }

    static makeTriangleWithId(id, color, type) {
        return {id: id, color: color, type: type};
    }

    static triangle_to_string(obj) {
        return `Triangle(${utils.triangle_id_to_string(obj.id)}, ${color_to_string(obj.color)}, ${triangle_type_to_string(obj.type)})`;
    }

    static triangle_from_string(str) {
        const match = str.match(/^Triangle\(\s*(TriangleId\(\s*(SquareCoord\(\s*-?\d+\s*,\s*-?\d+\s*\))\s*,\s*([A-Z]+)\s*\))\s*,\s*([A-Z]+)\s*,\s*([A-Z_]+)\s*\)$/);
        if (!match) {
            throw new Error(`Invalid Triangle string: ${str}`);
        }
        return utils.make_triangle_with_coord(utils.square_coord_from_string(match[2]), parse_direction(match[3]), parse_color(match[4]), parse_triangle_type(match[5]));
    }
}