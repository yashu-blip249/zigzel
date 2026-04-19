import bcryptjs from "bcryptjs";
// Just log the hash so we can use it
const hash = bcryptjs.hashSync("ZivowanAdmin2026!", 10);
console.log("Admin password hash:", hash);
