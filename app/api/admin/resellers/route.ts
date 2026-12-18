export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import prisma from '@/lib/prisma'

async function verifyAdmin(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  try {
    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    if (decoded.role !== 'ADMIN') return null
    return decoded
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  const admin = await verifyAdmin(req)
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || 'PENDING'
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '50')))

  const [resellers, total] = await Promise.all([
    prisma.user.findMany({
      where: { isReseller: true, resellerStatus: status as any },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        profilePhoto: true,
        resellerStatus: true,
        resellerIdDocument: true,
        resellerContacts: true,
        resellerAppliedAt: true,
        resellerApprovedAt: true,
        createdAt: true,
      },
      orderBy: { resellerAppliedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where: { isReseller: true, resellerStatus: status as any } }),
  ])

  return NextResponse.json({ resellers, total, page, limit })
}
