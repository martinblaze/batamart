'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, CheckCircle2, Crown, Lock, ClipboardList, Banknote,
  ShoppingBag, PartyPopper, ToggleLeft, ToggleRight, Upload,
  Shield, AlertTriangle, Users, FileCheck, Clock, BadgeCheck,
} from 'lucide-react'

function safeNext(raw: string | null): string | null {
  if (!raw || raw.length > 500) return null
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return null
  if (/[\u0000-\u001f]/.test(raw)) return null
  try {
    const u = new URL(raw, window.location.origin)
    if (u.origin !== window.location.origin) return null
  } catch {
    return null
  }
  return raw
}

export default function BecomeSellerPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [done, setDone] = useState(false)
  const [next, setNext] = useState<string | null>(null)

  // Reseller state
  const [isReseller, setIsReseller] = useState(false)
  const [resellerStep, setResellerStep] = useState(0) // 0 = main, 1 = upload ID, 2 = contacts
  const [idDocument, setIdDocument] = useState<string | null>(null)
  const [idUploading, setIdUploading] = useState(false)
  const [contactsGranted, setContactsGranted] = useState(false)
  const [resellerPending, setResellerPending] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setNext(safeNext(new URLSearchParams(window.location.search).get('next')))
    const token = localStorage.getItem('token')
    if (!token) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`)
    } else {
      setCheckingAuth(false)
    }
  }, [])

  const handleIdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      setError('Please upload a JPEG, PNG or WebP image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB')
      return
    }

    setIdUploading(true)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const reader = new FileReader()
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1]
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            data: base64,
            mimeType: file.type,
            folder: 'reseller-ids',
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Upload failed')
        setIdDocument(data.url)
        setIdUploading(false)
      }
      reader.readAsDataURL(file)
    } catch (err: any) {
      setError(err.message || 'Failed to upload ID')
      setIdUploading(false)
    }
  }

  const handleBecomeSeller = async () => {
    setError('')
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const body: any = {}

      if (isReseller) {
        if (!idDocument) {
          setError('Please upload your ID card first')
          setLoading(false)
          return
        }
        body.isReseller = true
        body.resellerIdDocument = idDocument
        if (contactsGranted) {
          body.resellerContacts = []
        }
      }

      const res = await fetch('/api/auth/become-seller', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to become seller')
      }

      localStorage.setItem('userRole', 'SELLER')
      window.dispatchEvent(new Event('auth-change'))

      if (data.resellerStatus === 'PENDING') {
        setResellerPending(true)
      }
      setDone(true)
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (done) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center px-4">
        <div className="w-full max-w-md border border-border bg-card p-8 text-center sm:p-10">
          <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center border border-border bg-surface">
            {resellerPending
              ? <Clock className="h-6 w-6 text-warning" strokeWidth={1.5} />
              : <PartyPopper className="h-6 w-6 text-ink" strokeWidth={1.5} />}
          </span>
          <p className="ui-eyebrow mb-3 justify-center before:hidden after:hidden">
            {resellerPending ? 'Pending approval' : 'Approved'}
          </p>
          <h1 className="mb-3 text-2xl text-ink">
            {resellerPending ? 'Reseller application submitted' : 'You\'re a seller'}
          </h1>
          <p className="text-ink-secondary text-sm mb-8">
            {resellerPending
              ? 'Your reseller application is under review. You can sell regular items while you wait. We\'ll notify you once approved.'
              : 'You can now list products. Set a withdrawal PIN in your wallet to enable payouts.'}
          </p>
          <div className="space-y-3">
            {next && (
              <button
                onClick={() => router.push(next)}
                className="w-full bg-primary text-white h-11 rounded-lg font-medium hover:brightness-95 transition-all"
              >
                Continue
              </button>
            )}
            <button
              onClick={() => router.push('/sell')}
              className={next
                ? 'w-full border border-border text-ink-secondary h-11 rounded-lg font-medium hover:bg-surface transition'
                : 'w-full bg-primary text-white h-11 rounded-lg font-medium hover:brightness-95 transition-all'}
            >
              List my first product
            </button>
            <button
              onClick={() => router.push('/wallet')}
              className="w-full border border-border text-ink-secondary h-11 rounded-lg font-medium hover:bg-surface transition"
            >
              Set withdrawal PIN
            </button>
            <button
              onClick={() => router.push('/marketplace')}
              className="w-full border border-border text-ink-secondary h-11 rounded-lg font-medium hover:bg-surface transition"
            >
              Go to marketplace
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="group mb-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-secondary transition-colors duration-300 hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:-translate-x-0.5" strokeWidth={2} /> Back to home
        </Link>

        <div className="border border-border bg-card p-6 sm:p-8">
          <p className="ui-eyebrow mb-3 max-w-[14rem]">Seller access</p>
          <h1 className="text-[clamp(1.7rem,3.6vw,2.4rem)] text-ink">Become a seller</h1>
          <p className="mb-8 mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-secondary">
            Start selling to students across your campus. Listing is free, and you are only charged when a sale completes.
          </p>

          {error && (
            <div className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div className="bg-surface border border-border rounded-xl p-6">
              <h3 className="font-semibold text-ink text-[16px] mb-4 flex items-center gap-2">
                <Crown className="w-5 h-5 text-primary" strokeWidth={1.75} /> Seller benefits
              </h3>
              <ul className="space-y-3">
                {[
                  { title: 'Earn money', desc: 'Turn unused items into cash' },
                  { title: 'Secure payments', desc: 'Escrow system protects your earnings' },
                  { title: 'Built-in delivery', desc: 'Rider network handles logistics' },
                  { title: 'Trust system', desc: 'Build reputation with ratings' },
                  { title: 'No listing fees', desc: 'Completely free to list products' },
                ].map((item) => (
                  <li key={item.title} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success mt-0.5 flex-shrink-0" strokeWidth={1.75} />
                    <span className="text-sm text-ink-secondary"><strong className="text-ink font-medium">{item.title}:</strong> {item.desc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Reseller toggle ── */}
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <BadgeCheck className="w-5 h-5 text-primary" strokeWidth={1.75} />
                  <div>
                    <h3 className="font-semibold text-ink text-[16px]">Become a reseller</h3>
                    <p className="text-ink-secondary text-sm mt-0.5">Source products externally and sell on campus</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setIsReseller(!isReseller); setResellerStep(0) }}
                  className="flex-shrink-0 text-primary"
                  aria-label={isReseller ? 'Disable reseller mode' : 'Enable reseller mode'}
                >
                  {isReseller
                    ? <ToggleRight className="w-10 h-10" strokeWidth={1.5} />
                    : <ToggleLeft className="w-10 h-10 text-ink-muted" strokeWidth={1.5} />}
                </button>
              </div>

              {isReseller && (
                <div className="mt-5 space-y-4 border-t border-primary/10 pt-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex items-start gap-2">
                      <Banknote className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" strokeWidth={1.75} />
                      <span className="text-sm text-ink-secondary"><strong className="text-ink font-medium">70% upfront:</strong> Released immediately so you can purchase the item</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Shield className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" strokeWidth={1.75} />
                      <span className="text-sm text-ink-secondary"><strong className="text-ink font-medium">30% on delivery:</strong> Released instantly after successful delivery</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <BadgeCheck className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" strokeWidth={1.75} />
                      <span className="text-sm text-ink-secondary"><strong className="text-ink font-medium">Reseller badge:</strong> Special badge on your profile and products</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Users className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" strokeWidth={1.75} />
                      <span className="text-sm text-ink-secondary"><strong className="text-ink font-medium">More visibility:</strong> Your products get boosted in the marketplace</span>
                    </div>
                  </div>

                  <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
                    <p className="text-sm text-ink-secondary flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" strokeWidth={1.75} />
                      <span><strong className="text-ink font-medium">Non-refundable:</strong> Reseller items cannot be returned or refunded. Buyers will be clearly informed at checkout.</span>
                    </p>
                  </div>

                  {/* ── Step 1: Upload ID ── */}
                  <div className="bg-card border border-border rounded-lg p-4">
                    <h4 className="font-medium text-ink text-sm mb-3 flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-primary" strokeWidth={1.75} />
                      Verification: Upload your ID card
                    </h4>
                    <p className="text-xs text-ink-secondary mb-3">
                      Upload your UNIZIK GS ID card or departmental ID card for verification.
                    </p>

                    {idDocument ? (
                      <div className="flex items-center gap-2 text-sm text-success">
                        <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                        ID uploaded successfully
                        <button
                          type="button"
                          onClick={() => { setIdDocument(null); if (fileInputRef.current) fileInputRef.current.value = '' }}
                          className="text-xs text-ink-muted underline ml-2"
                        >
                          Replace
                        </button>
                      </div>
                    ) : (
                      <div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleIdUpload}
                          className="hidden"
                          id="reseller-id-upload"
                        />
                        <label
                          htmlFor="reseller-id-upload"
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm font-medium cursor-pointer transition hover:bg-surface ${idUploading ? 'opacity-50 pointer-events-none' : ''}`}
                        >
                          <Upload className="w-4 h-4" strokeWidth={1.75} />
                          {idUploading ? 'Uploading…' : 'Choose file'}
                        </label>
                      </div>
                    )}
                  </div>

                  {/* ── Step 2: Contacts access ── */}
                  <div className="bg-card border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h4 className="font-medium text-ink text-sm flex items-center gap-2">
                          <Users className="w-4 h-4 text-primary" strokeWidth={1.75} />
                          Contact access (optional)
                        </h4>
                        <p className="text-xs text-ink-secondary mt-1">
                          Grant access to your contacts for identity verification. This helps build trust and is stored securely.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setContactsGranted(!contactsGranted)}
                        className="flex-shrink-0"
                        aria-label={contactsGranted ? 'Revoke contact access' : 'Grant contact access'}
                      >
                        {contactsGranted
                          ? <ToggleRight className="w-8 h-8 text-primary" strokeWidth={1.5} />
                          : <ToggleLeft className="w-8 h-8 text-ink-muted" strokeWidth={1.5} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-ink-muted">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Reseller applications require admin approval and may take up to 48 hours.
                  </div>
                </div>
              )}
            </div>

            <div className="bg-surface border border-border rounded-xl p-6">
              <h3 className="font-semibold text-ink text-[16px] mb-3 flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" strokeWidth={1.75} /> PIN security
              </h3>
              <p className="text-ink-secondary text-sm mb-3">
                To protect your earnings, BataMart requires a 6-digit withdrawal PIN.
                Your PIN will be required every time you request a withdrawal — so only you can access your money.
              </p>
              <ul className="text-xs text-ink-secondary space-y-1">
                <li>Set your PIN anytime from your wallet page</li>
                <li>Change it whenever you want</li>
                <li>PIN is hashed and stored securely — never visible to anyone</li>
              </ul>
            </div>

            <div className="bg-warning/10 border border-warning/30 rounded-xl p-6">
              <h3 className="font-semibold text-warning text-[16px] mb-4 flex items-center gap-2">
                <ClipboardList className="w-5 h-5" strokeWidth={1.75} /> Seller requirements
              </h3>
              <ul className="space-y-2 text-ink-secondary text-sm">
                <li>You must be a verified student</li>
                <li>Products must comply with campus policies</li>
                <li>You need to complete your profile with delivery address</li>
                <li>You&apos;re responsible for accurate product descriptions</li>
                {isReseller && <li>Resellers must upload a valid UNIZIK GS or departmental ID card</li>}
              </ul>
            </div>

            <div className="bg-success/10 border border-success/30 rounded-xl p-6">
              <h3 className="font-semibold text-success text-[16px] mb-4 flex items-center gap-2">
                <Banknote className="w-5 h-5" strokeWidth={1.75} /> How it works
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                {(isReseller ? [
                  { step: 1, title: 'List your product', desc: 'Add photos, description, price' },
                  { step: 2, title: 'Buyer orders', desc: '70% released to you immediately' },
                  { step: 3, title: 'Deliver & earn', desc: '30% released after delivery' },
                ] : [
                  { step: 1, title: 'List your product', desc: 'Add photos, description, price' },
                  { step: 2, title: 'Buyer orders', desc: 'Payment held in escrow' },
                  { step: 3, title: 'Get paid', desc: 'Receive payment after delivery' },
                ]).map((s) => (
                  <div key={s.step} className="text-center">
                    <div className="w-10 h-10 bg-success/10 text-success rounded-full flex items-center justify-center text-lg font-semibold mx-auto mb-3">{s.step}</div>
                    <p className="font-medium text-ink text-sm">{s.title}</p>
                    <p className="text-sm text-ink-secondary mt-1">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-border">
              <button
                onClick={handleBecomeSeller}
                disabled={loading || (isReseller && !idDocument)}
                className="w-full flex items-center justify-center gap-2 bg-primary text-white h-11 rounded-lg font-medium transition-all hover:brightness-95 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
                {loading ? 'Processing…' : isReseller ? 'Apply as reseller' : 'Become a seller'}
              </button>

              <p className="text-center text-ink-secondary text-sm mt-4">
                By becoming a seller, you agree to our{' '}
                <Link href="/terms/sellers" className="text-primary hover:underline">
                  Seller terms & conditions
                </Link>
                {isReseller && (
                  <> and <Link href="/terms/resellers" className="text-primary hover:underline">Reseller policy</Link></>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
