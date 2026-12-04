'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Generation, Income } from '@/types'
import { useToast } from '@/components/Toast'
import { localDateStr } from '@/lib/date'

const CUSTOMER_TYPES = ['Rodina', 'Známí', 'Facebook', 'Jiné']
const INCOME_TYPES = ['Prodej vajec', 'Prodej slepic']
type Customer = { id: string; name: string }

export default function IncomeEditModal({
  income,
  generations,
  customers,
  onClose,
}: {
  income: Income
  generations: Generation[]
  customers: Customer[]
  onClose: () => void
}) {
  const router = useRouter()
  const supabase = createClient()
  const { toast } = useToast()

  const today = localDateStr()

  const [date, setDate] = useState(income.date)
  const [generationId, setGenerationId] = useState(income.generation_id)
  const [incomeType, setIncomeType] = useState(income.income_type ?? 'Prodej vajec')
  const [amount, setAmount] = useState(String(income.amount))
  const [henCount, setHenCount] = useState(income.hen_count != null ? String(income.hen_count) : '')
  const [customerId, setCustomerId] = useState(
    customers.find((c) => c.name === income.customer_name)?.id ?? ''
  )
  const [customerType, setCustomerType] = useState(income.customer_type ?? 'Známí')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const isSlepice = incomeType === 'Prodej slepic'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Math.round(Number(amount))
    if (isNaN(amt) || amt < 1) { setError('Zadejte platnou částku'); return }
    const hc = isSlepice ? Math.round(Number(henCount)) : null
    if (isSlepice && (isNaN(Number(henCount)) || Number(henCount) < 1)) {
      setError('Zadejte počet slepic')
      return
    }
    setSaving(true)
    setError('')

    const customer = customers.find((c) => c.id === customerId)
    const { error: err } = await supabase
      .from('incomes')
      .update({
        generation_id: generationId,
        date,
        income_type: incomeType,
        amount: amt,
        hen_count: hc,
        customer_name: customer?.name ?? income.customer_name,
        customer_type: customerType,
      })
      .eq('id', income.id)

    setSaving(false)
    if (err) { setError(err.message); return }
    toast('Záznam byl upraven')
    router.refresh()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div
        className="card w-full max-w-sm p-6"
        style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-bold text-base mb-5" style={{ color: 'var(--text)' }}>Upravit příjem</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="field-label" style={{ marginBottom: 0 }}>Datum</label>
              {date !== today && (
                <button type="button" onClick={() => setDate(today)} className="text-xs font-medium" style={{ color: 'var(--accent)' }}>Dnes</button>
              )}
            </div>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className="field-input" />
          </div>
          <div>
            <label className="field-label">Typ příjmu</label>
            <div className="flex gap-2">
              {INCOME_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setIncomeType(t)}
                  className="flex-1 text-sm font-medium py-2 px-3 rounded-lg border transition-colors"
                  style={{
                    borderColor: incomeType === t ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: incomeType === t ? 'var(--accent)' : 'var(--surface)',
                    color: incomeType === t ? '#fff' : 'var(--text-muted)',
                  }}
                >
                  {t === 'Prodej vajec' ? '🥚 Vejce' : '🐔 Slepice'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="field-label">Generace</label>
            <select value={generationId} onChange={(e) => setGenerationId(e.target.value)} required className="field-input">
              {generations.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Zákazník</label>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} required className="field-input">
              <option value="">— vyberte —</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Typ zákazníka</label>
            <select value={customerType} onChange={(e) => setCustomerType(e.target.value)} className="field-input">
              {CUSTOMER_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          {isSlepice && (
            <div>
              <label className="field-label">Počet slepic (ks)</label>
              <input
                type="number"
                min="1"
                value={henCount}
                onChange={(e) => setHenCount(e.target.value)}
                required
                placeholder="např. 5"
                className="field-input"
              />
            </div>
          )}
          <div>
            <label className="field-label">Částka (Kč)</label>
            <input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required className="field-input" />
          </div>
          {error && <p className="text-xs" style={{ color: '#ef4444' }}>{error}</p>}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Zrušit</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Ukládám…' : 'Uložit'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
