const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
app.use(express.json());

// Configuração do banco SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './revenda_carros.db',
  logging: false
});

// Model Carro
const Carro = sequelize.define('Carro', {
  marca: {
    type: DataTypes.STRING,
    allowNull: false
  },
  modelo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ano: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  cor: {
    type: DataTypes.STRING,
    allowNull: false
  },
  preco: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  quantidade: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'carros',
  timestamps: false
});

// Sincroniza o banco de dados
sequelize.sync();

// Rota inicial
app.get('/', (req, res) => {
  res.json({
    mensagem: 'API de estoque da revenda de carros funcionando!',
    rotas: {
      listar: 'GET /carros',
      buscarPorId: 'GET /carros/:id',
      cadastrar: 'POST /carros',
      atualizar: 'PUT /carros/:id',
      remover: 'DELETE /carros/:id'
    }
  });
});

// GET: Listar todos os carros
app.get('/carros', async (req, res) => {
  try {
    const carros = await Carro.findAll();
    res.json(carros);
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao listar carros' });
  }
});

// GET: Buscar carro por ID
app.get('/carros/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const carro = await Carro.findByPk(id);

    if (!carro) {
      return res.status(404).json({ erro: 'Carro não encontrado' });
    }

    res.json(carro);
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao buscar carro' });
  }
});

// POST: Cadastrar novo carro
app.post('/carros', async (req, res) => {
  try {
    const { marca, modelo, ano, cor, preco, quantidade } = req.body;

    const novoCarro = await Carro.create({
      marca,
      modelo,
      ano,
      cor,
      preco,
      quantidade
    });

    res.status(201).json({
      mensagem: 'Carro cadastrado com sucesso!',
      carro: novoCarro
    });
  } catch (error) {
    res.status(400).json({
      erro: 'Erro ao cadastrar carro',
      detalhes: 'Verifique se todos os campos obrigatórios foram enviados corretamente.'
    });
  }
});

// PUT: Atualizar carro
app.put('/carros/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const carro = await Carro.findByPk(id);

    if (!carro) {
      return res.status(404).json({ erro: 'Carro não encontrado' });
    }

    const { marca, modelo, ano, cor, preco, quantidade } = req.body;

    await carro.update({
      marca,
      modelo,
      ano,
      cor,
      preco,
      quantidade
    });

    res.json({
      mensagem: 'Carro atualizado com sucesso!',
      carro
    });
  } catch (error) {
    res.status(400).json({ erro: 'Erro ao atualizar carro' });
  }
});

// DELETE: Remover carro
app.delete('/carros/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const carro = await Carro.findByPk(id);

    if (!carro) {
      return res.status(404).json({ erro: 'Carro não encontrado' });
    }

    const modeloRemovido = carro.modelo;

    await carro.destroy();

    res.json({
      mensagem: `Carro '${modeloRemovido}' removido com sucesso!`
    });
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao remover carro' });
  }
});

// Inicialização do servidor
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});