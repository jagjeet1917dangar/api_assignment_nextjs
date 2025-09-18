// src/app/api/companies/top-paid/route.js
import clientPromise from '../../../lib/mongodb';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    let limit = parseInt(url.searchParams.get('limit') || '5', 10);

    // Ensure limit is between 1 and 50
    limit = Math.max(1, Math.min(limit, 50));

    const client = await clientPromise;
    const db = client.db("workbook");
    const coll = db.collection("companies");

    // Fetch companies sorted by baseSalary descending
    const companies = await coll
      .find({})
      .sort({ baseSalary: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json({ items: companies }, { status: 200 });
  } catch (err) {
    console.error("GET /api/companies/top-paid error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
