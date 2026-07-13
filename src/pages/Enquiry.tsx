import { useState } from 'react'
import toast from 'react-hot-toast'
import { Send, CheckCircle, MessageCircle } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { Card } from '../components/ui/Card'
import { useApp } from '../context/AppContext'
import { generateId, isValidEmail, isValidPhone, normalizeNepalPhone } from '../lib/utils'
import type { EnquiryCategory } from '../types'

const categories: { value: EnquiryCategory; label: string }[] = [
  { value: 'Treatment Enquiry', label: 'Treatment Enquiry' },
  { value: 'Fees', label: 'Fees' },
  { value: 'Doctor Availability', label: 'Doctor Availability' },
  { value: 'Reports', label: 'Reports' },
  { value: 'Follow-up', label: 'Follow-up' },
]

export default function Enquiry() {
  const { state, dispatch } = useApp()
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [enquiryId, setEnquiryId] = useState('')
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    category: '',
    message: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.phone.trim()) e.phone = 'Phone number is required'
    else if (!isValidPhone(form.phone)) e.phone = 'Enter a valid 10-digit number'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!isValidEmail(form.email)) e.email = 'Enter a valid email address'
    if (!form.subject.trim()) e.subject = 'Subject is required'
    if (!form.category) e.category = 'Please select a category'
    if (!form.message.trim()) e.message = 'Message is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const id = 'ENQ' + generateId()
    try {
      await dispatch({
        type: 'ADD_ENQUIRY',
        payload: {
          id,
          name: form.name,
          phone: normalizeNepalPhone(form.phone),
          email: form.email,
          subject: form.subject,
          category: form.category as EnquiryCategory,
          message: form.message,
          status: 'Pending',
          submittedAt: new Date().toISOString(),
        },
      })
      setEnquiryId(id)
      setSubmitted(true)
      toast.success('Enquiry submitted successfully!')
    } catch {
      toast.error('Failed to submit enquiry. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 md:py-20">
        <Card className="text-center">
          <div className="mb-4 mx-auto w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
            <CheckCircle size={36} className="text-accent" />
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-2">Enquiry Submitted!</h2>
          <p className="text-text-muted mb-4">
            Thanks for reaching out. We will contact you within 24 hours.
          </p>
          <div className="text-left bg-surface rounded-lg p-4 mb-6 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">Enquiry ID</span>
              <span className="font-medium text-text-primary">{enquiryId}</span>
            </div>
          </div>
          <div className="flex gap-3 justify-center flex-wrap">
            <Button variant="outline" onClick={() => setSubmitted(false)}>
              Send Another
            </Button>
            <a
              href={`https://wa.me/${state.clinic.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi, I have a question about: ${form.subject}`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="secondary">
                <MessageCircle size={16} />
                Chat on WhatsApp
              </Button>
            </a>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-20">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-2">Send an Enquiry</h1>
        <p className="text-text-muted">
          Have a question? Fill out the form below and we'll get back to you.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
            <Input label="Phone Number" type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} placeholder="10-digit number" />
            <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
            <Select label="Category" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} options={categories} placeholder="Select category" error={errors.category} />
          </div>
          <div className="mt-4">
            <Input label="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} error={errors.subject} />
          </div>
          <div className="mt-4">
            <Textarea label="Message" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={errors.message} placeholder="Write your message here..." rows={4} />
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <Button type="submit" size="lg" disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting...
              </span>
            ) : (
              <><Send size={16} /> Submit Enquiry</>
            )}
          </Button>
        </div>
      </form>

    </div>
  )
}
