'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Income } from '@/types/income_type';
import { Envelope } from '@prisma/client';

export default function Home() {
  const queryClient = useQueryClient();
  const [newEnvelope, setNewEnvelope] = useState('');
  const [newIncome, setNewIncome] = useState('');
  const [allocateIncome, setAllocateIncome] = useState('');
  const [spendAmount, setSpendAmount] =useState('');
  const [selectedEnvelope, setSelectedEnvelope] = useState<number | null>(null);
  const [selectedIncome, setSelectedIncome] = useState<number | null>(null);

  const {data: envelopes } = useQuery({
    queryKey: ['envelopes'],
    queryFn: async () => {
      const res = await fetch('/api/envelope');
      return res.json();
    }
  });

  const {data: income } = useQuery({
    queryKey: ['income'],
    queryFn: async () => {
      const res = await fetch('/api/income');
      return res.json();
    }
  })

  const createEnvelope = useMutation({
    mutationFn: async (name: string) => {
      const res = await fetch('/api/envelope', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name })
      })
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['envelopes']})
    }
  })

  const addIncome =  useMutation({
    mutationFn: async (amount: number)=> {
      const res = await fetch('/api/income', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ amount })
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['income']});
      setNewIncome('');
    }
  });

  const allocate = useMutation({
    mutationFn: async ({ incomeId, envelopeId, amount }:{ incomeId: number; envelopeId: number; amount: number }) => {
      const res = await fetch('/api/allocate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ incomeId, envelopeId, amount })
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['envelopes']});
      queryClient.invalidateQueries({queryKey: ['income']});
      setAllocateIncome('');
    }
  })

  const spend = useMutation({
    mutationFn: async ({ envelopeId, amount }:{ envelopeId: number; amount: number }) =>{
      const res = await fetch('/api/spend', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ envelopeId, amount })
      })
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['envelopes']});
      setSpendAmount('');
    }
  })

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className='text-3xl font-bold mb-8'> Envelope Budgeting </h1>

      <div className='grid grid-cols-2 gap-8'>
        <Card className='p-6'>
          <h2 className='text-xl font-semibold mb-4'>Income</h2>
          <div className='space-y-4'>
            <div className="flex gap-2">
              <Input
                placeholder='Amount'
                value={newIncome}
                onChange={(e)=> setNewIncome(e.target.value)}
                type='number'
                />
                <Button onClick={()=> addIncome.mutate(parseFloat(newIncome))}>
                  Add Income
                </Button>
            </div>
            {income?.map((inc:Income) => (
              <div key={inc.id} className='p-3 bg-gray-100 rounded'>
                <div> Total: ${inc.amount}</div>
                <div> Unallocated: ${inc.unallocated}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card className='p-6'>
          <h2 className='text-xl font-semibold mb-4'>Envelopes</h2>
          <div className='space-y-4'>
            <div className='flex gap-2'>
              <Input 
                placeholder='Envelope name'
                value={newEnvelope}
                onChange={(e)=> setNewEnvelope(e.target.value)}
                />
                <Button onClick={() => createEnvelope.mutate(newEnvelope)}>
                  Create Envelope
                </Button>
            </div>
            {envelopes?.map(((env: Envelope)=> (
              <div key={env.id} className='p-3 bg-gray-100 rounded'>
                <div className='font-medium'>{env.name}</div>
                <div> Balance: ${env.balance}</div>
              </div>)))}
          </div>
        </Card>
        <Card className='p-6'>
          <h2 className='text-xl font-semibold mb-4'>Allocate to Envelope</h2>
          <div className='space-y-4'>
            <div>
              <Label>Select Income</Label>
              <select className='w-full p-2 border rounded'
              onChange={(e)=>setSelectedIncome(parseInt(e.target.value))}
              >
                <option value=''>Select ...</option>
                {income?.map((inc:Income)=> (
                  <option key={inc.id} value={inc.id}>Income ${inc.amount} (Unallocated: ${inc.unallocated}</option>
                ))}
              </select>
           </div>
            <div>
              <Label>Select Envelope</Label>
              <select className='w-full p-2 border rounded'
              onChange={(e)=>setSelectedEnvelope(parseInt(e.target.value))}
              >
                <option value=''>Select...</option>
                {envelopes?.map((env:Envelope)=> (
                  <option key={env.id} value={env.id}> Income ${env.name}</option>
                ))}
              </select>
            </div>
            
            <Input placeholder='Amount' 
              value={allocateIncome} 
              onChange={(e)=>setAllocateIncome(e.target.value)}
              type={'number'}
              />
              
            <Button onClick={()=>allocate.mutate({
                  incomeId: selectedIncome??0,
                  envelopeId: selectedEnvelope??0,
                  amount: parseFloat(allocateIncome)
                })}>Allocate</Button>
          </div>
        </Card>
        <Card className='p-6'>
          <h2 className='text-xl font-semibold mb-4'>Spend From Envelope</h2>
          <div className='space-y-4'>
            <div>
              <Label>Select Envelope</Label>
              <select className='w-full p-2 border rounded'
              onChange={(e)=>setSelectedEnvelope(parseInt(e.target.value))}
              >
                <option value=''>Select ...</option>
                {envelopes?.map((env:Envelope)=> (
                  <option key={env.id} value={env.id}> {env.name} ${env.balance}</option>
                ))}
              </select>
              </div>
              <Input placeholder='Amount' 
              value={spendAmount} 
              onChange={(e)=>setSpendAmount(e.target.value)}
              type={'number'}
              />
              
            <Button onClick={()=>spend.mutate({
                  envelopeId: selectedEnvelope!,
                  amount: parseFloat(spendAmount)
                })}>Spend</Button>
           </div>
        </Card>
      </div>
      
    </div>
  );
}
