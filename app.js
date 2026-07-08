require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const path = require('path');

const swaggerDocument = require('./swagger/swagger.json');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/static', express.static(path.join(__dirname, 'public')));

app.use(require('./routes/dev'));
app.use('/auth', require('./routes/auth'));
app.use('/tour', require('./routes/tour'));
app.use('/basket', require('./routes/basket'));
app.use('/user', require('./routes/user'));
app.use('/order', require('./routes/order'));

app.get('/', (req, res) => {
  res.send('Welcome to the Tour and Travel Agency API!');
});

const PORT = process.env.PORT || 6500;

const startServer = (port) => {
  swaggerDocument.servers = [
    {
      url: `http://localhost:${port}`,
      description: 'Local server',
    },
  ];

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

  const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`);
    console.log(`Swagger API docs are available at http://localhost:${port}/api-docs`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${port} is already in use. Stop the other process first, then run npm start again.`
      );
      process.exit(1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
};

startServer(PORT);
