import clientPromise from '../../../../lib/mongodb';
import { NextResponse } from 'next/server';

export async function GET(_request, { params }) {
  try {
    const { id } = params; // location comes as "id" from URL

    const client = await clientPromise;
    const db = client.db("workbook");
    const coll = db.collection("companies");

    // Case-insensitive match for location
    const companies = await coll
      .find({ location: { $regex: new RegExp(`^${id}$`, "i") } })
      .toArray();

    return NextResponse.json({ items: companies }, { status: 200 });
  } catch (err) {
    console.error("GET /api/companies/by-location/[id] error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
