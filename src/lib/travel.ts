export const TOTAL_COUNTRIES = 195;

export type WonderId =
  | "chichenItza"
  | "christRedeemer"
  | "colosseum"
  | "greatWall"
  | "machuPicchu"
  | "petra"
  | "tajMahal";

export type ContinentId =
  | "asia"
  | "africa"
  | "europe"
  | "northAmerica"
  | "southAmerica"
  | "oceania"
  | "antarctica";

export type Wonder = {
  id: WonderId;
  name: string;
  country: string;
  imageUrl: string;
};

export type MustDoId =
  | "sakura"
  | "aurora"
  | "snowfall"
  | "desertDunes"
  | "wildlifeSafari"
  | "newYearCountdown"
  | "tropicalBeach"
  | "scubaDiving"
  | "milkyWay"
  | "bioluminescentBay"
  | "meteorShower"
  | "glacierIceCave"
  | "wildflowerSuperbloom"
  | "hotSprings"
  | "lanternFestival"
  | "visitACastle"
  | "disneyland"
  | "scenicTrainRide";

export type MustDoExperience = {
  id: MustDoId;
  name: string;
  imageUrl: string;
};

/** Stable Wikimedia thumbnail via direct upload URL (reliable in browsers). */
function commonsThumb(hashPath: string, width = 800) {
  const file = hashPath.split("/").pop()!;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${hashPath}/${width}px-${file}`;
}

/** Fallback via Special:FilePath for filenames with spaces. */
function wikiImage(filename: string, width = 800) {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=${width}`;
}

// New7Wonders (modern list). Images are remote so you can swap later.
export const SEVEN_WONDERS: Wonder[] = [
  {
    id: "greatWall",
    name: "Great Wall of China",
    country: "China",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/The%20Great%20Wall%20of%20China%20at%20Jinshanling-edit.jpg?width=800",
  },
  {
    id: "petra",
    name: "Petra",
    country: "Jordan",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Al%20Khazneh%20Petra%20edit%202.jpg?width=800",
  },
  {
    id: "colosseum",
    name: "Colosseum",
    country: "Italy",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Colosseo%202020.jpg?width=800",
  },
  {
    id: "chichenItza",
    name: "Chichén Itzá",
    country: "Mexico",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Chichen-Itza-Castillo-Seen-From-East.JPG?width=800",
  },
  {
    id: "machuPicchu",
    name: "Machu Picchu",
    country: "Peru",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Machu%20Picchu,%20Peru.jpg?width=800",
  },
  {
    id: "tajMahal",
    name: "Taj Mahal",
    country: "India",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Taj-Mahal.jpg?width=800",
  },
  {
    id: "christRedeemer",
    name: "Christ the Redeemer",
    country: "Brazil",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Cristo%20Redentor%20-%20Rio%20de%20Janeiro,%20Brasil.jpg?width=800",
  },
];

// Iconic must-do travel experiences (collectible tiles).
export const MUST_DO_EXPERIENCES: MustDoExperience[] = [
  {
    id: "sakura",
    name: "Sakura",
    imageUrl: commonsThumb("7/77/Sakura_at_Rikugien_Park_in_Tokyo.jpg"),
  },
  {
    id: "aurora",
    name: "Aurora",
    imageUrl: commonsThumb("6/6f/Aurora_Over_Sweden.jpg"),
  },
  {
    id: "snowfall",
    name: "Snowfall",
    imageUrl: commonsThumb("4/4f/Snow_on_trees.jpg"),
  },
  {
    id: "desertDunes",
    name: "Desert Dunes",
    imageUrl: wikiImage(
      "Wind blowing over sand dune in the Sahara desert south of the town of Mhamid El Ghezlane, Morocco.jpg"
    ),
  },
  {
    id: "wildlifeSafari",
    name: "Wildlife Safari",
    imageUrl: commonsThumb("3/3f/African_Bush_Elephant.jpg"),
  },
  {
    id: "newYearCountdown",
    name: "New Year Countdown",
    imageUrl: commonsThumb("8/82/Fireworks_over_Victoria_Harbour.jpg"),
  },
  {
    id: "tropicalBeach",
    name: "Tropical Beach",
    imageUrl: wikiImage("Anse Source d'Argent 2.jpg"),
  },
  {
    id: "scubaDiving",
    name: "Scuba Diving",
    imageUrl: commonsThumb("8/80/Scuba_diver_over_coral_reef.jpg"),
  },
  {
    id: "milkyWay",
    name: "Milky Way",
    imageUrl: commonsThumb("c/c3/ESO_-_Milky_Way.jpg"),
  },
  {
    id: "bioluminescentBay",
    name: "Bioluminescent Bay",
    imageUrl: wikiImage("Bioluminescent dinoflagellates.jpg"),
  },
  {
    id: "meteorShower",
    name: "Meteor Shower",
    imageUrl: commonsThumb("3/3f/Perseid_Meteor.jpg"),
  },
  {
    id: "glacierIceCave",
    name: "Glacier Ice Cave",
    imageUrl: wikiImage("Ice cave in Vatnajökull.jpg"),
  },
  {
    id: "wildflowerSuperbloom",
    name: "Wildflower Superbloom",
    imageUrl: commonsThumb("4/41/California_poppies.jpg"),
  },
  {
    id: "hotSprings",
    name: "Hot Springs",
    imageUrl: wikiImage("Blue Lagoon (geothermal spa).jpg"),
  },
  {
    id: "lanternFestival",
    name: "Lantern Festival Night",
    imageUrl: wikiImage("Pingxi Sky Lantern Festival.jpg"),
  },
  {
    id: "visitACastle",
    name: "Real Castle",
    imageUrl: commonsThumb("f/f8/Schloss_Neuschwanstein_2013.jpg"),
  },
  {
    id: "disneyland",
    name: "Disneyland",
    imageUrl: commonsThumb("1/13/Cinderella_Castle.jpg"),
  },
  {
    id: "scenicTrainRide",
    name: "Scenic Train Ride",
    imageUrl: wikiImage("Glacier Express at Landwasser Viaduct.jpg"),
  },
];

export const CONTINENTS: { id: ContinentId; name: string }[] = [
  { id: "asia", name: "Asia" },
  { id: "europe", name: "Europe" },
  { id: "africa", name: "Africa" },
  { id: "northAmerica", name: "North America" },
  { id: "southAmerica", name: "South America" },
  { id: "oceania", name: "Oceania" },
  { id: "antarctica", name: "Antarctica" },
];

export type TravelLog = {
  wondersVisited: WonderId[];
  mustDoVisited: MustDoId[];
  countriesVisited: string[]; // country names, normalized client-side
  continentsVisited: ContinentId[];
  notes?: string;
  updatedAt: string; // ISO string
};

export function defaultTravelLog(): TravelLog {
  return {
    wondersVisited: [],
    mustDoVisited: [],
    countriesVisited: [],
    continentsVisited: [],
    notes: "",
    updatedAt: new Date(0).toISOString(),
  };
}

/** Human-readable "last updated" for display (uses visitor locale). */
export function formatTravelLogUpdatedAt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime()) || d.getTime() === 0) return "Not yet updated";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

