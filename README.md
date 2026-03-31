# 📦 Sistema de Estoque e Gestão de Vendas

Um sistema web completo e responsivo para gestão de materiais, controle de entradas/saídas, auditoria de movimentações e análise financeira. Construído com foco em performance e usabilidade (UX).

## ✨ Funcionalidades

* **🔐 Controle de Acesso (Login por PIN):**
  * **Gerente (PIN: 1234):** Acesso total a painéis financeiros, edições, histórico e exclusões.
  * **Vendedor (PIN: 0000):** Acesso restrito apenas à área de vendas de produtos.
* **📦 Gestão de Produtos (CRUD):** Cadastro com controle de estoque mínimo, preços, categorias e unidades de medida.
* **🛒 Fluxo de Caixa (Entradas e Saídas):** Registro de vendas para clientes e compras de fornecedores.
* **🛡️ Histórico Imutável (Auditoria):** Trilha completa de tudo que acontece no sistema. Bloqueio contra exclusão de produtos que já possuem histórico.
* **📊 Dashboard Financeiro:** Painel gerencial com cálculo de lucro bruto, total faturado, alertas de estoque baixo e gráfico dinâmico dos últimos 7 dias.
* **🔍 Busca e Filtros:** Pesquisa em tempo real por nome do produto e filtro inteligente por categorias.

## 🛠️ Tecnologias Utilizadas

* **Frontend:** React, Next.js 15, Tailwind CSS
* **Backend:** Next.js API Routes (Serverless)
* **Banco de Dados:** PostgreSQL (Hospedado na Neon Tech)
* **Gráficos:** Recharts

## 🚀 Como rodar o projeto na sua máquina

1. Clone este repositório:
   ```bash
   git clone [https://github.com/SEU_USUARIO/sistema-estoque.git](https://github.com/diogoditorres/sistema-estoque.git)
   ```

2. Entre na pasta do projeto:
   ```bash
   cd sistema-estoque
   ```

3. Instale as dependências:
   ```bash
   npm install
   ```

4. Crie um arquivo `.env` na raiz do projeto e adicione a URL do seu banco de dados PostgreSQL:
   ```text
   DATABASE_URL="postgresql://usuario:senha@host/banco?sslmode=require"
   ```

5. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

6. Acesse `http://localhost:3000` no seu navegador.
