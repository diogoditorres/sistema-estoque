import { NextResponse } from 'next/server';
import pool from '../../../../lib/db'; 

// PUT: Atualizar produto e registrar justificativa
export async function PUT(request, { params }) {
  const client = await pool.connect();
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, price, stock, min_stock, unit, justification } = body;

    await client.query('BEGIN'); // Inicia a transação de segurança

    // Pega o estoque antigo para comparar
    const prodRes = await client.query('SELECT stock FROM products WHERE id = $1', [id]);
    if (prodRes.rowCount === 0) throw new Error('Produto não encontrado');
    const oldStock = prodRes.rows[0].stock;

    // Atualiza o produto
    const query = `
      UPDATE products 
      SET name = $1, price = $2, stock = $3, min_stock = $4, unit = $5 
      WHERE id = $6
    `;
    await client.query(query, [name, price, stock, min_stock, unit, id]);

    // Se o estoque mudou E tem justificativa, salva no histórico de ajustes
    if (justification && justification.trim() !== '' && oldStock !== parseInt(stock)) {
      await client.query(
        'INSERT INTO stock_adjustments (product_id, old_stock, new_stock, justification) VALUES ($1, $2, $3, $4)',
        [id, oldStock, stock, justification]
      );
    }

    await client.query('COMMIT');
    return NextResponse.json({ message: 'Produto atualizado' }, { status: 200 });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Erro no PUT:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    client.release();
  }
}

// DELETE: Excluir produto
export async function DELETE(request, { params }) {
  try {
    const { id } = await params; 
    
    const client = await pool.connect();
    const result = await client.query('DELETE FROM products WHERE id = $1', [id]);
    client.release();

    if (result.rowCount === 0) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Produto excluído' }, { status: 200 });
  } catch (error) {
    if (error.code === '23503') {
      return NextResponse.json(
        { error: 'Bloqueado: Este produto possui histórico imutável (vendas, entradas ou ajustes).' }, 
        { status: 400 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}