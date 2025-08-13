const express = require('express')
const app = express()
const http = require('http');
const port = 3000
const bodyParser = require("body-parser")
const cors = require("cors")


app.use(cors({
  origin: 'http://localhost:5173'
}))
app.use(express.json()); 

app.use('/api',require("./Routes/userRoutes.js"))

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`GeoGuard App listening on port ${port}`)
})


