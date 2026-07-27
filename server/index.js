const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  let weather = {
    "city": "Kuala Lumpur",
    "weather": "Sunny",
    "temperature": "30",
  }

  res.json(weather);
})

app.listen(port, () => {
  console.log(`Server is listening on port ${port}`)
})
