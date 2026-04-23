import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { findByEmail } from '@/lib/db'
import { createToken, sessionCookieOptions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password)
      return NextResponse.json({ error: 'Заполните все поля' }, { status: 400 })

    const normalized = email.toLowerCase().trim()
    const user = findByEmail(normalized)

    // Always compare to avoid timing attacks revealing whether email exists
    const hash = user?.password ?? '$2b$12$invalidhashpadding000000000000000000000000000000000000000'
    const match = await bcrypt.compare(password, hash)

    if (!user || !match)
      return NextResponse.json({ error: 'Неверный email или пароль' }, { status: 401 })

    const token = await createToken({ id: user.id, email: user.email, name: user.name })
    const res = NextResponse.json({ ok: true })
    res.cookies.set(sessionCookieOptions(token))
    return res
  } catch {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
