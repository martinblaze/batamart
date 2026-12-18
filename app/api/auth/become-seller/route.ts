export const dynamic = 'force-dynamic'
// app/api/auth/become-seller/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth/auth'
import { enforceJsonRequest, enforceSameOrigin } from '@/lib/security/request'

export async function POST(request: NextRequest) {
  try {
    const jsonErr = enforceJsonRequest(request)
    if (jsonErr) return jsonErr
    const originErr = enforceSameOrigin(request)
    if (originErr) return originErr

    const user = await getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (user.role === 'RIDER' || user.role === 'ADMIN') {
      return NextResponse.json(
        { error: `Role ${user.role} cannot self-upgrade to SELLER` },
        { status: 403 }
      )
    }

    if (user.role === 'SELLER') {
      return NextResponse.json(
        { success: true, message: 'You are already a seller.' },
        { status: 200 }
      )
    }

    const body = await request.json().catch(() => ({}))
    const isReseller = body.isReseller === true

    if (isReseller) {
      if (!body.resellerIdDocument || typeof body.resellerIdDocument !== 'string') {
        return NextResponse.json(
          { error: 'Reseller verification requires an ID document upload' },
          { status: 400 }
        )
      }

      const contacts = Array.isArray(body.resellerContacts) ? body.resellerContacts : []

      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: {
          role: 'SELLER',
          isReseller: true,
          resellerStatus: 'PENDING',
          resellerIdDocument: body.resellerIdDocument,
          resellerContacts: contacts.length > 0 ? contacts : undefined,
          resellerAppliedAt: new Date(),
        },
      })

      return NextResponse.json({
        success: true,
        message: 'Reseller application submitted! Your account is pending admin approval. You can sell regular items while you wait.',
        resellerStatus: 'PENDING',
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          role: updatedUser.role,
          isReseller: updatedUser.isReseller,
          resellerStatus: updatedUser.resellerStatus,
        },
      })
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { role: 'SELLER' },
    })

    return NextResponse.json({
      success: true,
      message: 'You are now a seller!',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        role: updatedUser.role,
      },
    })
  } catch (error) {
    console.error('Become seller error:', error)
    return NextResponse.json(
      { error: 'Failed to update role' },
      { status: 500 }
    )
  }
}
