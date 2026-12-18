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

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await verifyAdmin(req)
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = params
  const body = await req.json().catch(() => ({}))
  const action = body.action as 'approve' | 'reject'

  if (action !== 'approve' && action !== 'reject') {
    return NextResponse.json({ error: 'action must be "approve" or "reject"' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { id },
    select: { isReseller: true, resellerStatus: true },
  })

  if (!user || !user.isReseller) {
    return NextResponse.json({ error: 'User is not a reseller applicant' }, { status: 404 })
  }

  if (user.resellerStatus !== 'PENDING') {
    return NextResponse.json({ error: `Reseller is already ${user.resellerStatus}` }, { status: 400 })
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      resellerStatus: action === 'approve' ? 'APPROVED' : 'REJECTED',
      resellerApprovedAt: action === 'approve' ? new Date() : undefined,
    },
    select: { id: true, name: true, resellerStatus: true },
  })

  return NextResponse.json({ success: true, user: updated })
}
