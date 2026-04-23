import fs from 'fs'
import path from 'path'

export interface User {
  id: number
  name: string
  email: string
  password: string
  createdAt: string
}

interface Store {
  users: User[]
  nextId: number
}

const DB_PATH = path.join(process.cwd(), '.data', 'users.json')

function read(): Store {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
  } catch {
    return { users: [], nextId: 1 }
  }
}

function write(store: Store) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
  fs.writeFileSync(DB_PATH, JSON.stringify(store, null, 2))
}

export function findByEmail(email: string): User | undefined {
  return read().users.find(u => u.email === email)
}

export function createUser(name: string, email: string, hashedPassword: string): User {
  const store = read()
  const user: User = {
    id: store.nextId++,
    name,
    email,
    password: hashedPassword,
    createdAt: new Date().toISOString(),
  }
  store.users.push(user)
  write(store)
  return user
}
