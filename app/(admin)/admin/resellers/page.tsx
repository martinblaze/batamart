'use client'

import { useState, useEffect, useCallback } from 'react'
import { ShieldCheck, Clock, CheckCircle, XCircle, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  AdminHeader, AdminEmpty, AdminButton, AdminTable, Th, Td, Tr,
} from '@/components/admin/AdminUI'
import { Badge } from '@/components/ui/Badge'

interface Reseller {
  id: string
  name: string
  phone: string
  email: string
  profilePhoto: string | null
  resellerStatus: 'PENDING' | 'APPROVED' | 'REJECTED'
  resellerIdDocument: string | null
  resellerContacts: any
  resellerAppliedAt: string | null
  resellerApprovedAt: string | null
  createdAt: string
}

const PAGE_SIZE = 25

const STATUS_TABS = [
  { value: 'PENDING',  label: 'Pending',  icon: Clock },
  { value: 'APPROVED', label: 'Approved', icon: CheckCircle },
  { value: 'REJECTED', label: 'Rejected', icon: XCircle },
] as const

export default function ResellersPage() {
  const [resellers, setResellers]     = useState<Reseller[]>([])
  const [total, setTotal]             = useState(0)
  const [page, setPage]               = useState(1)
  const [loading, setLoading]         = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('PENDING')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [expanded, setExpanded]       = useState<string | null>(null)

  const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null

  const fetchResellers = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const res = await fetch(
        `/api/admin/resellers?status=${statusFilter}&page=${page}&limit=${PAGE_SIZE}`,
        { headers: { Authorization: `Bearer ${token}` } },
      )
      const data = await res.json()
      setResellers(data.resellers || [])
      setTotal(data.total || 0)
    } catch {
      setResellers([])
    } finally {
      setLoading(false)
    }
  }, [token, statusFilter, page])

  useEffect(() => { fetchResellers() }, [fetchResellers])

  useEffect(() => { setPage(1) }, [statusFilter])

  async function handleAction(id: string, action: 'approve' | 'reject') {
    if (!token) return
    setActionLoading(id)
    try {
      const res = await fetch(`/api/admin/resellers/${id}/approve`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action }),
      })
      if (res.ok) {
        fetchResellers()
      }
    } finally {
      setActionLoading(null)
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  function formatDate(d: string | null) {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('en-NG', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  }

  function parseContacts(c: any): { instagram?: string; whatsapp?: string; phone?: string } {
    if (!c) return {}
    if (typeof c === 'string') {
      try { return JSON.parse(c) } catch { return {} }
    }
    return c
  }

  return (
    <>
      <AdminHeader
        title="Reseller Applications"
        description="Review and approve reseller applications. Resellers can sell non-refundable items with a 70/30 split."
      />

      {/* Status tabs */}
      <div className="flex gap-2 mb-6">
        {STATUS_TABS.map(tab => {
          const Icon = tab.icon
          const active = statusFilter === tab.value
          return (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-lg border transition-colors ${
                active
                  ? 'bg-primary/10 border-primary/30 text-primary'
                  : 'bg-card border-border text-ink-secondary hover:text-ink hover:border-border'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.75} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-ink-muted text-sm">
          Loading…
        </div>
      ) : resellers.length === 0 ? (
        <AdminEmpty
          icon={<ShieldCheck className="w-10 h-10 text-ink-muted" strokeWidth={1.5} />}
          title={`No ${statusFilter.toLowerCase()} reseller applications`}
          description={statusFilter === 'PENDING' ? 'New applications will appear here when sellers apply for reseller status.' : undefined}
        />
      ) : (
        <>
          <p className="text-xs text-ink-muted mb-3">
            {total} {statusFilter.toLowerCase()} application{total !== 1 ? 's' : ''}
          </p>

          <AdminTable>
            <thead>
              <tr>
                <Th>Applicant</Th>
                <Th>Contact</Th>
                <Th>ID Document</Th>
                <Th>Applied</Th>
                {statusFilter === 'APPROVED' && <Th>Approved</Th>}
                {statusFilter === 'PENDING' && <Th>Actions</Th>}
              </tr>
            </thead>
            <tbody>
              {resellers.map(r => {
                const contacts = parseContacts(r.resellerContacts)
                const isExpanded = expanded === r.id

                return (
                  <Tr key={r.id}>
                    <Td>
                      <button
                        onClick={() => setExpanded(isExpanded ? null : r.id)}
                        className="text-left"
                      >
                        <div className="flex items-center gap-3">
                          {r.profilePhoto ? (
                            <img
                              src={r.profilePhoto}
                              alt=""
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-xs font-medium text-ink-muted">
                              {(r.name || '?')[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-ink">{r.name}</p>
                            <p className="text-xs text-ink-muted">{r.email}</p>
                          </div>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="mt-3 ml-11 p-3 bg-surface rounded-lg text-xs space-y-2">
                          {contacts.instagram && (
                            <p><span className="text-ink-muted">Instagram:</span> <span className="text-ink">{contacts.instagram}</span></p>
                          )}
                          {contacts.whatsapp && (
                            <p><span className="text-ink-muted">WhatsApp:</span> <span className="text-ink">{contacts.whatsapp}</span></p>
                          )}
                          {contacts.phone && (
                            <p><span className="text-ink-muted">Phone:</span> <span className="text-ink">{contacts.phone}</span></p>
                          )}
                          <p><span className="text-ink-muted">Account created:</span> <span className="text-ink">{formatDate(r.createdAt)}</span></p>
                        </div>
                      )}
                    </Td>
                    <Td>
                      <span className="text-sm text-ink">{r.phone || '—'}</span>
                    </Td>
                    <Td>
                      {r.resellerIdDocument ? (
                        <a
                          href={r.resellerIdDocument}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                        >
                          View ID <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-ink-muted">Not uploaded</span>
                      )}
                    </Td>
                    <Td>
                      <span className="text-sm text-ink-secondary">{formatDate(r.resellerAppliedAt)}</span>
                    </Td>
                    {statusFilter === 'APPROVED' && (
                      <Td>
                        <span className="text-sm text-ink-secondary">{formatDate(r.resellerApprovedAt)}</span>
                      </Td>
                    )}
                    {statusFilter === 'PENDING' && (
                      <Td>
                        <div className="flex items-center gap-2">
                          <AdminButton
                            tone="success"
                            onClick={() => handleAction(r.id, 'approve')}
                            disabled={actionLoading === r.id}
                          >
                            {actionLoading === r.id ? '…' : 'Approve'}
                          </AdminButton>
                          <AdminButton
                            tone="danger"
                            onClick={() => handleAction(r.id, 'reject')}
                            disabled={actionLoading === r.id}
                          >
                            Reject
                          </AdminButton>
                        </div>
                      </Td>
                    )}
                  </Tr>
                )
              })}
            </tbody>
          </AdminTable>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-ink-muted">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-lg border border-border text-ink-secondary hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="p-2 rounded-lg border border-border text-ink-secondary hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}
