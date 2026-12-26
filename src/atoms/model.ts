export const particles = ["protons", "neutrons", "electrons"] as const;
export type Particle = (typeof particles)[number];
export type Atom = Record<Particle, number>;

export const emptyAtom: Atom = { protons: 0, neutrons: 0, electrons: 0 };
export const particleLabels = {
  protons: "Proton (+)",
  neutrons: "Neutron (0)",
  electrons: "Electron (−)",
};

export const builds = [
  {
    name: "Hydrogen-1",
    target: { protons: 1, neutrons: 0, electrons: 1 },
    task: "Use one proton and one electron. Leave the neutron count at zero.",
    takeaway: "One proton makes it hydrogen. One electron balances its charge.",
  },
  {
    name: "Hydrogen-2",
    target: { protons: 1, neutrons: 1, electrons: 1 },
    task: "Keep the proton and electron. Add one neutron.",
    takeaway:
      "Both builds are hydrogen. Atoms of the same element with different numbers of neutrons are called isotopes.",
  },
  {
    name: "Helium-4",
    target: { protons: 2, neutrons: 2, electrons: 2 },
    task: "Use two protons, two neutrons and two electrons.",
    takeaway:
      "Two protons make it helium. Its two protons and two neutrons give it a mass number of four.",
  },
] as const;

export const maxParticles = 3;

export function describe(atom: Atom) {
  const { protons, neutrons, electrons } = atom;
  return {
    element: ["No atom yet", "Hydrogen", "Helium", "Lithium"][protons],
    mass: protons + neutrons,
    charge: protons - electrons,
  };
}

export function matches(atom: Atom, target: Atom) {
  return particles.every((particle) => atom[particle] === target[particle]);
}
