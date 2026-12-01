import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const products = client.db("marketplace").collection("products")

await products.createIndex({
  "categories.id": 1,
});

const result = await products.find({
  "categories.id": "accessories",
}).toArray();

console.log(result);

const plan = await products.find({
  "categories.id": "accessories",
}).explain("executionStats");

console.dir(plan.queryPlanner.winningPlan, { depth: null });
console.log("totalDocsExamined :", plan.executionStats.totalDocsExamined);
console.log("totalKeysExamined :", plan.executionStats.totalKeysExamined);
console.log("nReturned :", plan.executionStats.nReturned);

await client.close()