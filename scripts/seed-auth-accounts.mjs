import fs from "node:fs"
import { MongoClient } from "mongodb"
import { hashPassword } from "better-auth/crypto"

const env = Object.fromEntries(
  fs
    .readFileSync(".env", "utf8")
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith("#") && line.includes("="))
    .map((line) => {
      const idx = line.indexOf("=")
      const key = line.slice(0, idx).trim()
      const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "")
      return [key, val]
    }),
)

const uri = env.MONGODB_URI
const dbName = env.MONGODB_DB_NAME || "ferok_prod"

if (!uri) {
  console.error("Missing MONGODB_URI in .env")
  process.exit(1)
}

const DEMO_ACCOUNTS = [
  ["admin@ferok.com", "FerokAdmin#2026"],
  ["tanvir.tech@ferok.com", "FerokSeller#2026"],
  ["mehedi.pending@ferok.com", "FerokPending#2026"],
  ["sadia.buyer@ferok.com", "FerokBuyer#2026"],
]

const client = new MongoClient(uri)
try {
  await client.connect()
  const db = client.db(dbName)

  for (const [email, password] of DEMO_ACCOUNTS) {
    const user = await db.collection("users").findOne({ email })
    if (!user) {
      console.log(`Missing seeded user: ${email}`)
      continue
    }
    const hashed = await hashPassword(password)
    const now = new Date()

    await db.collection("users").updateOne(
      { _id: user._id },
      {
        $set: {
          emailVerified: true,
          image: user.profileImage || "",
          updatedAt: now,
        },
      },
    )

    await db.collection("account").updateOne(
      { userId: user._id, providerId: "credential" },
      {
        $set: { password: hashed, updatedAt: now },
        $setOnInsert: {
          accountId: String(user._id),
          providerId: "credential",
          userId: user._id,
          createdAt: now,
        },
      },
      { upsert: true },
    )

    console.log(`Provisioned credential account: ${email} (${user.role})`)
  }
} finally {
  await client.close()
}
