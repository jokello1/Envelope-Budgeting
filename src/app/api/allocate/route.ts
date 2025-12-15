import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    const { incomeId, envelopeId, amount } = await request.json();

    await prisma.$transaction(async (tx)=> {
        await tx.income.update({
            where: {id: incomeId},
            data: { unallocated: {decrement: amount} }
        });
        await tx.envelope.update({
            where: {id: envelopeId},
            data: { balance: { increment: amount} }
        });
    });
    return NextResponse.json({ message: 'Allocation successful' });
}