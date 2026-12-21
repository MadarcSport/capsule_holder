// Cart lines persist the array index, so append new finishes without reordering.
export const finishes = [
  { name: "Metallic gold", color: "#cfaa57" },
  { name: "Midnight Blue", color: "#1b5894", metalness: 0.98, roughness: 0.12 },
  // { name: 'Midnight Blue', color: '#1b5894', metalness: 0.9, roughness: 0.25 },
  {
    name: "Creamy White",
    color: "#e9e9e9",
    // color: "#f5edda",
    metalness: 0.75,
    // metalness: 0.25,
    roughness: 0.27,
    // roughness: 0.24,
    ambientIntensity: 0.5,
    // ambientIntensity: 0.25,
    albedoScale: 0.97,
    // albedoScale: 0.5,
  },
  { name: "Ruby Red", color: "#620e18", metalness: 0.98, roughness: 0.15 },
  // { name: "Ruby Red", color: "#80121f", metalness: 0.8, roughness: 0.25 },
] as const;

export type Finish = (typeof finishes)[number];

export const cupFinish = finishes[2];

export const greyMetallic = {
  name: "grey_metallic",
  color: "#b6b6b6",
  metalness: 0.98,
  roughness: 0.19,
} as const;
