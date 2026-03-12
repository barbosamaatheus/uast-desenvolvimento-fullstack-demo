const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Servir o arquivo estático diretamente do public para as requisições à raiz
app.use(express.static(path.join(__dirname, 'public')));

let productStock = 50;

io.on('connection', (socket) => {
    console.log(`[WebSocket] Novo representante conectado: ${socket.id}`);
});

// API Endpoints para a SPA
app.get('/api/stock', (req, res) => {
    res.json({ stock: productStock });
});

app.post('/api/sell', (req, res) => {
    const { quantity } = req.body;

    setTimeout(() => {
        productStock -= quantity;

        if (productStock < 0) {
            console.log(`[ALERTA] Venda de ${quantity} aprovada. Estoque NEGATIVO: ${productStock}`);
        } else {
            console.log(`[Venda OK] Quantidade: ${quantity}. Novo estoque: ${productStock}`);
        }

        // NOVIDADE: Assim que a venda é feita em uma aba, avisamos TODAS AS OUTRAS ABAS simultaneamente
        io.emit('stockUpdate', productStock);

        res.json({
            success: true,
            message: `Venda de ${quantity} concluída com sucesso!`,
            remainingStock: productStock
        });
    }, 500);
});

app.post('/api/reset', (req, res) => {
    productStock = 50;
    io.emit('stockUpdate', productStock); // Força todo mundo a voltar pra 50 ao mesmo tempo
    res.json({ success: true, stock: productStock });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Servidor API JSON + WebSockets rodando em http://localhost:${PORT}`);
    console.log(`Frontend SPA estático servido na raiz`);
});
