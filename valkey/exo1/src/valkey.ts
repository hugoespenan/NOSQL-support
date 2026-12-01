import { GlideClient, TimeUnit } from "@valkey/valkey-glide";

const valkey = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
});

console.log("1. vues d'un produit : String");
await valkey.set("counter:product:1:views", "0");
await valkey.incr("counter:product:1:views");
await valkey.incrBy("counter:product:1:views", 10);
console.log(await valkey.get("counter:product:1:views"));

console.log("2. session utilisateur : Hash");
await valkey.hset("session:abc", {
  userId: "user:1",
  name: "Alice",
  country: "FR",
});
await valkey.expire("session:abc", 1800);
console.log(await valkey.hgetall("session:abc"));

console.log("3. 20 derniers produits consultés : List");
await valkey.del(["recent:products"]);
for (let i = 1; i <= 25; i++) {
  await valkey.lpush("recent:products", [`product:${i}`]);
  await valkey.ltrim("recent:products", 0, 19);
}
console.log(await valkey.lrange("recent:products", 0, -1));

console.log("4. utilisateur connecté : Set");
await valkey.sadd("online:users", ["user:1", "user:2"]);
console.log(await valkey.sismember("online:users", "user:1"));
console.log(await valkey.sismember("online:users", "user:3"));

console.log("5. produits les plus consultés : Sorted Set");
await valkey.zadd("leaderboard:products", [
  { element: "product:1", score: 120 },
  { element: "product:2", score: 42 },
  { element: "product:3", score: 980 },
]);
await valkey.zincrby("leaderboard:products", 1, "product:2");
console.log(await valkey.zrange("leaderboard:products", { start: 0, end: 9 }, { reverse: true }));

console.log("6. cache fiche produit : String JSON");
await valkey.set(
  "cache:product:1",
  JSON.stringify({ id: "product-1", name: "Laptop Pro 14", price: 1499 }),
  {
    expiry: {
      type: TimeUnit.Seconds,
      count: 60,
    },
  },
);
console.log(await valkey.get("cache:product:1"));
console.log(await valkey.ttl("cache:product:1"));

valkey.close();