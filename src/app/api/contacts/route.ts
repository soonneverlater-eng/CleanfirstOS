import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') ?? ''
  const contacts = await prisma.contact.findMany({
    where: q
      ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] }
      : {},
    orderBy: { name: 'asc' },
    take: 20,
    select: { id: true, name: true, city: true, type: true, phone: true },
  })
  return NextResponse.json(contacts)
}
