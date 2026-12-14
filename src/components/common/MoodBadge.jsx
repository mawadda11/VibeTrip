import { getMoodById } from '../../utils/constants';

/** Small colored pill showing a mood, optionally with extra text ("Relax · Park"). */
function MoodBadge({ mood, extra }) {
  const label = getMoodById(mood)?.label || mood;
  return (
    <span className={`badge badge--${mood}`}>
      {label}
      {extra && <> · {extra}</>}
    </span>
  );
}

export default MoodBadge;
