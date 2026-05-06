export class User {
  constructor({ uid, username, email, createdAt }) {
    this.uid = uid;
    this.username = username;
    this.email = email;
    this.createdAt = createdAt || Date.now();
  }
}
