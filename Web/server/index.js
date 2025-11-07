import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

let responses = [
  { id: 1, name: 'Иван', message: 'Привет, интересует вакансия!' },
  { id: 2, name: 'Мария', message: 'Готова пройти собеседование.' }
];

app.get('/api/responses', (req, res) => {
  res.json(responses);
});

app.post('/api/responses', (req, res) => {
  const { name, message } = req.body;
  const newResponse = {
    id: responses.length + 1,
    name,
    message
  };
  responses.push(newResponse);
  res.status(201).json(newResponse);
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});