export interface CoreEntry {
  z: number;
  pack: 1 | 2 | 3 | 4 | 5 | 6;
  picture: string;
  decoys: [string, string];
  say: string;
  hook: string;
  more: string;
  hazard?: string;
  sources: string[];
}
export const PACK_TITLES: Record<number, string> = { 1: "In You" };
export const packNumbers = [
  [1, 6, 7, 8, 20],
  [11, 17, 19, 26, 13],
  [29, 47, 79, 30, 50],
  [2, 10, 18, 12, 3],
  [14, 15, 16, 28, 53],
  [9, 5, 4, 80, 82],
];
export const introSource =
  "https://www.acs.org/middleschoolchemistry/lessonplans/chapter4/lesson2.html";
export const core: CoreEntry[] = [
  {
    z: 1,
    pack: 1,
    picture: "Water",
    decoys: ["Gold", "Wire"],
    say: "In water, two hydrogen atoms join one oxygen atom.",
    hook: "H for hydro. Hydro means water.",
    more: "Hydrogen got its name because it forms water with oxygen.",
    sources: [
      "https://periodic-table.rsc.org/element/1/hydrogen",
      "https://www.usgs.gov/media/images/water-isotopes-diagram",
    ],
  },
  {
    z: 6,
    pack: 1,
    picture: "Pencil",
    decoys: ["Gold", "Water"],
    say: "The dark part of a pencil contains carbon.",
    hook: "Draw a C with carbon.",
    more: "Pencil “lead” contains graphite and clay. Graphite is a form of carbon.",
    sources: [
      "https://periodic-table.rsc.org/element/6/carbon",
      "https://www.acs.org/education/whatischemistry/adventures-in-chemistry/secret-science-stuff/pencil.html",
    ],
  },
  {
    z: 7,
    pack: 1,
    picture: "Air",
    decoys: ["Wire", "Gold"],
    say: "About 78 out of 100 parts of air are nitrogen.",
    hook: "N is the number one gas in air.",
    more: "Even though you cannot see it, most of each breath is nitrogen.",
    sources: ["https://periodic-table.rsc.org/element/7/nitrogen"],
  },
  {
    z: 8,
    pack: 1,
    picture: "Lungs",
    decoys: ["Gold", "Helium"],
    say: "Your lungs take oxygen from the air you breathe.",
    hook: "Make an O with your mouth.",
    more: "Oxygen moves from your lungs into your blood.",
    sources: [
      "https://periodic-table.rsc.org/element/8/oxygen",
      "https://www.nhlbi.nih.gov/health/lungs",
    ],
  },
  {
    z: 20,
    pack: 1,
    picture: "Bones",
    decoys: ["Wire", "Gold"],
    say: "Calcium joins other elements to help build bones and teeth.",
    hook: "Calcium keeps your canine teeth strong. Both start with Ca.",
    more: "Most of your body’s calcium is stored in your bones.",
    sources: [
      "https://periodic-table.rsc.org/element/20/calcium",
      "https://ods.od.nih.gov/factsheets/Calcium-HealthProfessional/",
    ],
  },
];
export const packEntries = (pack: number) =>
  core.filter((e) => e.pack === pack);
export const entryFor = (z: number) => core.find((e) => e.z === z);
