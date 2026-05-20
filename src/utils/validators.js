export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function validateUsername(username) {
  return username && username.trim().length >= 2
}

// NUEVA: validación de contraseña (mínimo 8 caracteres)
export function validatePassword(password) {
  return password && password.length >= 8
}

export function validateProjectName(name) {
  return name && name.trim().length >= 1
}

export function validateTaskTitle(title) {
  return title && title.trim().length >= 1
}