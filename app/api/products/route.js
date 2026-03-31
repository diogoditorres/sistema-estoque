import { NextResponse } from "next/server";
import pool from "../../../lib/db";

export async function GET() {
  const client = await pool.connect();
  try {
    const result = await client.query(
      "SELECT * FROM products ORDER BY id DESC",
    );
    return NextResponse.json(result.rows, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    client.release();
  }
}

export async function POST(request) {
  const client = await pool.connect();
  try {
    const body = await request.json();
    const { name, price, stock, min_stock, unit, category } = body;

    const query = `
      INSERT INTO products (name, price, stock, min_stock, unit, category)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
    `;
    const result = await client.query(query, [
      name,
      price,
      stock,
      min_stock,
      unit,
      category || "Geral",
    ]);

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    client.release();
  }
}
