import { Landmark, Leaf, Mountain, PartyPopper, Sparkles } from 'lucide-react';

// One Lucide icon per mood (used instead of emojis).
const MOOD_ICONS = {
  relax: Leaf,
  adventure: Mountain,
  fun: PartyPopper,
  culture: Landmark,
};

/** Icon for a mood id. Decorative by default (hidden from screen readers). */
function MoodIcon({ mood, size = 18 }) {
  const Icon = MOOD_ICONS[mood] || Sparkles;
  return <Icon size={size} aria-hidden="true" />;
}

export default MoodIcon;
