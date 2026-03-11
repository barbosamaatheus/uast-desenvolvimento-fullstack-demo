const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

// Middleware para processar dados de formulários tradicionais (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));

let productStock = 50;

app.get('/', (req, res) => {
    // Lê o arquivo HTML isolado e injeta a variável (simulando um template engine simples)
    const indexPath = path.join(__dirname, 'public', 'index.html');
    let html = fs.readFileSync(indexPath, 'utf8');
    
    // Substitui a tag {{STOCK}} pelo valor real do estoque antes de enviar a página inteira pro cliente
    html = html.replace('{{STOCK}}', productStock);
    
    res.send(html);
});

app.post('/vender', (req, res) => {
    const quantity = Number(req.body.quantity);
    
    // Simula atraso do processamento e da rede
    setTimeout(() => {
        productStock -= quantity;
        if (productStock < 0) {
            console.log(`[ALERTA DE FURO DE ESTOQUE] Venda de ${quantity} processada. Novo estoque negativo: ${productStock}`);
        } else {
            console.log(`[Venda OK] Quantidade: ${quantity}. Novo estoque: ${productStock}`);
        }
        
        // No modelo tradicional, fazemos o redirect (HTTP 302) para forçar o browser a recarregar a visualização (GET /)
        res.redirect('/');
    }, 800);
});

app.post('/reset', (req, res) => {
    productStock = 50;
    res.redirect('/');
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor SSR Tradicional rodando em http://localhost:${PORT}`);
});
