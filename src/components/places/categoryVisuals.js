/**
 * Icon and background scene for each kind of place (the labels come from utils/placeInfo.js).
 * Used by PlaceIllustration when a place has no verified photo.
 * `scene` is one of the drawings in illustrationScenes.jsx.
 */
import {
  Amphora,
  Bike,
  Binoculars,
  Bird,
  Brush,
  Building2,
  Castle,
  Clapperboard,
  Coffee,
  DoorOpen,
  Drama,
  Dumbbell,
  FerrisWheel,
  Fish,
  Gamepad2,
  Goal,
  KeyRound,
  Landmark,
  LandPlot,
  LifeBuoy,
  MapPin,
  Medal,
  Mountain,
  MountainSnow,
  Palette,
  PawPrint,
  Plane,
  Scroll,
  Shield,
  ShoppingBag,
  Shovel,
  Sprout,
  Telescope,
  Tent,
  Timer,
  TreePalm,
  Trees,
  Trophy,
  Utensils,
  Volleyball,
  Waves,
  WavesLadder,
} from 'lucide-react';
import BowlingIcon from './BowlingIcon';
import ObeliskIcon from './ObeliskIcon';

const VISUALS = {
  // Entertainment
  'Theme park': { icon: FerrisWheel, scene: 'rides' },
  'Water park': { icon: WavesLadder, scene: 'water' },
  'Activity park': { icon: Bike, scene: 'hills' },
  Aquarium: { icon: Fish, scene: 'water' },
  Zoo: { icon: PawPrint, scene: 'park' },
  Cinema: { icon: Clapperboard, scene: 'cinema' },
  Bowling: { icon: BowlingIcon, scene: 'bowling' },
  'Escape room': { icon: KeyRound, scene: 'arches' },
  Arcade: { icon: Gamepad2, scene: 'arcade' },
  'Mini golf': { icon: LandPlot, scene: 'hills' },
  // Museums & arts
  Museum: { icon: Landmark, scene: 'museum' },
  Theatre: { icon: Drama, scene: 'stage' },
  'Arts & culture': { icon: Palette, scene: 'gallery' },
  'Public art': { icon: Brush, scene: 'gallery' },
  // Heritage
  'Archaeological site': { icon: Amphora, scene: 'ruins' },
  Castle: { icon: Castle, scene: 'fort' },
  Fort: { icon: Shield, scene: 'fort' },
  Ruins: { icon: Shovel, scene: 'ruins' },
  'Historic gate': { icon: DoorOpen, scene: 'arches' },
  Monument: { icon: ObeliskIcon, scene: 'monument' },
  'Aircraft exhibit': { icon: Plane, scene: 'sky' },
  Viewpoint: { icon: Telescope, scene: 'mountains' },
  Sight: { icon: Binoculars, scene: 'skyline' },
  'Heritage site': { icon: Scroll, scene: 'fort' },
  'Historic building': { icon: Building2, scene: 'skyline' },
  // Parks & nature
  Park: { icon: Trees, scene: 'park' },
  Beach: { icon: TreePalm, scene: 'water' },
  Waterfront: { icon: Waves, scene: 'water' },
  Mountain: { icon: Mountain, scene: 'mountains' },
  'Nature reserve': { icon: Bird, scene: 'hills' },
  'National park': { icon: MountainSnow, scene: 'mountains' },
  Nature: { icon: Sprout, scene: 'hills' },
  'Camp site': { icon: Tent, scene: 'camp' },
  // Sports & active
  Stadium: { icon: Trophy, scene: 'stadium' },
  'Sports pitch': { icon: Goal, scene: 'pitch' },
  Gym: { icon: Dumbbell, scene: 'gym' },
  'Swimming pool': { icon: LifeBuoy, scene: 'water' },
  'Sports centre': { icon: Volleyball, scene: 'pitch' },
  'Sports club': { icon: Medal, scene: 'stadium' },
  Sports: { icon: Timer, scene: 'pitch' },
  // Food & shopping
  Café: { icon: Coffee, scene: 'cafe' },
  Restaurant: { icon: Utensils, scene: 'restaurant' },
  'Shopping mall': { icon: ShoppingBag, scene: 'mall' },
};

const DEFAULT_VISUAL = { icon: MapPin, scene: 'skyline' };

/** @param {string} label e.g. "Cinema" @returns {{icon: Function, scene: string}} */
export function getCategoryVisual(label) {
  return VISUALS[label] || DEFAULT_VISUAL;
}
