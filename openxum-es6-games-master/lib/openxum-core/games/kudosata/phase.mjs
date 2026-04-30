'use strict'

const Phase = Object.freeze({
    PLACE_TRIANGLE: 0,
    FINISH: 1,
});

export function phase_to_string(phase) {
    switch (phase) {
        case Phase.PLACE_TRIANGLE: return "PLACE_TRIANGLE";
        case Phase.FINISH:         return "FINISH";
        default:
            throw new TypeError(`Invalid phase: ${phase}`);
    }
}

export function parse_phase(input) {
    const str = String(input).toUpperCase();
    switch (str) {
        case "PLACE_TRIANGLE":
        case "0":
            return Phase.PLACE_TRIANGLE;
        case "FINISH":
        case "1":
            return Phase.FINISH;
        default:
            throw new Error(`Invalid phase: ${input}`);
    }
}

export default Phase;