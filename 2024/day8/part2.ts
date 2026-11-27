import { convertStringIntoMatrix } from "../utils/helpers";
import { createLogger, LogLevel } from "../utils/logger";
import { Coordinates } from "../utils/types";
import { calculateDistance } from "./helpers";
import { Frequency } from "./types";

const logger = createLogger(LogLevel.DEBUG); // Change this to DEBUG to view debugging logs

/**
 * https://adventofcode.com/2024/day/8
 */

/**
 * Strategy:
 * 1. Get the height and width of the map. Later when calculating where antinodes are, we can use
 * these limits to exit early if an antinode is outside the map.
 * 2. Find a frequency (eg. a) then find the next occurrence of that frequency.
 * 3. Calculate the manhattan distance between the two and place an antinode at that distance from
 * frequency 1 and 2. We can create a type that marks the coordinates of the antinode and the 2 frequencies
 * that created it.
 * 4. Keep placing antinodes at the same distance until we hit the boundary
 * 5. Store the antinodes with their creator frequencies in a list. Check for duplicates as we enter new ones.
 */

/**
 * The character that represents a regular node in the map
 * Anything that is not this character is a frequency node
 */
const regularNodePoint = ".";

const antinodeSymbol = "#"; // The character that represents an antinode in the map

let frequencyArray: Frequency[] = []; // List of frequencies we find
let antinodeArray: Frequency[] = []; // List of our antinodes

/**
 * The map is always rectangular
 * @param content
 * @returns
 */
function getMapDimensions(content: string): [number, number] {
  const lines = content.split("\n").filter((line) => line !== "");
  const height = lines.length;
  const width = lines[0].length;

  return [width, height] as const;
}

/**
 * Iterate through the map (content) to find the occurrences of frequencies
 * @param content
 * @returns
 */
function iterateMatrix(
  frequencyMatrix: string[][],
  boundaries: Coordinates,
): Frequency | undefined {
  frequencyMatrix.forEach((row, y) => {
    row.forEach((cellFreq, x) => {
      // logger.debug(
      //   `Checking cell at coordinates (x: ${x}, y: ${y}) with value "${cell}"`,
      // );
      if (cellFreq !== regularNodePoint) {
        logger.debug(
          `Found frequency "${cellFreq}" at coordinates (x: ${x}, y: ${y})`,
        );

        const frequencyOne: Frequency = {
          type: cellFreq,
          coordinates: { x, y },
        };

        // Find the frequencies that match the current freq type
        const recurringFrequencies = frequencyArray.filter(
          (freq) => cellFreq === freq.type,
        );

        if (recurringFrequencies.length > 0) {
          addAntinode(frequencyOne);

          for (let data of recurringFrequencies) {
            console.log(data);
            addAntinode(data);
          }

          recurringFrequencies.some((frequencyTwo) => {
            findAntinodes(frequencyOne, frequencyTwo, boundaries);
            findAntinodes(frequencyTwo, frequencyOne, boundaries);
          });

          if (!recurringFrequencies.includes(frequencyOne)) {
            frequencyArray.push(frequencyOne);
            logger.debug(
              `Added "${frequencyOne.type}" at x: ${frequencyOne.coordinates.x}, y: ${frequencyOne.coordinates.y}`,
            );
          }
        } else {
          frequencyArray.push(frequencyOne);
          logger.debug(
            `Added "${frequencyOne.type}" at x: ${frequencyOne.coordinates.x}, y: ${frequencyOne.coordinates.y}`,
          );
        }

        return { type: cellFreq, coordinates: { x, y } };
      }
    });
  });

  return undefined; // ToDo: do something here
}

/**
 * Finds both antinode locations for a pair of frequencies
 */
function findAntinodes(
  frequencyOne: Frequency,
  frequencyTwo: Frequency,
  boundaries: Coordinates,
) {
  let distance = calculateDistance(
    frequencyTwo.coordinates,
    frequencyOne.coordinates,
  );
  logger.debug(
    `Distance between freq1 and freq2: x: ${distance.x}, y: ${distance.y}`,
  );

  let antinodeLoc = calculateAntinodeLocation(frequencyTwo, distance);
  while (
    antinodeLoc.coordinates.x < boundaries.x &&
    antinodeLoc.coordinates.x >= 0 &&
    antinodeLoc.coordinates.y < boundaries.y &&
    antinodeLoc.coordinates.y >= 0
  ) {
    addAntinode(antinodeLoc);
    antinodeLoc = calculateAntinodeLocation(antinodeLoc, distance);
  }
  logger.debug(
    `Antinode at x: ${antinodeLoc.coordinates.x}, y: ${antinodeLoc.coordinates.y} is out of bounds`,
  );
  return;
}

/**
 * Returns the location of an antinode of a pair of frequencies
 */
function calculateAntinodeLocation(
  originFrequency: Frequency,
  displacement: Coordinates,
): Frequency {
  return {
    type: antinodeSymbol,
    coordinates: {
      x: originFrequency.coordinates.x + displacement.x,
      y: originFrequency.coordinates.y + displacement.y,
    },
  };
}

function addAntinode(antinode: Frequency) {
  if (
    antinodeArray.find(
      (existingAntinode) =>
        existingAntinode.coordinates.x === antinode.coordinates.x &&
        existingAntinode.coordinates.y === antinode.coordinates.y,
    )
  ) {
    logger.debug(
      `Antinode "${antinode.type}" at x: ${antinode.coordinates.x}, y: ${antinode.coordinates.y} already exists. Skipping`,
    );
    return;
  }

  logger.debug(
    `Adding antinode "${antinode.type}" to x: ${antinode.coordinates.x}, y: ${antinode.coordinates.y}`,
  );
  antinodeArray.push(antinode);
}

export function solvePartTwo(content: string): number {
  const [width, height] = getMapDimensions(content);

  const frequencyMatrix = convertStringIntoMatrix(content);

  iterateMatrix(frequencyMatrix, { x: width, y: height });

  for (let data of antinodeArray) {
    console.log(data);
  }

  return antinodeArray.length;
}
