db = db.getSiblingDB("admin");
db.createUser({
  user: "root",
  pwd: "ToorOdinSon",
  roles: [{ role: "root", db: "admin" }]
});