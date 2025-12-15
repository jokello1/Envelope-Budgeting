import {prisma} from '@/lib/prisma';
import {NextResponse} from 'next/server';

export async function GET() {
    const envelopes = await prisma.envelope.findMany();
    return NextResponse.json(envelopes);
}

export async function POST(request: Request){
    const { name }=await request.json();
    const envelope =  await prisma.envelope.create({
        data: {name, balance: 0}
    })
    return NextResponse.json(envelope);
}