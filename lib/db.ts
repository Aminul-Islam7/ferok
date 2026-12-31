import { MongoClient, type Db } from "mongodb"

const globalForMongo = globalThis as unknown as {
  _ferokMongoClient?: MongoClient
  _ferokMongoDb?: Db
  _ferokMongoConnectPromise?: Promise<void>
}

export function getMongoClient(): MongoClient {
  if (!globalForMongo._ferokMongoClient) {
    const uri = process.env.MONGODB_URI
    if (!uri) {
      throw new Error("Missing MONGODB_URI environment variable")
    }
    globalForMongo._ferokMongoClient = new MongoClient(uri, {
      maxIdleTimeMS: 10000,
      serverSelectionTimeoutMS: 5000,
    })
  }
  return globalForMongo._ferokMongoClient
}

export function getMongoDb(): Db {
  if (!globalForMongo._ferokMongoDb) {
    const dbName = process.env.MONGODB_DB_NAME || "ferok_prod"
    globalForMongo._ferokMongoDb = getMongoClient().db(dbName)
  }
  return globalForMongo._ferokMongoDb
}

export async function ensureMongoConnected(): Promise<void> {
  if (!globalForMongo._ferokMongoConnectPromise) {
    globalForMongo._ferokMongoConnectPromise = getMongoClient()
      .connect()
      .then(() => undefined)
      .catch((err) => {
        globalForMongo._ferokMongoConnectPromise = undefined
        throw err
      })
  }
  return globalForMongo._ferokMongoConnectPromise
}
