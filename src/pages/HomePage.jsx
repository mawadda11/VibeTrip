/**
 * Home: hero, mood cards, featured destinations (live weather), how it works,
 * and an introduction to group outings. Follows designs/home.png.
 * No sample groups are shown here; real groups live on the Groups page.
 */
import { CloudSun, MapPin, ShieldCheck, SlidersHorizontal, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import PhotoCredit from '../components/common/PhotoCredit';
import ResponsivePhoto from '../components/common/ResponsivePhoto';
import DestinationCard from '../components/home/DestinationCard';
import MoodCards from '../components/home/MoodCards';
import { DESTINATIONS } from '../data/destinations';
import { PHOTOS } from '../data/photos';
import { MAX_GROUP_SIZE } from '../utils/constants';
import './HomePage.css';

const heroPhoto = PHOTOS['diriyah-at-turaif'];

const STEPS = [
  {
    icon: SlidersHorizontal,
    style: '',
    title: '1. Match your mood & budget',
    text: 'Filter by Relax, Adventure, Fun or Culture with your Saudi city, available time and SAR budget.',
  },
  {
    icon: CloudSun,
    style: 'step__icon--accent',
    title: '2. Check live weather fit',
    text: 'See live temperature, humidity and wind, with indoor or outdoor guidance before you head out.',
  },
  {
    icon: Users,
    style: 'step__icon--mint',
    title: '3. Save it or plan together',
    text: `Save outings to your private profile, or join a small group of up to ${MAX_GROUP_SIZE} people.`,
  },
];

function HomePage() {
  return (
    <>
      <div className="container">
        <section className="hero" aria-labelledby="hero-title">
          <ResponsivePhoto
            photo={heroPhoto}
            className="hero__image"
            sizes="(max-width: 1200px) 100vw, 1136px"
            priority
          />
          <div className="hero__overlay" aria-hidden="true" />
          <div className="hero__content">
            <span className="hero__eyebrow">
              <MapPin size={14} aria-hidden="true" />
              Your mood. Your city. Your next adventure.
            </span>
            <h1 id="hero-title" className="text-display">
              Where does your mood take you today?
            </h1>
            <p className="hero__text">
              Discover Saudi places matched to how you feel, your budget in SAR and live city
              weather — then save the ones you love.
            </p>
            <div className="hero__actions">
              <Button to="/explore" variant="accent">
                <MapPin size={16} aria-hidden="true" />
                Discover Places
              </Button>
              <Button to="/groups" variant="secondary">
                <Users size={16} aria-hidden="true" />
                Find Groups
              </Button>
            </div>
          </div>
          <PhotoCredit photo={heroPhoto} className="hero__credit" />
        </section>

        <section className="section" aria-labelledby="moods-title">
          <div className="section-header">
            <div>
              <h2 id="moods-title" className="text-headline-lg">
                Pick your mood
              </h2>
              <p>Four distinct ways to experience your city today.</p>
            </div>
            <Link to="/explore" className="link-arrow">
              View all filters <span aria-hidden="true">→</span>
            </Link>
          </div>
          <MoodCards />
        </section>

        <section className="section" aria-labelledby="destinations-title">
          <div className="section-header">
            <div>
              <h2 id="destinations-title" className="text-headline-lg">
                Popular Saudi destinations
              </h2>
              <p>Iconic neighbourhoods and natural escapes across the Kingdom.</p>
            </div>
          </div>
          <div className="destination-grid">
            {DESTINATIONS.map((destination) => (
              <DestinationCard key={destination.id} destination={destination} />
            ))}
          </div>
        </section>
      </div>

      <section className="how-it-works" aria-labelledby="how-title">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="how-title" className="text-headline-lg">
                How VibeTrip works
              </h2>
              <p>Plan a solo afternoon or a small get-together in three simple steps.</p>
            </div>
          </div>
          <ol className="steps">
            {STEPS.map((step) => (
              <li key={step.title} className="card step">
                <span className={`step__icon ${step.style}`}>
                  <step.icon size={20} aria-hidden="true" />
                </span>
                <h3 className="text-title-lg">{step.title}</h3>
                <p className="text-body-md text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="container">
        <section className="section groups-teaser" aria-labelledby="groups-title">
          <div className="groups-teaser__text">
            <span className="groups-teaser__eyebrow">
              <ShieldCheck size={14} aria-hidden="true" />
              Small-group outings · Public meeting spots
            </span>
            <h2 id="groups-title" className="text-headline-lg">
              Better outings when shared with the right crowd
            </h2>
            <p>
              Every group is capped at {MAX_GROUP_SIZE} people, meets in a public place, and the
              organizer reviews every join request.
            </p>
            <Button to="/groups" variant="accent" className="groups-teaser__cta">
              Browse groups
            </Button>
          </div>
          <ul className="groups-teaser__rules">
            <li>
              <Users size={16} aria-hidden="true" />
              Up to {MAX_GROUP_SIZE} participants per outing
            </li>
            <li>
              <MapPin size={16} aria-hidden="true" />
              Meeting suggestions are public places only — no live locations
            </li>
            <li>
              <ShieldCheck size={16} aria-hidden="true" />
              Profiles stay private unless you choose to share
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}

export default HomePage;
