import {MongoClient, type Db} from "mongodb"

const uri = process.env.MONGODB_URI;
if(!uri){
  throw new Error("Missing MONGODB_URI environment variable")
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

let clientPromise: Promise<MongoClient>

if(process.env.NODE_ENV === "development"){
  if(!global._mongoClientPromise){
    const client = new MongoClient(uri!)

    global._mongoClientPromise = client.connect().catch((err) => {
      global._mongoClientPromise = undefined
      throw err
    })
  }
  clientPromise = global._mongoClientPromise
}else {
  const client = new MongoClient(uri)
  clientPromise = client.connect()
}

export async function getMongoDB(): Promise<{client: MongoClient, db: Db}>{
  const client = await clientPromise

  return {client, db: client.db("kirana-kext")}
}