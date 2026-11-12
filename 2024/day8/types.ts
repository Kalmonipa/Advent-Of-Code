import { Coordinates } from "../utils/types";

export type Frequency = {
  type: string; // eg. a, A, b, B, 0, 1, etc
  coordinates: Coordinates;
};

/**
 * frequency1 is the closest frequency to the antinode, frequency2 is the furthest frequency from the antinode
 */
export type Antinode = {
  coordinates: Coordinates;
  frequency1: Frequency;
  frequency2: Frequency;
};
