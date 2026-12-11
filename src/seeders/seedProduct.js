require("dotenv").config();
const { ObjectId } = require("mongodb");
const db = require("../config/mongodb");

async function seedData() {
  try {
    const collection = db.collection("products");
    await collection.deleteMany({});

    const data = require("../data/products.json");

    const convertedData = data.map((item) => ({
      ...item,
      _id: new ObjectId(item._id),
      createdAt: new Date(item.createdAt),
      updatedAt: new Date(item.updatedAt),
    }));

    const result = await collection.insertMany(convertedData);
    console.log(`${result.insertedCount} documents inserted`);
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    process.exit(0)
  }
}

seedData();
