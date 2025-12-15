import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    const incomes = await prisma.income.findMany();
    return NextResponse.json(incomes)
}

export async function POST(request: Request) {
    const { amount } = await request.json();
    const income = await prisma.income.create({
        data: { amount, unallocated: amount }
    });
    return NextResponse.json(income);
}