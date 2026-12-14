/**
 * Create Group (designs/create-group.png). The signed-in user becomes the
 * organizer and first participant; after saving we open the new group.
 */
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/common/Alert';
import GroupForm from '../components/groups/GroupForm';
import { useAuth } from '../hooks/useAuth';
import { createGroup } from '../services/groupService';
import { getErrorMessage } from '../utils/firebaseErrors';
import './GroupDetailsPage.css';

function CreateGroupPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(values) {
    setSubmitting(true);
    setError('');
    try {
      const groupId = await createGroup(user, values);
      navigate(`/groups/${groupId}`, {
        state: { message: 'Your group is published. It now appears on the Groups page.' },
      });
    } catch (saveError) {
      setError(getErrorMessage(saveError));
      setSubmitting(false);
    }
  }

  return (
    <div className="container create-group">
      <Link to="/groups" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Groups
      </Link>
      <header className="create-group__header">
        <h1 className="text-headline-lg">Create a social outing group</h1>
        <p className="page-header__subtitle">
          Set the mood, city and a public meeting spot. You review every join request before anyone joins.
        </p>
      </header>

      <section className="card create-group__card" aria-label="Group details form">
        <Alert type="error">{error}</Alert>
        <GroupForm
          submitting={submitting}
          submitLabel="Publish Outing Group"
          onSubmit={handleSubmit}
          onCancel={() => navigate('/groups')}
        />
      </section>
    </div>
  );
}

export default CreateGroupPage;
