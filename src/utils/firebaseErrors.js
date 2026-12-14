/**
 * Converts Firebase error codes into friendly messages for the user.
 */
const MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'The email address is not valid.',
  'auth/weak-password': 'Password must be at least 8 characters, with letters and numbers.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Check your internet connection.',
  'permission-denied': 'You do not have permission to do this.',
  unavailable: 'Network error. Check your internet connection.',
  'not-found': 'This item no longer exists.',
};

export function getFirebaseErrorMessage(error) {
  return MESSAGES[error?.code] || 'Something went wrong. Please try again.';
}

/**
 * Like getFirebaseErrorMessage, but keeps our own friendly messages
 * (errors created with createFriendlyError, e.g. "This group is full.").
 */
export function getErrorMessage(error) {
  return error?.friendly ? error.message : getFirebaseErrorMessage(error);
}

/** Creates an Error whose message is safe to show to the user. */
export function createFriendlyError(message) {
  const error = new Error(message);
  error.friendly = true;
  return error;
}
