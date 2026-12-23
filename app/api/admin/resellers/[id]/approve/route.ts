export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import prisma from '@/lib/prisma'
import { notifyUser } from '@/lib/notify/dispatch'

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

  const firstName = (updated.name || '').trim().split(/\s+/)[0] || 'there'

  notifyUser(id, {
    category: 'account',
    type: 'ACCOUNT_UPDATE',
    title: action === 'approve'
      ? 'Reseller application approved!'
      : 'Reseller application update',
    message: action === 'approve'
      ? 'Your reseller application has been approved. You can now list non-refundable items with a 70/30 revenue split.'
      : 'Your reseller application was not approved at this time. Please contact support for more details.',
    url: action === 'approve' ? '/sell' : '/become-seller',
    push: true,
    inApp: true,
    email: {
      subject: action === 'approve'
        ? 'Your reseller application has been approved!'
        : 'Update on your reseller application',
      preheader: action === 'approve'
        ? 'You can now list non-refundable items on BataMart'
        : 'An update on your BataMart reseller application',
      greeting: `Hi ${firstName},`,
      heading: action === 'approve'
        ? 'You\'re approved as a reseller!'
        : 'Application update',
      lines: action === 'approve'
        ? [
            'Great news — your reseller application has been approved! You can now list non-refundable items on BataMart.',
            'As a reseller, you earn 70% of your listed price on each sale. Start listing your products now.',
          ]
        : [
            'We\'ve reviewed your reseller application and unfortunately it was not approved at this time.',
            'If you believe this was in error or would like to reapply, please reach out to our support team.',
          ],
      ctaLabel: action === 'approve' ? 'Start selling' : 'Contact support',
      ctaUrl: action === 'approve' ? '/sell' : '/support',
      signoff: 'The BataMart team',
    },
  }).catch(() => {})

  return NextResponse.json({ success: true, user: updated })
}
