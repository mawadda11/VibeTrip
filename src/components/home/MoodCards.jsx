/**
 * The four mood cards on the Home page. Each links to Explore with that mood.
 */
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MOODS } from '../../utils/constants';
import MoodIcon from '../common/MoodIcon';
import './MoodCards.css';

function MoodCards() {
  return (
    <ul className="mood-cards">
      {MOODS.map((mood) => (
        <li key={mood.id}>
          <Link to={`/explore?mood=${mood.id}`} className={`mood-card mood-card--${mood.id}`}>
            <span className="mood-card__top">
              <span className="mood-card__icon">
                <MoodIcon mood={mood.id} size={20} />
              </span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </span>
            <span className="mood-card__label">{mood.label}</span>
            <span className="mood-card__description">{mood.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default MoodCards;
