import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    const { envelopeId, amount } = await request.json();

    const envelope = await prisma.envelope.update({
        where: {id: envelopeId},
        data: { balance: { decrement: amount } }
    });
    return NextResponse.json(envelope);
}