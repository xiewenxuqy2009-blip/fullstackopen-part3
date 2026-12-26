require('dotenv').config()
const mongoose = require('mongoose')

if (process.argv.length < 3) {
  console.log('give password as argument')
  process.exit(1)
}

const password = encodeURIComponent(process.argv[2])

const template = process.env.MONGODB_URI
if (!template) throw new Error('MONGODB_URI is required')
const url = template.replace(/^(mongodb(?:\+srv)?:\/\/[^:@]+)(?::[^@]*)?@/, (_, user) => user + ':' + password + '@')

mongoose.set('strictQuery', false)
mongoose.connect(url).catch(() => { console.error('Database connection failed'); process.exit(1) })

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
})

const Person = mongoose.model('Person', personSchema)

if (process.argv.length === 3) {
  Person.find({}).then((result) => {
    console.log('phonebook:')
    result.forEach((person) => {
      console.log(`${person.name} ${person.number}`)
    })
    mongoose.connection.close()
  })
} else if (process.argv.length >= 5) {
  const name = process.argv[3]
  const number = process.argv[4]

  const person = new Person({
    name,
    number,
  })

  person.save().then(() => {
    console.log(`added ${name} number ${number} to phonebook`)
    mongoose.connection.close()
  })
} else {
  console.log('usage: node mongo.js <password> [name number]')
  mongoose.connection.close()
}
