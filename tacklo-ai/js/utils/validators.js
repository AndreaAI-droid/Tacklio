export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateUsername(username) {
  return username && username.trim().length >= 2;
}

export function validateProjectName(name) {
  return name && name.trim().length >= 1;
}

export function validateTaskTitle(title) {
  return title && title.trim().length >= 1;
}
