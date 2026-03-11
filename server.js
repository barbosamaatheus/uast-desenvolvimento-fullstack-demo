const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Servir o arquivo estático diretamente do public para as requisições à raiz
app.use(express.static(path.join(__dirname, 'public')));

let productStock = 50;

// API Endpoints para a SPA

app.get('/api/stock', (req, res) => {
    res.json({ stock: productStock });
});

app.post('/api/sell', (req, res) => {
    const { quantity } = req.body;
    
    // O problema de concorrência continua aqui: não há validação rigorosa ou locks!
    // Apenas subtrai do estoque que existe na memória.
    setTimeout(() => {
        productStock -= quantity;
        
        if (productStock < 0) {
            console.log(`[ALERTA DE FURO DE ESTOQUE] Venda de ${quantity} aprovada na SPA. Estoque NEGATIVO: ${productStock}`);
        } else {
            console.log(`[Venda OK via API] Quantidade: ${quantity}. Novo estoque: ${productStock}`);
        }
        
        // Em vez de redirect HTTP 302, a SPA recebe apenas o dado (JSON)
        res.json({ 
            success: true, 
            message: `Venda de ${quantity} concluída com sucesso!`, 
            remainingStock: productStock 
        });
    }, 500);
});

app.post('/api/reset', (req, res) => {
    productStock = 50;
    res.json({ success: true, stock: productStock });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor API JSON rodando em http://localhost:${PORT}`);
    console.log(`Frontend SPA estático servido na raiz /`);
});
