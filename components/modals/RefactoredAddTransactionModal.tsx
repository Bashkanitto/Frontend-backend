'use client'

import { useState, useEffect } from 'react'
import { useModalStore } from '@/store/useModalStore'
import { useAuthStore } from '@/store/useAuthStore'
import { useUnifiedStore } from '@/store/useUnifiedStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { useCategories, useWallets } from '@/hooks/useDataService'
import { translations } from '@/lib/translations'
import { formatCurrency, validateAmount, getErrorMessage } from '@/lib/enhanced-utils'
import type { CreateTransactionData, TransactionType } from '@/types'
import { X } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function RefactoredAddTransactionModal() {
  const { closeModal } = useModalStore()
  const { user } = useAuthStore()
  const { createTransaction, triggerUpdate } = useUnifiedStore()
  const { currency, language } = useSettingsStore()
  const t = translations[language]

  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [selectedWallet, setSelectedWallet] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [transactionDate, setTransactionDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  )
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { data: categories } = useCategories()
  const { data: wallets } = useWallets()

  // Auto-select first wallet when wallets are loaded
  useEffect(() => {
    if (wallets.length > 0 && !selectedWallet) {
      setSelectedWallet(wallets[0].id.toString())
    }
  }, [wallets, selectedWallet])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Validation
    if (!amount || !validateAmount(amount)) {
      setError('Amount must be at least 1')
      setLoading(false)
      return
    }

    if (!selectedWallet) {
      setError('Please select a wallet')
      setLoading(false)
      return
    }

    if (type === 'expense' && !selectedCategory) {
      setError('Please select a category for expense')
      setLoading(false)
      return
    }

    // Check wallet balance for expenses
    if (type === 'expense') {
      const wallet = wallets.find((w) => w.id === parseInt(selectedWallet))
      const amountNum = parseFloat(amount)

      if (wallet && wallet.amount < amountNum) {
        setError(
          `Insufficient funds. Wallet balance: ${formatCurrency(wallet.amount, currency)}`
        )
        setLoading(false)
        return
      }
    }

    try {
      await createTransaction({
        type,
        amount: parseFloat(amount),
        comment,
        walletId: parseInt(selectedWallet),
        categoryId: type === 'expense' ? selectedCategory : undefined,
        date: transactionDate,
        userId: user!.id,
      } as CreateTransactionData)

      triggerUpdate()

      // Close modal and reset form
      setTimeout(() => {
        closeModal('add')
        resetForm()
      }, 300)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setAmount('')
    setComment('')
    setSelectedWallet(wallets.length > 0 ? wallets[0].id.toString() : '')
    setSelectedCategory('')
    setTransactionDate(new Date().toISOString().split('T')[0])
    setError('')
    setLoading(false)
  }

  const handleTypeChange = (value: string) => {
    setType(value as TransactionType)
    setError('')
  }

  if (!user) return null

  return (
    <div className="w-[480px] rounded-3xl p-6 shadow-xl bg-card text-card-foreground">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">{t.addTransaction}</h2>
        <button
          onClick={() => closeModal('add')}
          className="p-2 rounded-lg hover:bg-muted transition"
          disabled={loading}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Tabs value={type} onValueChange={handleTypeChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="expense" disabled={loading}>
              {t.expenses}
            </TabsTrigger>
            <TabsTrigger value="income" disabled={loading}>
              {t.incomes}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-2">
          <Label htmlFor="amount">{t.amount} *</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted-foreground">
              {currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₸'}
            </span>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-10"
              placeholder="1.00"
              required
              disabled={loading}
            />
          </div>
          <p className="text-xs text-muted-foreground">Minimum amount is 1</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">Date *</Label>
          <Input
            id="date"
            type="date"
            value={transactionDate}
            onChange={(e) => setTransactionDate(e.target.value)}
            className="w-full"
            required
            disabled={loading}
          />
        </div>

        {type === 'expense' && (
          <div className="space-y-2">
            <Label htmlFor="comment">{t.comment}</Label>
            <Input
              id="comment"
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.comment}
              disabled={loading}
              maxLength={255}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{t.selectWallet} *</Label>
            <Select
              value={selectedWallet}
              onValueChange={(value) => {
                setSelectedWallet(value)
                setError('')
              }}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder={t.selectWallet} />
              </SelectTrigger>
              <SelectContent>
                {wallets.map((wallet) => (
                  <SelectItem key={wallet.id} value={wallet.id.toString()}>
                    {wallet.name} ({formatCurrency(wallet.amount, currency)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {type === 'expense' && (
            <div className="space-y-2">
              <Label>{t.selectCategory} *</Label>
              <Select
                value={selectedCategory}
                onValueChange={(value) => {
                  setSelectedCategory(value)
                  setError('')
                }}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t.selectCategory} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => closeModal('add')}
            disabled={loading}
          >
            {t.cancel}
          </Button>
          <Button type="submit" className="flex-1" disabled={loading}>
            {loading ? `${t.add}...` : t.add}
          </Button>
        </div>
      </form>
    </div>
  )
}