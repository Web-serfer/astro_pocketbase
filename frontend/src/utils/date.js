export function formatDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
}

export function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}