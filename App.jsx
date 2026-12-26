import { useState, useEffect } from 'react'
import personService from './persons'
import Notification from './Notification'
import './index.css'

const Filter = ({ filter, handleFilterChange }) => {
  return (
    <div>
      filter shown with <input value={filter} onChange={handleFilterChange} />
    </div>
  )
}

const PersonForm = ({
  addPerson,
  newName,
  handleNameChange,
  newNumber,
  handleNumberChange,
}) => {
  return (
    <form onSubmit={addPerson}>
      <div>
        name: <input value={newName} onChange={handleNameChange} />
      </div>
      <div>
        number: <input value={newNumber} onChange={handleNumberChange} />
      </div>
      <div>
        <button type="submit">add</button>
      </div>
    </form>
  )
}

const Person = ({ person, onDelete }) => {
  return (
    <p>
      {person.name} {person.number}{' '}
      <button onClick={() => onDelete(person)}>delete</button>
    </p>
  )
}

const Persons = ({ persons, onDelete }) => {
  return (
    <div>
      {persons.map((person) => (
        <Person key={person.id} person={person} onDelete={onDelete} />
      ))}
    </div>
  )
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    personService.getAll()
      .then(setPersons)
      .catch(() => showNotification('Could not load contacts. Check your connection and reload.', 'error'))
  }, [])

  useEffect(() => {
    if (!notification) return
    const timer = setTimeout(() => setNotification(null), 5000)
    return () => clearTimeout(timer)
  }, [notification])

  function showNotification(message, type = 'success') {
    setNotification({ message, type })
  }

  const removeFromList = (id) => {
    setPersons(current => current.filter(person => person.id !== id))
  }

  const handleFailure = (error, action, person) => {
    if (error.response?.status === 404 && person) {
      removeFromList(person.id)
      showNotification(person.name + ' has already been removed from the server', 'error')
      return
    }
    const reason = error.response ? 'HTTP ' + error.response.status : 'Network unavailable'
    showNotification('Could not ' + action + '. ' + reason + '. Please try again.', 'error')
  }

  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
  }

  const handleDelete = (person) => {
    if (!window.confirm(`Delete ${person.name} ?`)) {
      return
    }

    personService.remove(person.id)
      .then(() => removeFromList(person.id))
      .catch(error => handleFailure(error, 'delete contact', person))
  }

  const addPerson = (event) => {
    event.preventDefault()

    const trimmedName = newName.trim()
    const trimmedNumber = newNumber.trim()

    if (trimmedName === '') {
      return
    }

    const existingPerson = persons.find(
      (person) => person.name.toLowerCase() === trimmedName.toLowerCase()
    )

    if (existingPerson) {
      const ok = window.confirm(
        `${existingPerson.name} is already added to phonebook, replace the old number with a new one?`
      )
      if (!ok) {
        return
      }

      const updatedPerson = { ...existingPerson, number: trimmedNumber }
      personService.update(existingPerson.id, updatedPerson)
        .then((response) => {
          setPersons(current =>
            current.map((person) =>
              person.id !== existingPerson.id ? person : response
            )
          )
          setNewName('')
          setNewNumber('')
          showNotification(`Updated ${response.name}'s number`, 'success')
        })
        .catch(error => handleFailure(error, 'update contact', existingPerson))
      return
    }

    const personObject = {
      name: trimmedName,
      number: trimmedNumber,
    }

    personService.create(personObject)
      .then((response) => {
        setPersons(current => current.concat(response))
        setNewName('')
        setNewNumber('')
        showNotification(`Added ${response.name}`, 'success')
      })
      .catch(error => handleFailure(error, 'add contact'))
  }

  const personsToShow =
    filter.trim() === ''
      ? persons
      : persons.filter((person) =>
          person.name.toLowerCase().includes(filter.trim().toLowerCase())
        )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification
        message={notification ? notification.message : null}
        type={notification ? notification.type : 'success'}
      />
      <Filter filter={filter} handleFilterChange={handleFilterChange} />

      <h3>Add a new</h3>
      <PersonForm
        addPerson={addPerson}
        newName={newName}
        handleNameChange={handleNameChange}
        newNumber={newNumber}
        handleNumberChange={handleNumberChange}
      />

      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={handleDelete} />
    </div>
  )
}

export default App
