import clientPromise from '../../../../lib//mongodb';
import { NextResponse } from 'next/server';

export async function GET(_request, { params }) {
  try {
    const { id } = params; // this is your skill from the URL

    const client = await clientPromise;
    const db = client.db("workbook");
    const coll = db.collection("companies");

    // Case-insensitive match for skill inside hiringCriteria.skills array
    const companies = await coll
      .find({ "hiringCriteria.skills": { $regex: new RegExp(`^${id}$`, "i") } })
      .toArray();

    return NextResponse.json({ items: companies }, { status: 200 });
  } catch (err) {
    console.error("GET /api/companies/by-skill/[id] error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
