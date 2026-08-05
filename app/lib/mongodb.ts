import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://subhoxsaha:subhoxsaha@testing.d9xbr.mongodb.net/mapkart?retryWrites=true&w=majority&appName=testing';

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;

export async function getMongoClient(): Promise<MongoClient | null> {
  if (process.env.NODE_ENV === 'development') {
    let globalWithMongo = global as typeof globalThis & {
      _mongoClientPromise?: Promise<MongoClient>;
    };
    if (!globalWithMongo._mongoClientPromise) {
      client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
      globalWithMongo._mongoClientPromise = client.connect();
    }
    return globalWithMongo._mongoClientPromise;
  } else {
    client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    return client.connect();
  }
}

export async function getDb() {
  try {
    const client = await getMongoClient();
    if (!client) return null;
    return client.db('mapkart');
  } catch (err) {
    console.warn('MongoDB Atlas connection notice:', err);
    return null;
  }
}
