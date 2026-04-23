import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { findByEmail, createUser } from '@/lib/db'
import { createToken, sessionCookieOptions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json()

    if (!name?.trim() || name.trim().length < 2)
      return NextResponse.json({ error: 'Введите корректное имя (минимум 2 символа)' }, { status: 400 })
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return NextResponse.json({ error: 'Некорректный email' }, { status: 400 })
    if (!password || password.length < 8)
      return NextResponse.json({ error: 'Пароль минимум 8 символов' }, { status: 400 })

    const normalized = email.toLowerCase().trim()
    if (findByEmail(normalized))
      return NextResponse.json({ error: 'Этот email уже зарегистрирован' }, { status: 409 })

    const hashed = await bcrypt.hash(password, 12)
    const user = createUser(name.trim(), normalized, hashed)

    const token = await createToken({ id: user.id, email: user.email, name: user.name })
    const res = NextResponse.json({ ok: true })
    res.cookies.set(sessionCookieOptions(token))
    return res
  } catch {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
