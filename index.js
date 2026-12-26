const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const app = express()

const page = require('node:fs').readFileSync(require('node:path').join(__dirname, 'phonebook.html'), 'utf8')
app.get('/', (req, res) => res.type('html').send(page))

app.use(cors())
app.use(express.json())

morgan.token('body', (req) => {
  return req.method === 'POST' ? JSON.stringify(req.body) : ''
})

app.use(
  morgan(':method :url :status :res[content-length] - :response-time ms :body')
)

let persons = [
  {
    id: '1',
    name: 'Arto Hellas',
    number: '040-123456',
  },
  {
    id: '2',
    name: 'Ada Lovelace',
    number: '39-44-5323523',
  },
  {
    id: '3',
    name: 'Dan Abramov',
    number: '12-43-234345',
  },
  {
    id: '4',
    name: 'Mary Poppendieck',
    number: '39-23-6423122',
  },
]

app.get('/api/persons', (req, res) => {
  res.json(persons)
})

app.get('/info', (req, res) => {
  const now = new Date().toString()
  res.send(
    `<p>Phonebook has info for ${persons.length} people</p><p>${now}</p>`
  )
})

app.get('/api/persons/:id', (req, res) => {
  const id = req.params.id
  const person = persons.find((p) => p.id === id)

  if (!person) {
    return res.status(404).end()
  }

  res.json(person)
})

app.put('/api/persons/:id', (req, res) => {
  const person = persons.find(p => p.id === req.params.id)
  if (!person) return res.sendStatus(404)
  const number = req.body?.number
  if (typeof number !== 'string' || !number.trim()) {
    return res.status(400).json({ error: 'number missing' })
  }
  person.number = number.trim()
  res.json(person)
})

app.delete('/api/persons/:id', (req, res) => {
  const id = req.params.id
  persons = persons.filter((p) => p.id !== id)

  res.status(204).end()
})

const generateId = () => {
  return String(Math.floor(Math.random() * 1000000))
}

app.post('/api/persons', (req, res) => {
  const body = req.body

  if (!body || !body.name || !body.number) {
    return res.status(400).json({ error: 'name or number missing' })
  }

  const isDuplicate = persons.some(
    (person) => person.name.toLowerCase() === body.name.toLowerCase()
  )

  if (isDuplicate) {
    return res.status(400).json({ error: 'name must be unique' })
  }

  const person = {
    id: generateId(),
    name: body.name,
    number: body.number,
  }

  persons = persons.concat(person)
  res.status(201).json(person)
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
