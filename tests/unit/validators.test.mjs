// Unit tests for form validation and formatting helpers. Run: npm run test:unit
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatPlanDate, getInitials } from '../../src/utils/format.js';
import {
  hasNoErrors,
  validateEmail,
  validateMaxLength,
  validatePassword,
  validateRequired,
} from '../../src/utils/validators.js';

test('email validation', () => {
  assert.equal(validateEmail(''), 'Email is required.');
  assert.ok(validateEmail('not-an-email'));
  assert.equal(validateEmail('a@b.co'), '');
});

test('password needs 8+ characters with letters and numbers', () => {
  assert.ok(validatePassword('Ab1'));
  assert.ok(validatePassword('abcdefgh'));
  assert.ok(validatePassword('12345678'));
  assert.equal(validatePassword('abcd1234'), '');
});

test('required and max length', () => {
  assert.ok(validateRequired('  ', 'Name'));
  assert.equal(validateMaxLength('abc', 3, 'Bio'), '');
  assert.ok(validateMaxLength('abcd', 3, 'Bio'));
  assert.equal(hasNoErrors({ a: '', b: '' }), true);
  assert.equal(hasNoErrors({ a: 'x' }), false);
});

test('formatting helpers', () => {
  assert.equal(getInitials('Noura Al Qahtani'), 'NA');
  assert.equal(getInitials(''), '?');
  assert.equal(formatPlanDate('2026-12-18'), 'Fri, 18 Dec 2026');
  assert.equal(formatPlanDate(''), '');
});
