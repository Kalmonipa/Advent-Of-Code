import { Coordinates } from "../utils/types";

/**
 * Calculates the distance up/down and left/right from one
 * coordinate to another
 */
export function calculateDistance(
  coordOne: Coordinates,
  coordTwo: Coordinates,
): Coordinates {
  return { x: coordOne.x - coordTwo.x, y: coordOne.y - coordTwo.y };
}
