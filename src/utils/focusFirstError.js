/**
 * Moves keyboard focus to the first field with an error, so keyboard and screen-reader
 * users land on the problem right away.
 * @param {Record<string,string>} errors field name -> error message ('' = no error)
 * @param {Record<string,string>} fieldIds field name -> id of its input, in screen order
 */
export function focusFirstError(errors, fieldIds) {
  const firstInvalid = Object.keys(fieldIds).find((name) => errors[name]);
  if (firstInvalid) document.getElementById(fieldIds[firstInvalid])?.focus();
}
