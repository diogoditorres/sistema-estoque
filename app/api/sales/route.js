import { NextResponse } from 'next/server';
import pool from '../../../lib/db';

export async function POST(request) {
  const client = await pool.connect();
  
  try {
    const body = await request.json();
    const { product_id, quantity, seller_name, customer_name, customer_phone, customer_email } = body;

    // Trava de segurança no backend: O nome do cliente agora é obrigatório
    if (!customer_name || customer_name.trim() === '') {
      return NextResponse.json({ error: 'O nome do cliente é obrigatório.' }, { status: 400 });
    }

    await client.query('BEGIN'); 

    const prodRes = await client.query('SELECT price, stock FROM products WHERE id = $1', [product_id]);
    if (prodRes.rows.length === 0) throw new Error('Produto não encontrado');
    
    const product = prodRes.rows[0];
    if (product.stock < quantity) throw new Error('Estoque insuficiente!');

    const total_price = product.price * quantity;

    // Agora salvamos também o e-mail
    await client.query(
      `INSERT INTO sales (product_id, quantity, total_price, seller_name, customer_name, customer_phone, customer_email) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [product_id, quantity, total_price, seller_name, customer_name, customer_phone, customer_email]
    );

    await client.query(
      'UPDATE products SET stock = stock - $1 WHERE id = $2',
      [quantity, product_id]
    );

    await client.query('COMMIT'); 
    return NextResponse.json({ message: 'Venda realizada!' }, { status: 201 });

  } catch (error) {
    await client.query('ROLLBACK'); 
    console.error('ERRO NA VENDA:', error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  } finally {
    client.release(); 
  }
}