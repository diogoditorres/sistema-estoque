import { NextResponse } from 'next/server';
import pool from '../../../lib/db';

export async function POST(request) {
  const client = await pool.connect();
  
  try {
    const body = await request.json();
    const { product_id, quantity, total_cost, supplier_name } = body;

    await client.query('BEGIN'); 

    await client.query(
      'INSERT INTO purchases (product_id, quantity, total_cost, supplier_name) VALUES ($1, $2, $3, $4)',
      [product_id, quantity, total_cost, supplier_name]
    );

    await client.query(
      'UPDATE products SET stock = stock + $1 WHERE id = $2',
      [quantity, product_id]
    );

    await client.query('COMMIT'); 
    return NextResponse.json({ message: 'Entrada registrada com sucesso!' }, { status: 201 });

  } catch (error) {
    await client.query('ROLLBACK'); 
    console.error('ERRO NA ENTRADA:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    client.release(); 
  }
}