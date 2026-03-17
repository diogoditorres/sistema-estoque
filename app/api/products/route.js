import { NextResponse } from 'next/server';
import pool from '../../../lib/db';

export async function GET() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT * FROM products');
    client.release();
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('ERRO NO GET:', error); // <--- Vai mostrar o erro no terminal
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, price, stock, min_stock, unit } = body;

    const client = await pool.connect();
    
    const query = `
      INSERT INTO products (name, price, stock, min_stock, unit)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const values = [name, price, stock, min_stock, unit];
    
    const result = await client.query(query, values);
    client.release();

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('ERRO NO POST:', error); // <--- Vai mostrar o erro no terminal
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}